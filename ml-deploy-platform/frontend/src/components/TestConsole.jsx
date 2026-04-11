import { useState } from "react";
import axios from "axios";

export default function TestConsole({ endpoint, modelData }) {
  const inspection = modelData?.inspection || {};
  const inputSchema = modelData?.aiAnalysis?.input_schema || {};
  const featureNames = inspection.feature_names ||
    Array.from({ length: inspection.input_count || 4 }, (_, i) => `feature_${i}`);

  const defaults = {};
  featureNames.forEach(n => { defaults[n] = inputSchema[n]?.example ?? 1.0; });

  const [inputs, setInputs] = useState(defaults);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [latency, setLatency] = useState(null);

  const run = async () => {
    setLoading(true); setError(""); setResponse(null);
    const t0 = Date.now();
    try {
      const res = await axios.post(`${endpoint}/predict`, inputs);
      setLatency(Date.now() - t0);
      setResponse(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="console-title">
        <span className="console-dot" />
        Live Test Console
      </div>

      <div className="input-grid">
        {featureNames.map(name => (
          <div key={name} className="input-group">
            <label className="input-label">
              {name}
              {inputSchema[name]?.description && (
                <span> — {inputSchema[name].description}</span>
              )}
            </label>
            <input
              type="number"
              step="any"
              className="input-field"
              value={inputs[name]}
              onChange={e => setInputs(p => ({ ...p, [name]: parseFloat(e.target.value) || 0 }))}
              placeholder={inputSchema[name]?.typical_range || "0.0"}
            />
          </div>
        ))}
      </div>

      <button className="btn-primary" style={{ width: "100%", padding: "13px" }} onClick={run} disabled={loading || !endpoint}>
        {loading ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><div className="spinner" style={{ width: 16, height: 16, borderColor: "rgba(255,255,255,0.3)", borderTopColor: "#fff" }} /> Predicting...</span> : "▶ Run Prediction"}
      </button>

      {response && (
        <div className="response-box">
          <div className="response-header">
            <span>Response · 200 OK</span>
            {latency && <span className="latency-badge">{latency}ms</span>}
          </div>
          <pre className="response-pre">{JSON.stringify(response, null, 2)}</pre>
        </div>
      )}
      {error && <div className="banner-error" style={{ marginTop: 12 }}>⚠ {error}</div>}
    </div>
  );
}
