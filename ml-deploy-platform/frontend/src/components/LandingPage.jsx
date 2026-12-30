import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";

const SwiftMark = ({ size = 22 }) => (
  <svg viewBox="0 0 24 24" fill="none" style={{ width: size, height: size }}>
    <circle cx="6.5" cy="12" r="2.6" fill="currentColor" />
    <circle cx="16.5" cy="6.5" r="2.6" fill="currentColor" />
    <circle cx="16.5" cy="17.5" r="2.6" fill="currentColor" />
    <path d="M8.8 10.7L14.2 7.8M8.8 13.3L14.2 16.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

function DotMatrixChart({ heights }) {
  const rows = 14;
  return (
    <div className="dot-matrix" aria-hidden="true">
      {heights.map((activeCount, colIdx) => (
        <div key={colIdx} className="dot-col">
          {Array.from({ length: rows }).map((_, rowIdx) => {
            const fromBottom = rows - 1 - rowIdx;
            const isActive = fromBottom < activeCount;
            return (
              <span
                key={rowIdx}
                className={`dot-cell ${isActive ? "active" : ""}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

const MODEL_DECK = [
  {
    name: "RandomForest",
    ticker: "SKLEARN · PKL",
    metric: "14.2 ms",
    delta: "▼ 38.4% latency",
    badgeBg: "#E6E9FB",
    badgeColor: "#7E8CE0",
    glyph: "◈",
  },
  {
    name: "XGBoost",
    ticker: "BOOSTER · JOBLIB",
    metric: "9.8 ms",
    delta: "▼ 44.1% latency",
    badgeBg: "#FBEAD6",
    badgeColor: "#D98A3C",
    glyph: "◆",
  },
  {
    name: "LogisticReg",
    ticker: "LINEAR · PKL",
    metric: "4.1 ms",
    delta: "▼ 61.0% latency",
    badgeBg: "#E2F2EE",
    badgeColor: "#3D9A8B",
    glyph: "◉",
  },
];

export default function LandingPage() {
  const [deckIndex, setDeckIndex] = useState(0);
  const navigate = useNavigate();

  const currentModel = MODEL_DECK[deckIndex];
  const nextModel = () => setDeckIndex((prev) => (prev + 1) % MODEL_DECK.length);

  return (
    <div className="ed-landing">
      {/* ── Section 01: Obsidian Hero with Iridescent Thermal Blob ── */}
      <section className="ed-hero-shell">
        <nav className="ed-nav">
          <Link to="/" className="ed-brand" aria-label="SwiftML Home">
            <SwiftMark size={24} />
            <span>SwiftML</span>
          </Link>

          <div className="ed-nav-links">
            <a href="#workflow">Workflow</a>
            <a href="#metrics">Metrics</a>
            <a href="#models">Models</a>
          </div>

          <div className="ed-nav-actions">
            <Link to="/auth?mode=login" className="ed-link-muted">Sign In</Link>
            <Link to="/auth?mode=signup" className="ed-pill-white">
              Launch App
            </Link>
          </div>
        </nav>

        <div className="ed-hero-stage">
          {/* Organic Thermal / Mint Iridescent Blob */}
          <div className="ed-thermal-blob" aria-hidden="true">
            <svg viewBox="0 0 600 620" fill="none" className="ed-blob-svg">
              <defs>
                <linearGradient id="thermalGrad" x1="260" y1="20" x2="290" y2="590" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#CBE0E2" />
                  <stop offset="28%" stopColor="#8AA3A6" />
                  <stop offset="52%" stopColor="#E8B84B" />
                  <stop offset="72%" stopColor="#E54B2B" />
                  <stop offset="90%" stopColor="#6D541E" />
                  <stop offset="100%" stopColor="#141414" stopOpacity="0" />
                </linearGradient>
                <filter id="blobSoft" x="-15%" y="-15%" width="130%" height="130%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
              </defs>
              <path
                d="M312 36C364 36 394 84 378 134C364 178 408 216 446 258C496 312 486 410 412 444C344 476 286 456 232 512C176 570 86 544 74 472C62 398 118 358 106 294C94 232 160 190 218 184C268 178 238 98 256 64C270 40 288 36 312 36Z"
                fill="url(#thermalGrad)"
                filter="url(#blobSoft)"
              />
            </svg>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="ed-hero-copy"
          >
            <h1 className="ed-hero-title">
              Boundless
              <br />
              Model Flow
            </h1>
            <p className="ed-hero-sub">
              Experience the perfect balance of automated containerization and sleek
              observability. Your ML endpoints have never deployed this fast.
            </p>
          </motion.div>

          {/* Central Device / Console Mockup Frame */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="ed-device-frame"
          >
            <div className="ed-device-top">
              <span className="ed-device-diamond">❖</span>
              <span className="ed-device-tag">swiftml_prod</span>
              <span className="ed-device-addr">us-central1 · live</span>
            </div>

            <div className="ed-device-balance-row">
              <div className="ed-device-balance">
                <span className="ed-currency">$</span>0.004<span className="ed-decimal">.1k</span>
              </div>
              <svg className="ed-sparkline" viewBox="0 0 80 28" fill="none">
                <path
                  d="M2 20L12 16L20 22L30 11L40 17L50 9L60 15L70 6L78 10"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="ed-device-actions">
              <button type="button" className="ed-tile-btn" onClick={() => navigate("/auth?mode=signup")}>
                <span className="ed-tile-icon">+</span>
                <span>Upload</span>
              </button>
              <button type="button" className="ed-tile-btn" onClick={() => navigate("/auth?mode=signup")}>
                <span className="ed-tile-icon">↑</span>
                <span>Deploy</span>
              </button>
              <button type="button" className="ed-tile-btn" onClick={() => navigate("/auth?mode=signup")}>
                <span className="ed-tile-icon">↓</span>
                <span>API Check</span>
              </button>
              <button type="button" className="ed-tile-btn" onClick={() => navigate("/auth?mode=signup")}>
                <span className="ed-tile-icon">⚡</span>
                <span>Autoscale</span>
              </button>
            </div>

            <div className="ed-device-footer">
              <span>Explore models</span>
              <Link to="/auth?mode=signup">See all</Link>
            </div>
          </motion.div>

          <a href="#workflow" className="ed-scroll-hint">
            <span className="ed-mouse-pill">
              <span className="ed-mouse-dot" />
            </span>
            Explore Further
          </a>
        </div>
      </section>

      {/* ── Section 02: Speed / Efficiency / Freedom (Image 2 Motif) ── */}
      <section id="workflow" className="ed-split-section">
        <div className="ed-section-num">03</div>

        <div className="ed-split-grid">
          <div className="ed-split-left">
            <p className="ed-micro-copy">
              Containerize and serve scikit-learn models seamlessly without ever
              writing a Dockerfile.
            </p>

            <div className="ed-mini-card">
              <div className="ed-mini-title">12+ Runtimes</div>
              <div className="ed-mini-sub">Top Security · Pickle Guard</div>
              <Link to="/auth?mode=signup" className="ed-mini-pill">
                <span>⌘</span> Inspect Schema
              </Link>
            </div>
          </div>

          <div className="ed-split-center">
            <div className="ed-endpoint-phone">
              <div className="ed-phone-header">
                <span>←</span>
                <span>Endpoint Ready</span>
                <span style={{ opacity: 0 }}>•</span>
              </div>

              <div className="ed-qr-matrix" aria-hidden="true">
                <div className="ed-qr-badge">ML</div>
              </div>

              <div className="ed-phone-meta-card">
                <div className="ed-phone-meta-name">swiftml_api</div>
                <div className="ed-phone-meta-hash">https://api.swiftml.run/v2/predict</div>
                <div className="ed-phone-meta-stats">
                  <div>
                    <span>Runtime</span>
                    <strong>Python 3.11</strong>
                  </div>
                  <div>
                    <span>Cost</span>
                    <strong>$0.04/hr</strong>
                  </div>
                  <div>
                    <span>Speed</span>
                    <strong>84s</strong>
                  </div>
                </div>
                <Link to="/auth?mode=signup" className="ed-pill-champagne">
                  Deploy Your Model
                </Link>
              </div>
            </div>
          </div>

          <div className="ed-split-right">
            <h2 className="ed-stacked-words">
              Speed
              <br />
              Efficiency
              <br />
              Freedom
            </h2>
          </div>
        </div>

        <div className="ed-momentum-row">
          <span className="ed-momentum-tag">Momentum</span>
          <p className="ed-momentum-lead">
            Manage your ML endpoints with unmatched clarity — security scanning,
            live cost telemetry, and AI-powered XAI explanations built in.
          </p>
        </div>
      </section>

      {/* ── Stepped Architectural Transition: Dark -> Light (Image 3) ── */}
      <div className="ed-stepped-divider-to-light" aria-hidden="true">
        <svg viewBox="0 0 1440 72" preserveAspectRatio="none">
          <path
            d="M0,72 L0,24 Q0,10 14,10 L470,10 Q484,10 492,22 L502,34 Q510,44 524,44 L800,44 Q814,44 822,56 L830,64 Q838,72 852,72 L1440,72 Z"
            fill="#F5F5F5"
          />
        </svg>
      </div>

      {/* ── Section 03: Light Contrast Bento Stats with Dot-Matrix Charts ── */}
      <section id="metrics" className="ed-light-section">
        <div className="ed-light-inner">
          <h2 className="ed-light-heading">
            Trusted by ML teams
            <br />
            worldwide
          </h2>

          <div className="ed-bento-grid">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="ed-bento-card"
            >
              <div className="ed-bento-label">Active Deployments</div>
              <div className="ed-bento-value">+12k</div>
              <DotMatrixChart heights={[4, 6, 9, 7, 11, 8, 5, 12, 9, 6, 8, 10, 5, 7, 9, 11]} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="ed-bento-card ed-bento-stagger"
            >
              <div className="ed-bento-label">Avg Deploy Time</div>
              <div className="ed-bento-value">84s</div>
              <DotMatrixChart heights={[7, 9, 5, 11, 8, 12, 10, 6, 4, 8, 5, 3, 6, 9, 4, 10]} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="ed-bento-card"
            >
              <div className="ed-bento-label">Uptime Guarantee</div>
              <div className="ed-bento-value">99.9%</div>
              <DotMatrixChart heights={[6, 8, 11, 7, 5, 9, 12, 8, 6, 10, 7, 9, 11, 13, 8, 14]} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Section 04: Dark Fanned White Card Deck (Image 4) ── */}
      <section id="models" className="ed-deck-section">
        <h2 className="ed-deck-heading">Explore Models</h2>

        <div className="ed-deck-stage" onClick={nextModel} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && nextModel()}>
          <div className="ed-deck-card ed-deck-back-2" />
          <div className="ed-deck-card ed-deck-back-1" />
          <motion.div
            key={deckIndex}
            initial={{ opacity: 0.7, rotate: -6, scale: 0.97 }}
            animate={{ opacity: 1, rotate: -3, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="ed-deck-card ed-deck-front"
          >
            <div className="ed-deck-top">
              <div>
                <div className="ed-deck-name">{currentModel.name}</div>
                <div className="ed-deck-ticker">{currentModel.ticker}</div>
              </div>
              <div className="ed-deck-metric-wrap">
                <div className="ed-deck-metric">{currentModel.metric}</div>
                <div className="ed-deck-delta">{currentModel.delta}</div>
              </div>
            </div>

            <div className="ed-deck-emblem-row">
              <div
                className="ed-deck-emblem"
                style={{ background: currentModel.badgeBg, color: currentModel.badgeColor }}
              >
                {currentModel.glyph}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="ed-deck-counter">
          0{deckIndex + 1} / 0{MODEL_DECK.length} · Click card to cycle
        </div>
      </section>

      {/* ── Stepped Transition to Final CTA & Footer ── */}
      <div className="ed-stepped-divider-to-light" aria-hidden="true">
        <svg viewBox="0 0 1440 72" preserveAspectRatio="none">
          <path
            d="M0,72 L0,24 Q0,10 14,10 L470,10 Q484,10 492,22 L502,34 Q510,44 524,44 L800,44 Q814,44 822,56 L830,64 Q838,72 852,72 L1440,72 Z"
            fill="#F5F5F5"
          />
        </svg>
      </div>

      <footer className="ed-light-footer">
        <div className="ed-light-footer-inner">
          <div>
            <h3 className="ed-footer-cta-title">Unlock the MLOps Pipeline</h3>
            <p className="ed-footer-cta-sub">
              Upload your model artifact and receive a production HTTPS endpoint in under 90 seconds.
            </p>
          </div>
          <Link to="/auth?mode=signup" className="ed-pill-dark">
            Start Deploying →
          </Link>
        </div>
        <div className="ed-footer-bottom">
          <span>SwiftML · Zero-Config Model Deployment</span>
          <span>Google Cloud Run · FastAPI · React</span>
        </div>
      </footer>
    </div>
  );
}
