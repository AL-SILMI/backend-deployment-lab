import React from 'react';
import {
  Activity,
  Database,
  Clock,
  Server,
  Layers,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import './ServerMonitoring.css';

function formatUptime(seconds) {
  if (seconds === null || seconds === undefined) return 'Unavailable';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function ServerMonitoring({
  healthState,
  onRefreshHealth,
  isCheckingHealth,
}) {
  const isOnline = healthState.status === 'online';
  const isDbUnavailable = healthState.status === 'db_unavailable';

  return (
    <div className="monitoring-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Server Monitoring</h1>
          <p className="page-subtitle">
            Real-time health telemetry collected directly from <code className="mono">GET /api/health</code>.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onRefreshHealth}
          disabled={isCheckingHealth}
        >
          <RefreshCw size={15} className={isCheckingHealth ? 'spin' : ''} />
          Run Health Check
        </button>
      </div>

      <div className="monitoring-grid">
        <div className="panel monitor-card">
          <div className="monitor-label">
            <Server size={16} />
            <span>Backend Health</span>
          </div>
          <div className="monitor-value">
            {isOnline ? (
              <span className="badge badge-success">
                <CheckCircle2 size={14} /> Healthy
              </span>
            ) : isDbUnavailable ? (
              <span className="badge badge-warning">
                <AlertTriangle size={14} /> Degraded (DB Unavailable)
              </span>
            ) : (
              <span className="badge badge-error">
                <XCircle size={14} /> Offline
              </span>
            )}
          </div>
        </div>

        <div className="panel monitor-card">
          <div className="monitor-label">
            <Database size={16} />
            <span>Database Connection</span>
          </div>
          <div className="monitor-value">
            <span
              className={`badge ${
                healthState.database === 'connected' ? 'badge-success' : 'badge-error'
              }`}
            >
              {healthState.database || 'disconnected'}
            </span>
          </div>
        </div>

        <div className="panel monitor-card">
          <div className="monitor-label">
            <Clock size={16} />
            <span>Server Uptime</span>
          </div>
          <div className="monitor-text mono">
            {formatUptime(healthState.uptime)}
          </div>
        </div>

        <div className="panel monitor-card">
          <div className="monitor-label">
            <Layers size={16} />
            <span>Environment</span>
          </div>
          <div className="monitor-text mono">
            {healthState.environment || 'unavailable'}
          </div>
        </div>

        <div className="panel monitor-card">
          <div className="monitor-label">
            <Activity size={16} />
            <span>API Health & Latency</span>
          </div>
          <div className="monitor-text mono">
            {healthState.responseTimeMs !== null
              ? `${healthState.responseTimeMs} ms`
              : 'Unreachable'}
          </div>
        </div>

        <div className="panel monitor-card">
          <div className="monitor-label">
            <Clock size={16} />
            <span>Last Health Check</span>
          </div>
          <div className="monitor-text mono">
            {healthState.lastChecked
              ? new Date(healthState.lastChecked).toLocaleTimeString()
              : 'Never'}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Raw Health Endpoint Response</h2>
        {healthState.rawPayload ? (
          <pre className="json-output mono">
            {JSON.stringify(healthState.rawPayload, null, 2)}
          </pre>
        ) : (
          <div className="response-empty">
            {healthState.error || 'No response payload received from GET /api/health.'}
          </div>
        )}
      </div>
    </div>
  );
}
