import os
import subprocess
from typing import Dict, Generator, Optional

def _gcp_project() -> str:
    return os.getenv("GCP_PROJECT_ID", "")


def _gcp_region() -> str:
    return os.getenv("GCP_REGION", "us-central1")


def _gcloud_bin() -> str:
    return os.getenv(
        "GCLOUD_PATH",
        "/Users/likhithmr/Desktop/Cloud/google-cloud-sdk/bin/gcloud"
    )


def _run(cmd: list, cwd: Optional[str] = None) -> subprocess.CompletedProcess:
    env = os.environ.copy()
    gcloud = _gcloud_bin()
    # Add common paths and gcloud path to ensure docker and gcloud are found
    common_paths = "/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
    env["PATH"] = f"{os.path.dirname(gcloud)}:{common_paths}:{env.get('PATH', '')}"
    
    # Force gcloud to use Python 3.11 (Homebrew) to avoid compatibility crashes with system Python 3.9.6
    if os.path.exists("/opt/homebrew/bin/python3.11"):
        env["CLOUDSDK_PYTHON"] = "/opt/homebrew/bin/python3.11"
    elif os.path.exists("/usr/bin/python3"):
        env["CLOUDSDK_PYTHON"] = "/usr/bin/python3"
    
    # Keep BuildKit ON (supports --platform), but do NOT set DOCKER_BUILDKIT=0
    env.pop("DOCKER_BUILDKIT", None)
    return subprocess.run(cmd, capture_output=True, text=True, cwd=cwd, env=env)


def build_and_deploy(model_id: str, build_dir: str) -> Generator[Dict, None, None]:
    gcp_project = _gcp_project()
    gcp_region  = _gcp_region()
    gcloud      = _gcloud_bin()

    if not gcp_project:
        yield {"step": "deploying", "status": "error",
               "message": "GCP_PROJECT_ID not set — configure it in Cloud Credentials"}
        return

    image_name   = f"gcr.io/{gcp_project}/model-{model_id}:latest"
    service_name = f"model-{model_id}"

    yield {"step": "analyzing",  "status": "done", "message": "Analysed model metadata"}
    yield {"step": "generating", "status": "done", "message": "Generated Dockerfile & API wrapper"}

    # ── Cloud Build ─────────────────────────────────────────────────────────
    yield {"step": "building", "status": "running",
           "message": "Submitting Cloud Build (linux/amd64)..."}
    
    # We use gcloud builds submit which handles building and pushing in one go
    res = _run([
        gcloud, "builds", "submit",
        "--tag", image_name,
        "--project", gcp_project,
        build_dir
    ])

    if res.returncode != 0:
        yield {"step": "building", "status": "error",
               "message": (res.stderr or res.stdout)[-900:]}
        return
    yield {"step": "building", "status": "done", "message": "Cloud Build successful ✓"}
    yield {"step": "pushing", "status": "done", "message": "Image available in registry ✓"}

    # ── Cloud Run deploy ────────────────────────────────────────────────────
    yield {"step": "deploying", "status": "running", "message": "Deploying to Cloud Run..."}
    res = _run([
        gcloud, "run", "deploy", service_name,
        "--image",    image_name,
        "--platform", "managed",
        "--region",   gcp_region,
        "--allow-unauthenticated",
        "--port",     "8080",
        "--memory",   "512Mi",
        "--cpu",      "1",
        "--timeout",  "300",
        "--project",  gcp_project,
        "--format",   "value(status.url)",
        "--quiet",
    ])
    if res.returncode != 0:
        yield {"step": "deploying", "status": "error",
               "message": (res.stderr or res.stdout)[-900:]}
        return

    endpoint_url = res.stdout.strip()
    if not endpoint_url:
        res2 = _run([
            gcloud, "run", "services", "describe", service_name,
            "--region", gcp_region,
            "--format", "value(status.url)",
            "--project", gcp_project,
        ])
        endpoint_url = res2.stdout.strip()

    yield {
        "step": "live",
        "status": "done",
        "message": "Model API is live! 🚀",
        "endpoint": endpoint_url,
        "service_name": service_name,
    }
