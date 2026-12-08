import React from 'react';
import {
  Server,
  Database,
  Users,
  Code2,
  Globe,
  Layers,
  Activity,
  ArrowRight,
  Clock,
} from 'lucide-react';
import './OverviewDashboard.css';

export default function OverviewDashboard({
  healthState,
  studentCount,
  studentError,
  baseUrl,
  activityLog,
  onNavigate,
}) {
  const getServerLabel = () => {
    switch (healthState.status) {
      case 'online':
        return { text: 'Online', cls: 'text-success' };
      case 'db_unavailable':
        return { text: 'Database unavailable', cls: 'text-warning' };
      case 'connecting':
        return { text: 'Connecting', cls: 'text-info' };
      default:
        return { text: 'Offline', cls: 'text-error' };
    }
  };

  const serverLabel = getServerLabel();
  const apiAvailable =
    healthState.status === 'online' || healthState.status === 'db_unavailable';

  return (
    <div className="overview-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview Dashboard</h1>
          <p className="page-subtitle">
            Live telemetry from your Express backend, MongoDB Atlas database, and recent API requests.
          </p>
        </div>
        <div className="overview-quick-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('playground')}
          >
            Open API Playground
            <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onNavigate('demo')}
          >
            Start Demo Mode
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="panel metric-card">
          <div className="metric-header">
            <span>Backend Server Status</span>
            <Server size={17} className="metric-icon" />
          </div>
          <div className={`metric-value ${serverLabel.cls}`}>{serverLabel.text}</div>
          <div className="metric-meta">
            {healthState.lastChecked
              ? `Checked at ${new Date(healthState.lastChecked).toLocaleTimeString()}`
              : 'Waiting for health check'}
          </div>
        </div>

        <div className="panel metric-card">
          <div className="metric-header">
            <span>API Availability</span>
            <Activity size={17} className="metric-icon" />
          </div>
          <div className={`metric-value ${apiAvailable ? 'text-success' : 'text-error'}`}>
            {healthState.status === 'connecting'
              ? 'Checking...'
              : apiAvailable
              ? 'Reachable'
              : 'Unreachable'}
          </div>
          <div className="metric-meta">
            {healthState.responseTimeMs !== null
              ? `Health latency: ${healthState.responseTimeMs} ms`
              : 'No response received'}
          </div>
        </div>

        <div className="panel metric-card">
          <div className="metric-header">
            <span>Total API Endpoints</span>
            <Code2 size={17} className="metric-icon" />
          </div>
          <div className="metric-value">7</div>
          <div className="metric-meta">1 Health + 6 Student CRUD routes</div>
        </div>

        <div className="panel metric-card">
          <div className="metric-header">
            <span>Total Students</span>
            <Users size={17} className="metric-icon" />
          </div>
          <div className="metric-value">
            {studentCount !== null ? studentCount : '—'}
          </div>
          <div className="metric-meta">
            {studentError ? (
              <span className="text-warning">{studentError}</span>
            ) : (
              'Live count from MongoDB'
            )}
          </div>
        </div>
      </div>

      <div className="overview-details-grid">
        <div className="panel">
          <h2 className="panel-title">Runtime Configuration</h2>
          <div className="config-list">
            <div className="config-row">
              <div className="config-label">
                <Database size={15} />
                <span>Database Connection</span>
              </div>
              <span
                className={`badge ${
                  healthState.database === 'connected'
                    ? 'badge-success'
                    : healthState.database === 'connecting'
                    ? 'badge-info'
                    : 'badge-error'
                }`}
              >
                {healthState.database || 'disconnected'}
              </span>
            </div>

            <div className="config-row">
              <div className="config-label">
                <Layers size={15} />
                <span>Current Environment</span>
              </div>
              <span className="mono config-val">
                {healthState.environment || 'unavailable'}
              </span>
            </div>

            <div className="config-row">
              <div className="config-label">
                <Globe size={15} />
                <span>Backend Base URL</span>
              </div>
              <span className="mono config-val">{baseUrl}</span>
            </div>
          </div>

          {healthState.error && (
            <div className="overview-alert">
              <strong>Connection Detail:</strong> {healthState.error}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-title-row">
            <h2 className="panel-title">Recent API Activity</h2>
            <span className="activity-count">{activityLog.length} requests</span>
          </div>

          {activityLog.length === 0 ? (
            <div className="empty-activity">
              No API requests recorded yet. Use API Playground, Student Management, or Demo Mode.
            </div>
          ) : (
            <div className="activity-list">
              {activityLog.slice(0, 7).map((entry) => (
                <div key={entry.id} className="activity-row">
                  <div className="activity-left">
                    <span className={`method-pill method-${entry.method}`}>
                      {entry.method}
                    </span>
                    <span className="mono activity-endpoint">{entry.endpoint}</span>
                  </div>
                  <div className="activity-right">
                    <span
                      className={`status-code ${
                        entry.status >= 200 && entry.status < 300
                          ? 'text-success'
                          : entry.status >= 400
                          ? 'text-error'
                          : 'text-warning'
                      } mono`}
                    >
                      {entry.status || 'ERR'}
                    </span>
                    <span className="activity-duration mono">{entry.durationMs} ms</span>
                    <span className="activity-time">
                      <Clock size={12} />
                      {entry.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
