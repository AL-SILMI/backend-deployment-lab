import React, { useState } from 'react';
import {
  ArrowDown,
  ExternalLink,
  Check,
  Terminal,
  GitBranch,
  Cloud,
  Server,
  Database,
  Globe,
  Monitor,
  Code2,
} from 'lucide-react';
import './DeploymentInfo.css';

const PIPELINE_STEPS = [
  { label: 'Developer', sub: 'Writes REST API & Schema', icon: Code2 },
  { label: 'VS Code / Antigravity', sub: 'Local build & verification', icon: Terminal },
  { label: 'GitHub Repository', sub: 'Version control & push', icon: GitBranch },
  { label: 'Render', sub: 'Automated build & deploy', icon: Cloud },
  { label: 'Express Backend', sub: 'Node.js Web Service (0.0.0.0:PORT)', icon: Server },
  { label: 'MongoDB Atlas', sub: 'Cloud database cluster', icon: Database },
  { label: 'Live API Endpoints', sub: '/api/health & /api/students', icon: Globe },
  { label: 'React Frontend', sub: 'Static Site consuming live API', icon: Monitor },
];

export default function DeploymentInfo({ baseUrl, onUpdateBaseUrl, environment }) {
  const [urlInput, setUrlInput] = useState(baseUrl);
  const [saved, setSaved] = useState(false);

  const frontendUrl =
    import.meta.env.VITE_FRONTEND_URL || window.location.origin;

  const handleSave = (e) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onUpdateBaseUrl(urlInput.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="deployment-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Deployment Information</h1>
          <p className="page-subtitle">
            Cloud deployment architecture, environment configuration, and Render setup guide.
          </p>
        </div>
        <a
          href={baseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          <ExternalLink size={15} />
          Open Backend URL
        </a>
      </div>

      <div className="deployment-grid">
        <div className="panel">
          <h2 className="panel-title">Deployment Architecture</h2>
          <div className="pipeline-flow">
            {PIPELINE_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <React.Fragment key={step.label}>
                  <div className="pipeline-node">
                    <div className="pipeline-icon">
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className="pipeline-label">{step.label}</div>
                      <div className="pipeline-sub">{step.sub}</div>
                    </div>
                  </div>
                  {index < PIPELINE_STEPS.length - 1 && (
                    <div className="pipeline-arrow">
                      <ArrowDown size={14} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="deployment-right">
          <div className="panel">
            <h2 className="panel-title">Active Endpoints & Environment</h2>
            <form onSubmit={handleSave} className="url-config-form">
              <label className="field-label">Backend / API Base URL</label>
              <div className="url-input-row">
                <input
                  type="url"
                  className="input-control mono"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://backend-deployment-lab-api.onrender.com"
                />
                <button type="submit" className="btn btn-primary">
                  {saved ? <Check size={15} /> : 'Apply'}
                </button>
              </div>
              <span className="field-hint">
                Switch between <code className="mono">http://localhost:5000</code> and your live Render URL.
              </span>
            </form>

            <div className="env-summary-list">
              <div className="config-row">
                <span className="config-label">Frontend URL</span>
                <span className="mono config-val">{frontendUrl}</span>
              </div>
              <div className="config-row">
                <span className="config-label">API Base URL</span>
                <span className="mono config-val">{baseUrl}/api</span>
              </div>
              <div className="config-row">
                <span className="config-label">Backend Environment</span>
                <span className="mono config-val">{environment || 'unknown'}</span>
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 className="panel-title">Render Deployment Instructions</h2>
            <div className="instructions-block">
              <div className="instruction-item">
                <strong>1. Backend Web Service (Render)</strong>
                <p>Root Directory: <code className="mono">backend</code></p>
                <p>Build Command: <code className="mono">npm install</code></p>
                <p>Start Command: <code className="mono">npm start</code></p>
              </div>
              <div className="instruction-item">
                <strong>2. Frontend Static Site (Render)</strong>
                <p>Root Directory: <code className="mono">frontend</code></p>
                <p>Build Command: <code className="mono">npm install && npm run build</code></p>
                <p>Publish Directory: <code className="mono">dist</code></p>
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 className="panel-title">Required Environment Variables</h2>
            <div className="env-vars-table">
              <div className="env-var-row">
                <code className="mono env-key">PORT</code>
                <span>Assigned automatically by Render (default 5000 locally)</span>
              </div>
              <div className="env-var-row">
                <code className="mono env-key">MONGODB_URI</code>
                <span>MongoDB Atlas connection string</span>
              </div>
              <div className="env-var-row">
                <code className="mono env-key">NODE_ENV</code>
                <span><code className="mono">production</code> on Render / <code className="mono">development</code> locally</span>
              </div>
              <div className="env-var-row">
                <code className="mono env-key">CLIENT_URL</code>
                <span>Deployed frontend URL for CORS</span>
              </div>
              <div className="env-var-row">
                <code className="mono env-key">VITE_API_BASE_URL</code>
                <span>Deployed backend URL (Frontend build env)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
