import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, Link, Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import axios from "axios";

// Components
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import UploadZone from "./components/UploadZone";
import DeployProgress from "./components/DeployProgress";
import EndpointCard from "./components/EndpointCard";
import MyAPIs from "./components/MyAPIs";
import Background3D from "./components/Background3D";
import GlassModal from "./components/GlassModal";
import SecurityScan from "./components/SecurityScan";
import AutoScaleSimulator from "./components/AutoScaleSimulator";
import APICheck from "./components/APICheck";
import CloudCredentials from "./components/CloudCredentials";

const API_BASE = window.location.hostname === "localhost" 
  ? "http://localhost:8000" 
  : "https://swiftml-backend-905010026783.us-central1.run.app";

// --- Protected Route Helper ---
function ProtectedRoute({ children, user, loading }) {
  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
      <p>Verifying Credentials...</p>
    </div>
  );
  if (!user) return <Navigate to="/" replace />;
  return children;
}

const CloudLogo = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ width: 20, height: 20 }}>
    <circle cx="6.5" cy="12" r="2.6" fill="currentColor" />
    <circle cx="16.5" cy="6.5" r="2.6" fill="currentColor" />
    <circle cx="16.5" cy="17.5" r="2.6" fill="currentColor" />
    <path d="M8.8 10.7L14.2 7.8M8.8 13.3L14.2 16.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

// --- Dashboard Layout Wrapper ---
function Layout({ children, user }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <>
      <Background3D />
      <header className="header">
        <div className="header-logo" onClick={() => navigate("/dashboard")} style={{ cursor: "pointer" }}>
          <div className="header-logo-icon">
            <CloudLogo />
          </div>
          SwiftML
        </div>
        
        <div className="dashboard-nav">
          <Link 
            to="/dashboard" 
            className={`nav-link ${location.pathname === "/dashboard" ? "active" : ""}`}
          >
            Predict
          </Link>
          <Link 
            to="/dashboard/api-check" 
            className={`nav-link ${location.pathname === "/dashboard/api-check" ? "active" : ""}`}
            style={{ fontWeight: 700, color: location.pathname === "/dashboard/api-check" ? '#F7C992' : undefined }}
          >
            API Check
          </Link>
          <Link 
            to="/dashboard/credentials" 
            className={`nav-link ${location.pathname === "/dashboard/credentials" ? "active" : ""}`}
            style={{ fontWeight: 700, color: location.pathname === "/dashboard/credentials" ? '#F7C992' : undefined }}
          >
            Cloud Credentials
          </Link>
          <button className="nav-link" onClick={() => setIsModalOpen(true)}>
            Command Center
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div className="user-profile">
            <span className="user-name">{user?.displayName || "Commander"}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
          <span className="header-badge">LIVE</span>
        </div>
      </header>

      <main className="main-content">
        {children}
      </main>

      <GlassModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Command Center · Deployed APIs"
      >
        <MyAPIs />
      </GlassModal>
    </>
  );
}

// --- Main Dashboard View ---
function ModelDashboard() {
  const [stage, setStage] = useState("upload");
  const [modelData, setModelData] = useState(null);
  const [isScaled, setIsScaled] = useState(false);
  const [securityScan, setSecurityScan] = useState(null);
  const [awaitingSecurityDecision, setAwaitingSecurityDecision] = useState(false);

  const handleUploaded = (data) => {
    setModelData(data);
    if (data.security_scan && (data.security_scan.blocked || data.security_scan.status !== "CLEAN")) {
      setAwaitingSecurityDecision(true);
      return;
    }
    proceedToDeploy(data);
  };

  const proceedToDeploy = async (data) => {
    setAwaitingSecurityDecision(false);
    setStage("deploying");
    try {
      const aiRes = await axios.post(`${API_BASE}/api/upload/analyze/${data.model_id}`, { inspection: data.inspection });
      setModelData(prev => ({ ...prev, aiAnalysis: aiRes.data }));
    } catch { /* skip */ }
  };

  const handleDeployed = (endpoint, apiKey) => {
    setModelData(prev => ({ ...prev, endpoint, api_key: apiKey || prev?.api_key || "", deployedAt: new Date().toISOString() }));
    setStage("done");
  };

  const handleReset = () => {
    setModelData(null);
    setSecurityScan(null);
    setAwaitingSecurityDecision(false);
    setStage("upload");
  };

  return (
    <div className="dashboard-content fade-in">
       {/* Auto-scaler button for the prediction view */}
       <div className="floating-actions">
          <button 
            className="neon-button-sm" 
            onClick={() => setIsScaled(!isScaled)}
            style={isScaled ? {} : { background: '#F7C992', borderColor: '#F7C992', color: '#0E0E0E' }}
          >
            {isScaled ? "← Back to Predict" : "⚡ AI Auto-Scale"}
          </button>
       </div>

       {isScaled ? (
          <AutoScaleSimulator />
       ) : (
          <div className="glass-panel main-panel">
            {stage === "upload" && !awaitingSecurityDecision && (
              <UploadZone apiBase={API_BASE} onUploaded={handleUploaded} />
            )}
            {awaitingSecurityDecision && (
              <SecurityScan
                scanResult={modelData?.security_scan}
                onProceed={() => proceedToDeploy(modelData)}
                onCancel={handleReset}
              />
            )}
            {stage === "deploying" && (
              <DeployProgress
                apiBase={API_BASE}
                modelData={modelData}
                onDeployed={handleDeployed}
                onReset={handleReset}
              />
            )}
            {stage === "done" && (
              <EndpointCard modelData={modelData} onReset={handleReset} />
            )}
          </div>
       )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
      <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
      
      <Route path="/dashboard/*" element={
        <ProtectedRoute user={user} loading={loading}>
          <Layout user={user}>
            <Routes>
              <Route path="/" element={<ModelDashboard />} />
              <Route path="api-check" element={<APICheck />} />
              <Route path="credentials" element={<CloudCredentials apiBase={API_BASE} />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}
