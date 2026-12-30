# SwiftML

**Zero-config MLOps platform to turn scikit-learn artifacts into authenticated, production-ready HTTPS APIs on Google Cloud Run — in under 90 seconds.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Vercel Ready](https://img.shields.io/badge/Frontend-Vercel%20Ready-000000?logo=vercel&logoColor=white)](ml-deploy-platform/frontend/vercel.json)
[![Backend API](https://img.shields.io/badge/API-Health-blue)](https://swiftml-backend-905010026783.us-central1.run.app/health)
[![React 18](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](ml-deploy-platform/frontend/package.json)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](ml-deploy-platform/backend/main.py)

---

## Screenshots

### Landing Page
![SwiftML Landing Hero](docs/screenshots/landing-hero.png)

### Authentication Console
![SwiftML Sign In Page](docs/screenshots/auth-login.png)

### Interactive Backend API Reference (Swagger UI)
![SwiftML FastAPI Swagger Docs](docs/screenshots/api-docs.png)

---

## Key Features

- **Zero-Config Containerization** — Uploads a scikit-learn `.pkl`/`.joblib` model, inspects feature names and task type, and automatically generates a `Dockerfile`, `requirements.txt`, and FastAPI inference wrapper (`generator.py`).
- **Per-Model API Key Authentication** — Each deployment generates a unique `sk_swiftml_...` secret key and protects `/predict` using constant-time `hmac.compare_digest` verification via the `X-API-Key` header.
- **Google Cloud Credentials Vault** — Configure `GCP_PROJECT_ID`, Cloud Run region, `gcloud` CLI path, and optional Service Account JSON key directly from `/dashboard/credentials`, with live connection verification.
- **Universal API Check & Live Test Console** — Dynamically renders input forms from any live endpoint's feature schema and supports authenticated `X-API-Key` requests.
- **Artifact Security Scanning** — Scans uploaded model artifacts prior to deployment (`/api/security/scan/{model_id}`) and surfaces review controls before proceeding.
- **AI Analysis & Explainability** — Uses Groq (`llama-3.3-70b-versatile` by default) to generate model cards, sample `curl` docs, log anomaly analysis, and prediction explanations.
- **Log Intelligence & Cost Monitoring** — Tracks per-model request logs, latency stats, usage cost estimates, and optimization recommendations.
- **AI Auto-Scale Simulator & Live Cluster Mode** — Interactive traffic/scaling simulator with optional Prometheus live metrics integration (`/api/live-metrics/status`), paired with the companion Kubernetes manifests in `ai-autoscale-hackathon/`.
- **Firebase Authentication** — Protected dashboard routes powered by Firebase Auth (email/password & Google OAuth).

---

## Architecture

```mermaid
flowchart LR
    U[User / Browser] -->|React 18 + Vite| FE[SwiftML Frontend<br/>localhost:6060]
    FE -->|Firebase Auth| FB[Firebase Authentication]
    FE -->|REST + SSE| BE[FastAPI Control Plane<br/>localhost:8000]
    BE --> SEC[Security Scanner<br/>& Model Inspector]
    BE --> GEN[Dockerfile & Wrapper<br/>Code Generator]
    BE --> VAULT[GCP Credentials Vault<br/>& gcloud CLI]
    VAULT -->|Cloud Build + Deploy| CR[Google Cloud Run<br/>Authenticated Model API]
    BE --> AI[Groq LLM Layer<br/>Docs / Logs / XAI]
    BE --> OBS[Logs, Costs & Metrics<br/>Prometheus Optional]
```

---

## Repository Structure

```text
SwiftML/
├── ml-deploy-platform/
│   ├── backend/
│   │   ├── main.py                  # FastAPI entrypoint & router registration
│   │   ├── requirements.txt         # Python dependencies
│   │   ├── Dockerfile               # Backend container image
│   │   ├── .env.example             # Sample environment configuration
│   │   ├── create_demo_models.py    # Utility to generate sample sklearn models
│   │   ├── core/
│   │   │   ├── ai_layer.py          # Groq AI docs, log analysis & explanations
│   │   │   ├── cost_tracker.py      # Cost tracking & recommendations
│   │   │   ├── db.py                # Deployment metadata & GCP token cache
│   │   │   ├── deployer.py          # Cloud Build & Cloud Run deployment runner
│   │   │   ├── generator.py         # Wrapper, Dockerfile & requirements generator
│   │   │   ├── inspector.py         # Model schema & task type inspector
│   │   │   ├── log_store.py         # Request log storage & aggregation
│   │   │   └── secrets_scanner.py   # Artifact security scanner
│   │   ├── routers/
│   │   │   ├── upload.py            # Model upload & AI analysis
│   │   │   ├── deploy.py            # Streaming SSE deploy + API key generation
│   │   │   ├── models.py            # Deployed model registry
│   │   │   ├── credentials.py       # GCP Credentials Vault & verification
│   │   │   ├── security.py          # Pre-deploy security scan endpoints
│   │   │   ├── logs.py              # Logs, stats, anomaly analysis & XAI
│   │   │   ├── costs.py             # Cost metrics & optimization endpoints
│   │   │   ├── metrics.py           # Cloud Run service metrics
│   │   │   └── live_metrics.py      # Prometheus cluster status metrics
│   │   └── templates/               # Base Dockerfile & FastAPI wrapper templates
│   ├── frontend/
│   │   ├── index.html               # Fonts (Plus Jakarta Sans / JetBrains Mono)
│   │   ├── vite.config.js           # Dev server configured on port 6060
│   │   ├── vercel.json              # Vercel SPA routing & build config
│   │   └── src/
│   │       ├── App.jsx              # Routing, auth guard & dashboard layout
│   │       ├── firebase.js          # Firebase client initialization
│   │       ├── index.css            # Design tokens & responsive theme styles
│   │       └── components/
│   │           ├── LandingPage.jsx
│   │           ├── AuthPage.jsx
│   │           ├── Background3D.jsx
│   │           ├── UploadZone.jsx
│   │           ├── SecurityScan.jsx
│   │           ├── DeployProgress.jsx
│   │           ├── EndpointCard.jsx
│   │           ├── TestConsole.jsx
│   │           ├── APICheck.jsx
│   │           ├── CloudCredentials.jsx
│   │           ├── AutoScaleSimulator.jsx
│   │           ├── LogIntelligence.jsx
│   │           ├── CostMonitor.jsx
│   │           ├── MonitoringPanel.jsx
│   │           ├── MyAPIs.jsx
│   │           └── GlassModal.jsx
│   └── sample_models/               # Example .pkl models (gitignored)
├── ai-autoscale-hackathon/          # Companion K8s + Prometheus + AI autoscaler demo
├── API-check/                       # Standalone Universal ML Explorer demos
├── docs/screenshots/                # README screenshots
├── LICENSE                          # MIT License
└── README.md
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 5, React Router 7, Framer Motion, Recharts, Axios, Tailwind CSS, Three.js |
| **Backend** | Python 3.11, FastAPI, Uvicorn, Pydantic, scikit-learn, Joblib, NumPy, Pandas |
| **Cloud & Deployment** | Google Cloud Build, Google Cloud Run, `gcloud` CLI, Vercel (Frontend) |
| **Auth** | Firebase Authentication (Email/Password & Google OAuth) |
| **AI / Observability** | Groq (`llama-3.3-70b-versatile`), Google GenAI SDK, Prometheus, Kubernetes |

---

## Quick Start (Local Development)

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** and `npm`
- **Google Cloud SDK (`gcloud`)** *(only required for live Cloud Run deployments)*

### 1. Clone the repository
```bash
git clone https://github.com/Taiyorath/SwiftML.git
cd SwiftML
```

### 2. Start the Backend (FastAPI — port `8000`)
```bash
cd ml-deploy-platform/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your GCP and AI provider settings
python -m uvicorn main:app --reload --port 8000
```
- Health check: http://localhost:8000/health
- Interactive Swagger docs: http://localhost:8000/docs

### 3. Start the Frontend (Vite — port `6060`)
```bash
cd ml-deploy-platform/frontend
npm install
npm run dev
```
- App UI: http://localhost:6060/

### 4. (Optional) Generate sample scikit-learn models
```bash
cd ml-deploy-platform/backend
python create_demo_models.py
```

### 5. Deploy Frontend on Vercel
Import the repository in Vercel with:
- **Root Directory:** `ml-deploy-platform/frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

SPA routing rewrites are preconfigured in [`ml-deploy-platform/frontend/vercel.json`](ml-deploy-platform/frontend/vercel.json). Remember to add your Vercel domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google sign-in continues to work.

---

## Environment Variables

Configure these in `ml-deploy-platform/backend/.env`:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GCP_PROJECT_ID` | For deploy | `""` | Google Cloud project ID for Cloud Build & Cloud Run |
| `GCP_REGION` | For deploy | `us-central1` | Target Cloud Run region |
| `GCLOUD_PATH` | Optional | Local SDK path | Path to the `gcloud` CLI binary |
| `GROQ_API_KEY` | Optional | `""` | Enables AI model cards, log analysis & prediction XAI |
| `GROQ_MODEL` | Optional | `llama-3.3-70b-versatile` | Groq model identifier |
| `GEMINI_API_KEY` | Optional | `""` | Gemini API key (listed in `.env.example`) |
| `GEMINI_MODEL` | Optional | `gemini-2.0-flash` | Gemini model identifier |
| `PROMETHEUS_URL` | Optional | `http://localhost:9090` | Prometheus endpoint for Live Cluster Mode |
| `NAMESPACE` | Optional | `apps` | Kubernetes namespace queried for live metrics |
| `SWIFTML_API_KEY` | Runtime | Generated per deploy | Enforced as `X-API-Key` inside deployed model containers |

> You can also set `GCP_PROJECT_ID`, `GCP_REGION`, `GCLOUD_PATH`, and upload/activate a Service Account JSON key straight from the **Cloud Credentials** page (`/dashboard/credentials`) in the UI.

---

## Calling a Deployed Model API

Every deployed Cloud Run model service receives a generated `sk_swiftml_...` API key shown once deployment completes (with copy/reveal controls on the Endpoint Card):

```bash
curl -X POST "https://<your-model-service>.a.run.app/predict" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: sk_swiftml_your_generated_key" \
  -d '{"feature_0": 5.1, "feature_1": 3.5, "feature_2": 1.4, "feature_3": 0.2}'
```

---

## Backend API Reference

| Prefix | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| — | `GET` | `/health` | Control plane health check |
| `/api/upload` | `POST` | `/` | Upload & inspect model artifact + run scan |
| `/api/upload` | `POST` | `/analyze/{model_id}` | Generate AI model card & API documentation |
| `/api/deploy` | `POST` | `/stream/{model_id}` | Stream build & Cloud Run deploy events (SSE) |
| `/api/models` | `GET` | `/` | List deployed models |
| `/api/credentials` | `GET` | `/gcp` | Check current GCP config & active `gcloud` account |
| `/api/credentials` | `POST` | `/gcp` | Save GCP config & activate Service Account JSON |
| `/api/credentials` | `POST` | `/gcp/verify` | Verify active `gcloud` auth & project access |
| `/api/security` | `POST` / `GET` | `/scan/{model_id}` | Run or retrieve artifact security scan |
| `/api/logs` | `GET` | `/{model_id}/stats` | Fetch latency, error & throughput stats |
| `/api/logs` | `GET` | `/{model_id}/logs` | Retrieve recent prediction logs |
| `/api/logs` | `POST` | `/{model_id}/record` | Record a prediction event |
| `/api/logs` | `POST` | `/{model_id}/analyze` | Run AI log anomaly analysis |
| `/api/logs` | `POST` | `/{model_id}/explain` | Generate AI explanation for a prediction |
| `/api/costs` | `GET` | `/{model_id}` | Get per-model cost report |
| `/api/costs` | `GET` | `/{model_id}/recommend` | Get cost optimization recommendations |
| `/api/costs` | `POST` | `/{model_id}/record` | Record inference cost usage |
| `/api/costs` | `GET` | `/platform/summary` | Aggregate platform-wide cost summary |
| `/api/metrics` | `GET` | `/{service_name}` | Query Cloud Run metrics (`1h`, `6h`, `24h`, `7d`) |
| `/api/live-metrics` | `GET` | `/status` | Live cluster status from Prometheus |

---

## Companion Sub-Projects

- **`ai-autoscale-hackathon/`** — Self-contained Kubernetes auto-scaling & self-healing demo with Minikube manifests, Prometheus, Grafana, LSTM load predictor, and demo scripts. See [`ai-autoscale-hackathon/README.md`](ai-autoscale-hackathon/README.md).
- **`API-check/`** — Standalone HTML, Python, and JavaScript examples demonstrating dynamic schema exploration against deployed endpoints.

---

## Security Notes

- Sensitive files (`.env`, `.env.*`, `.gcp-key.json`, `*-key.json`, `service-account*.json`, `firebase-adminsdk.json`) and model binaries (`*.pkl`, `*.joblib`) are excluded via `.gitignore`.
- Service Account keys uploaded through the Credentials Vault are written to `backend/.gcp-key.json` with `0o600` file permissions.
- Deployed model endpoints validate `X-API-Key` using constant-time comparison (`hmac.compare_digest`).
- Never load untrusted pickle (`.pkl`) artifacts — always run the built-in artifact scanner and only deploy models from trusted sources.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
