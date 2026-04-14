# SwiftML 🚀

**SwiftML** is a high-fidelity MLOps platform designed to deploy scikit-learn models to production-ready HTTPS endpoints in under 90 seconds. No DevOps, no boilerplate, just pure model value.

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://cloud2026-f6912.web.app)
[![API Backend](https://img.shields.io/badge/API-Live-blue)](https://swiftml-backend-905010026783.us-central1.run.app/health)

## ✨ Key Features

- **⚡ 90s Average Deploy Time**: Fast-tracked containerization and cloud orchestration.
- **📦 Zero-Config Containerization**: Auto-generated Dockerfiles and FastAPI wrappers for any scikit-learn model.
- **🌐 Universal ML Explorer**: A dynamic UI that automatically builds input forms based on your model's schema.
- **🧠 XAI Integration**: Post-hoc prediction explanations powered by Groq (LLama 3.3).
- **🛡️ Secure-by-Design**: Integrated secret scanning for model artifacts and safe pickle deserialization.
- **🧠 AI Auto-Scaling**: Predictive load balancing and self-healing cluster management.

## 🏗️ Technical Architecture

- **Frontend**: React 18, Framer Motion, Three.js (3D Neural Network Background).
- **Backend**: FastAPI (Python 3.11), Uvicorn.
- **Deployment Engine**: Google Cloud Build & Google Cloud Run.
- **Auth**: Firebase Authentication (Google OAuth).
- **Monitoring**: Live metrics and Kubernetes status simulation.

## 🚀 Quick Start

### Local Development

1. **Clone the repo:**
   ```bash
   git clone https://github.com/Taiyorath/SwiftML.git
   cd SwiftML
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

3. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### ☁️ Cloud Deployment

SwiftML is pre-configured for **Google Cloud Run** and **Firebase Hosting**.
- Refactor `deployer.py` uses `gcloud builds submit` for serverless model builds.
- Use `firebase deploy` for the frontend.

---

Built with ❤️ for the Next Gen of MLOps.
