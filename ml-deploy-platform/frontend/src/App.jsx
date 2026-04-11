import { useState } from "react";
import axios from "axios";
import UploadZone from "./components/UploadZone";
import DeployProgress from "./components/DeployProgress";
import EndpointCard from "./components/EndpointCard";
import MyAPIs from "./components/MyAPIs";
import Background3D from "./components/Background3D";
import GlassModal from "./components/GlassModal";

const API_BASE = "http://localhost:8000";

export default function App() {
  const [stage, setStage] = useState("upload");
  const [modelData, setModelData] = useState(null);
  const [deployedModels, setDeployedModels] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleUploaded = async (data) => {
    setModelData(data);
    setStage("deploying");

    // AI analysis in background — silently continues if quota hit
    try {
      const aiRes = await axios.post(
        `${API_BASE}/api/upload/analyze/${data.model_id}`,
        { inspection: data.inspection }
      );
      setModelData((prev) => ({ ...prev, aiAnalysis: aiRes.data }));
    } catch {
      /* continue without AI docs */
    }
  };

  const handleDeployed = (endpoint) => {
    const model = { ...modelData, endpoint, deployedAt: new Date().toISOString() };
    setModelData(model);
    setDeployedModels((prev) => [model, ...prev]);
    setStage("done");
  };

  const handleReset = () => {
    setModelData(null);
    setStage("upload");
  };

  return (
    <>
      <Background3D />
      
      <header className="header">
        <div className="header-logo">
          <div className="header-logo-icon">🚀</div>
          ModelDeploy
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {stage !== "upload" && (
            <button className="btn-ghost" onClick={handleReset}>
              ← New Upload
            </button>
          )}
          <button 
            className="neon-button-sm" 
            onClick={() => setIsModalOpen(true)}
          >
            My Deployed APIs
          </button>
          <span className="header-badge">LIVE</span>
        </div>
      </header>

      <main className="main glass-panel main-panel">
        {stage === "upload" && (
          <div className="fade-in">
            <UploadZone apiBase={API_BASE} onUploaded={handleUploaded} />
          </div>
        )}
        {stage === "deploying" && (
          <div className="fade-in">
            <DeployProgress
              apiBase={API_BASE}
              modelData={modelData}
              onDeployed={handleDeployed}
              onReset={handleReset}
            />
          </div>
        )}
        {stage === "done" && (
          <div className="fade-in">
            <EndpointCard modelData={modelData} onReset={handleReset} />
          </div>
        )}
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
