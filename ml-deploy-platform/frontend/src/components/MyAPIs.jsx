import { useState, useEffect } from "react";
import { subscribeToModels } from "../firebase";
import MonitoringPanel from "./MonitoringPanel";

export default function MyAPIs() {
  const [models, setModels] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToModels(setModels);
    return () => unsubscribe();
  }, []);

  if (models.length === 0) {
    return (
      <div className="card text-center py-10 fade-in" style={{ marginTop: 24 }}>
        <p style={{ color: "var(--text-muted)" }}>No deployed APIs yet.</p>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 8 }}>
          Upload a model to see it here!
        </p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {models.map((m) => {
          const isExpanded = expandedId === m.id;
          return (
            <div key={m.id} className="card" style={{ padding: "0" }}>
              {/* Header row */}
              <div 
                style={{ padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", borderBottom: isExpanded ? "1px solid var(--border)" : "none" }}
                onClick={() => setExpandedId(isExpanded ? null : m.id)}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <h4 style={{ margin: 0, fontSize: 18, color: "var(--accent)" }}>{m.model_type}</h4>
                    <span className="live-tag">LIVE</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 6, fontFamily: "var(--font-mono)" }}>
                    {m.endpoint}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>
                    {new Date(m.deployedAt).toLocaleString()}
                  </div>
                  <button className="neon-button-sm">
                    {isExpanded ? "HIDE MONITORING ▲" : "VIEW MONITORING ▼"}
                  </button>
                </div>
              </div>

              {/* Monitoring / Explorer details */}
              {isExpanded && (
                <div style={{ padding: "20px" }} className="fade-in">
                  <div style={{ marginBottom: 24 }}>
                    <MonitoringPanel serviceName={m.service_name} endpoint={m.endpoint} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
