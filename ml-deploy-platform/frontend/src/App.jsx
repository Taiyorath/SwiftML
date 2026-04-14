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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <path d="M17.5 19c2.5 0 4.5-2 4.5-4.5 0-2-1.3-3.7-3.2-4.2-.3-3.1-2.9-5.3-5.8-5.3-2.3 0-4.3 1.4-5.1 3.4C5.1 8.1 3 10.1 3 12.5c0 2.5 2 4.5 4.5 4.5h10"/>
    <path d="M12 13v-4"/>
    <path d="m9 12 3-3 3 3"/>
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
            style={{ fontWeight: 800, color: '#00f2fe' }}
          >
            API Check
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

  const handleDeployed = (endpoint) => {
    setModelData(prev => ({ ...prev, endpoint, deployedAt: new Date().toISOString() }));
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
            style={isScaled ? {} : {background: 'linear-gradient(90deg, #9333ea, #4f46e5)'}}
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
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}
