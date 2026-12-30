# SwiftML — Platform (`ml-deploy-platform`)

This folder contains the SwiftML React frontend and FastAPI backend control plane.

For full architecture diagrams, screenshots, API reference, environment variables, and license details, see the root [README.md](../README.md).

## Quick Start

### Backend (http://localhost:8000)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python -m uvicorn main:app --reload --port 8000
```

### Frontend (http://localhost:6060)
```bash
cd frontend
npm install
npm run dev
```

## Key Highlights
- **Per-model `X-API-Key` protection** on every generated Cloud Run endpoint (`core/generator.py`, `routers/deploy.py`).
- **Google Cloud Credentials Vault** at `/dashboard/credentials` (`routers/credentials.py`, `src/components/CloudCredentials.jsx`).
- **Dynamic API Check & Live Test Console** with `X-API-Key` header support (`APICheck.jsx`, `TestConsole.jsx`).
- **MIT Licensed** — see [LICENSE](../LICENSE).
