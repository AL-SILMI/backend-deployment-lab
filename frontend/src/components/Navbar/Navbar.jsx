import React, { useState } from 'react';
import {
  Terminal,
  RefreshCw,
  Globe,
  Check,
  Wifi,
  WifiOff,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import './Navbar.css';

export default function Navbar({
  baseUrl,
  onUpdateBaseUrl,
  healthState,
  onRefreshHealth,
  isCheckingHealth,
}) {
  const [editingUrl, setEditingUrl] = useState(false);
  const [draftUrl, setDraftUrl] = useState(baseUrl);

  const handleSaveUrl = (e) => {
    e.preventDefault();
    if (draftUrl.trim()) {
      onUpdateBaseUrl(draftUrl.trim());
    }
    setEditingUrl(false);
  };

  const renderStatusBadge = () => {
    if (healthState.status === 'connecting') {
      return (
        <span className="badge badge-info">
          <Loader2 size={13} className="spin" />
          Connecting
        </span>
      );
    }
    if (healthState.status === 'online') {
      return (
        <span className="badge badge-success">
          <Wifi size={13} />
          Online
        </span>
      );
    }
    if (healthState.status === 'db_unavailable') {
      return (
        <span className="badge badge-warning">
          <AlertTriangle size={13} />
          Database unavailable
        </span>
      );
    }
    return (
      <span className="badge badge-error">
        <WifiOff size={13} />
        Offline
      </span>
    );
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">
          <Terminal size={18} />
        </div>
        <div>
          <div className="navbar-title">Backend Deployment Lab</div>
          <div className="navbar-tagline">Develop. Deploy. Test. Monitor.</div>
        </div>
      </div>

      <div className="navbar-controls">
        <div className="navbar-url-box">
          <Globe size={14} className="navbar-url-icon" />
          {editingUrl ? (
            <form onSubmit={handleSaveUrl} className="navbar-url-form">
              <input
                type="url"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                className="navbar-url-input mono"
                placeholder="https://your-app.onrender.com"
                autoFocus
              />
              <button type="submit" className="btn btn-primary navbar-url-save" title="Save Base URL">
                <Check size={14} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="navbar-url-display mono"
              onClick={() => {
                setDraftUrl(baseUrl);
                setEditingUrl(true);
              }}
              title="Click to change Backend Base URL (e.g. Render URL)"
            >
              {baseUrl}
            </button>
          )}
        </div>

        {renderStatusBadge()}

        <button
          type="button"
          className="btn navbar-refresh-btn"
          onClick={onRefreshHealth}
          disabled={isCheckingHealth}
          title="Check Backend Health"
        >
          <RefreshCw size={14} className={isCheckingHealth ? 'spin' : ''} />
          <span>Check</span>
        </button>
      </div>
    </header>
  );
}
