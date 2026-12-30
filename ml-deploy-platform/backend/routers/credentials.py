import json
import os
import subprocess
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core import db

router = APIRouter()

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"
KEY_PATH = BACKEND_DIR / ".gcp-key.json"
DEFAULT_GCLOUD = "/Users/likhithmr/Desktop/Cloud/google-cloud-sdk/bin/gcloud"


class GCPCredentialsPayload(BaseModel):
    project_id: str
    region: str = "us-central1"
    gcloud_path: Optional[str] = None
    service_account_json: Optional[str] = None


def _gcloud_bin() -> str:
    return os.getenv("GCLOUD_PATH", DEFAULT_GCLOUD)


def _run_gcloud(args: list[str]) -> subprocess.CompletedProcess:
    gcloud = _gcloud_bin()
    env = os.environ.copy()
    common_paths = "/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
    env["PATH"] = f"{os.path.dirname(gcloud)}:{common_paths}:{env.get('PATH', '')}"
    if os.path.exists("/opt/homebrew/bin/python3.11"):
        env["CLOUDSDK_PYTHON"] = "/opt/homebrew/bin/python3.11"
    elif os.path.exists("/usr/bin/python3"):
        env["CLOUDSDK_PYTHON"] = "/usr/bin/python3"
    return subprocess.run([gcloud, *args], capture_output=True, text=True, env=env, timeout=20)


def _update_env_file(updates: dict[str, str]) -> None:
    lines: list[str] = []
    if ENV_PATH.exists():
        lines = ENV_PATH.read_text(encoding="utf-8").splitlines()

    remaining = dict(updates)
    new_lines: list[str] = []
    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in line:
            new_lines.append(line)
            continue
        key = line.split("=", 1)[0].strip()
        if key in remaining:
            new_lines.append(f"{key}={remaining.pop(key)}")
        else:
            new_lines.append(line)

    for key, val in remaining.items():
        new_lines.append(f"{key}={val}")

    ENV_PATH.write_text("\n".join(new_lines) + "\n", encoding="utf-8")
    for key, val in updates.items():
        os.environ[key] = val


def _get_active_account() -> str:
    try:
        res = _run_gcloud(["auth", "list", "--filter=status:ACTIVE", "--format=value(account)"])
        if res.returncode == 0:
            return res.stdout.strip().splitlines()[0] if res.stdout.strip() else ""
    except Exception:
        pass
    return ""


@router.get("/gcp")
def get_gcp_credentials() -> dict:
    gcloud = _gcloud_bin()
    gcloud_installed = os.path.exists(gcloud)
    active_account = _get_active_account() if gcloud_installed else ""

    sa_email = ""
    if KEY_PATH.exists():
        try:
            sa_data = json.loads(KEY_PATH.read_text(encoding="utf-8"))
            sa_email = sa_data.get("client_email", "")
        except Exception:
            pass

    return {
        "project_id": os.getenv("GCP_PROJECT_ID", ""),
        "region": os.getenv("GCP_REGION", "us-central1"),
        "gcloud_path": gcloud,
        "gcloud_installed": gcloud_installed,
        "active_account": active_account,
        "authenticated": bool(active_account),
        "has_service_account_key": KEY_PATH.exists(),
        "service_account_email": sa_email,
    }


@router.post("/gcp")
def save_gcp_credentials(body: GCPCredentialsPayload) -> dict:
    project_id = body.project_id.strip()
    region = body.region.strip() or "us-central1"
    if not project_id:
        raise HTTPException(status_code=400, detail="GCP Project ID is required")

    env_updates = {
        "GCP_PROJECT_ID": project_id,
        "GCP_REGION": region,
    }
    if body.gcloud_path and body.gcloud_path.strip():
        env_updates["GCLOUD_PATH"] = body.gcloud_path.strip()

    _update_env_file(env_updates)
    cli_logs: list[str] = []

    if body.service_account_json and body.service_account_json.strip():
        try:
            parsed = json.loads(body.service_account_json)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=400, detail=f"Invalid Service Account JSON: {exc}")

        if "client_email" not in parsed or "private_key" not in parsed:
            raise HTTPException(status_code=400, detail="JSON must be a valid GCP Service Account key (missing client_email or private_key)")

        KEY_PATH.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
        os.chmod(KEY_PATH, 0o600)
        res_auth = _run_gcloud(["auth", "activate-service-account", f"--key-file={KEY_PATH}"])
        cli_logs.append(f"$ gcloud auth activate-service-account\n{(res_auth.stdout or res_auth.stderr).strip()}")
        if res_auth.returncode != 0:
            raise HTTPException(status_code=400, detail=f"gcloud auth failed: {res_auth.stderr.strip()}")

    if os.path.exists(_gcloud_bin()):
        res_proj = _run_gcloud(["config", "set", "project", project_id])
        cli_logs.append(f"$ gcloud config set project {project_id}\n{(res_proj.stdout or res_proj.stderr).strip()}")
        res_reg = _run_gcloud(["config", "set", "run/region", region])
        cli_logs.append(f"$ gcloud config set run/region {region}\n{(res_reg.stdout or res_reg.stderr).strip()}")

    # Clear cached access token so next call uses updated credentials
    db._token_cache["token"] = ""
    db._token_cache["expires_at"] = 0

    active_account = _get_active_account()
    return {
        "status": "saved",
        "project_id": project_id,
        "region": region,
        "gcloud_path": _gcloud_bin(),
        "active_account": active_account,
        "authenticated": bool(active_account),
        "cli_output": "\n\n".join(cli_logs) if cli_logs else "Saved to backend/.env",
    }


@router.post("/gcp/verify")
def verify_gcp_connection() -> dict:
    gcloud = _gcloud_bin()
    if not os.path.exists(gcloud):
        return {
            "ok": False,
            "active_account": "",
            "project_id": os.getenv("GCP_PROJECT_ID", ""),
            "output": f"gcloud binary not found at: {gcloud}",
        }

    project_id = os.getenv("GCP_PROJECT_ID", "")
    active_account = _get_active_account()
    logs: list[str] = [f"Active Account: {active_account or 'NONE'}"]

    if not active_account:
        return {
            "ok": False,
            "active_account": "",
            "project_id": project_id,
            "output": "No active gcloud account. Paste a Service Account JSON key above or run `gcloud auth login`.",
        }

    if not project_id:
        return {
            "ok": False,
            "active_account": active_account,
            "project_id": "",
            "output": "Authenticated, but GCP_PROJECT_ID is not set.",
        }

    res = _run_gcloud(["projects", "describe", project_id, "--format=value(projectId,projectNumber,lifecycleState)"])
    if res.returncode == 0:
        logs.append(f"Project Verified: {res.stdout.strip()}")
        return {
            "ok": True,
            "active_account": active_account,
            "project_id": project_id,
            "output": "\n".join(logs),
        }

    logs.append(f"Project Check Error:\n{res.stderr.strip()}")
    return {
        "ok": False,
        "active_account": active_account,
        "project_id": project_id,
        "output": "\n".join(logs),
    }
