import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";

const REGIONS = [
  "us-central1",
  "us-east1",
  "us-west1",
  "europe-west1",
  "asia-south1",
  "asia-east1",
];

export default function CloudCredentials({ apiBase }) {
  const [projectId, setProjectId] = useState("");
  const [region, setRegion] = useState("us-central1");
  const [gcloudPath, setGcloudPath] = useState("");
  const [saJson, setSaJson] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cliOutput, setCliOutput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${apiBase}/api/credentials/gcp`);
      setStatus(res.data);
      setProjectId(res.data.project_id || "");
      setRegion(res.data.region || "us-central1");
      setGcloudPath(res.data.gcloud_path || "");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load GCP credentials status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [apiBase]);

  const handleJsonUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSaJson(String(ev.target?.result || ""));
      setError("");
    };
    reader.readAsText(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post(`${apiBase}/api/credentials/gcp`, {
        project_id: projectId,
        region,
        gcloud_path: gcloudPath,
        service_account_json: saJson.trim() || null,
      });
      setCliOutput(res.data.cli_output || "");
      setSaJson("");
      setSuccess("Google Cloud credentials & CLI config saved.");
      await fetchStatus();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save GCP credentials.");
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post(`${apiBase}/api/credentials/gcp/verify`);
      setCliOutput(res.data.output || "");
      if (res.data.ok) {
        setSuccess(`Connected to ${res.data.project_id} as ${res.data.active_account}`);
      } else {
        setError("GCP verification returned an issue — check CLI output below.");
      }
      await fetchStatus();
    } catch (err) {
      setError(err.response?.data?.detail || "Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="dashboard-content fade-in">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel main-panel"
        style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
          <div>
            <div className="hero-badge" style={{ marginBottom: 12 }}>GCP CLI &amp; CREDENTIALS</div>
            <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 6 }}>
              Google Cloud <span className="ai-gradient-text">Vault</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              Configure your GCP Project, Region, and Service Account key directly from the dashboard — stored locally for `gcloud` builds &amp; Cloud Run deploys.
            </p>
          </div>

          <div
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: status?.authenticated ? "var(--green-bg)" : "var(--red-bg)",
              color: status?.authenticated ? "var(--green)" : "var(--red)",
              border: `1px solid ${status?.authenticated ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)"}`,
            }}
          >
            {loading ? "CHECKING..." : status?.authenticated ? `● CONNECTED (${status.active_account})` : "○ NOT AUTHENTICATED"}
          </div>
        </div>

        {/* Current CLI Status Summary */}
        <div className="card" style={{ marginBottom: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
          <div>
            <div className="label-small">Active Account</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "#FFFFFF", marginTop: 4 }}>
              {status?.active_account || "None"}
            </div>
          </div>
          <div>
            <div className="label-small">GCP Project ID</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent)", marginTop: 4 }}>
              {status?.project_id || "Not set"}
            </div>
          </div>
          <div>
            <div className="label-small">Cloud Run Region</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "#FFFFFF", marginTop: 4 }}>
              {status?.region || "us-central1"}
            </div>
          </div>
          <div>
            <div className="label-small">gcloud CLI</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: status?.gcloud_installed ? "var(--green)" : "var(--red)", marginTop: 4 }}>
              {status?.gcloud_installed ? "Installed ✓" : "Not found"}
            </div>
          </div>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: 16 }}>{error}</div>}
        {success && (
          <div
            style={{
              background: "var(--green-bg)",
              color: "var(--green)",
              border: "1px solid rgba(74,222,128,0.28)",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            ✓ {success}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div className="form-group">
              <label className="label-small">GCP Project ID</label>
              <input
                type="text"
                className="form-input"
                placeholder="my-gcp-project-id"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="label-small">Cloud Run Region</label>
              <select
                className="form-input"
                value={REGIONS.includes(region) ? region : "custom"}
                onChange={(e) => e.target.value !== "custom" && setRegion(e.target.value)}
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r} style={{ background: "#141414" }}>{r}</option>
                ))}
                {!REGIONS.includes(region) && <option value="custom">{region}</option>}
              </select>
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label className="label-small">
                Service Account JSON Key {status?.has_service_account_key ? `(Stored: ${status.service_account_email || "active"})` : "(Optional if gcloud is already logged in)"}
              </label>
              <label style={{ fontSize: 12, color: "var(--accent)", cursor: "pointer", fontWeight: 600 }}>
                Upload .json file
                <input type="file" accept=".json,application/json" onChange={handleJsonUpload} style={{ display: "none" }} />
              </label>
            </div>
            <textarea
              rows={5}
              className="form-input"
              placeholder='Paste GCP Service Account JSON here (leave blank to keep existing gcloud auth)...'
              value={saJson}
              onChange={(e) => setSaJson(e.target.value)}
              style={{ fontFamily: "var(--font-mono)", fontSize: 12, resize: "vertical" }}
            />
          </div>

          <div className="form-group">
            <label className="label-small">gcloud CLI Binary Path</label>
            <input
              type="text"
              className="form-input"
              value={gcloudPath}
              onChange={(e) => setGcloudPath(e.target.value)}
              style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
            />
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving & Activating..." : "Save & Activate Credentials"}
            </button>
            <button type="button" className="btn-ghost" onClick={handleVerify} disabled={verifying}>
              {verifying ? "Verifying..." : "Verify CLI Connection"}
            </button>
          </div>
        </form>

        {cliOutput && (
          <div className="card" style={{ marginTop: 22, background: "#0B0B0B" }}>
            <div className="label-small" style={{ marginBottom: 8 }}>gcloud CLI Output</div>
            <pre style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent-mint)", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
              {cliOutput}
            </pre>
          </div>
        )}
      </motion.div>
    </div>
  );
}
