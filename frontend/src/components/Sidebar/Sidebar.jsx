import React from 'react';
import {
  LayoutDashboard,
  Send,
  Users,
  Activity,
  CloudUpload,
  PlayCircle,
} from 'lucide-react';
import './Sidebar.css';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'playground', label: 'API Playground', icon: Send },
  { id: 'students', label: 'Student Management', icon: Users },
  { id: 'monitoring', label: 'Server Monitoring', icon: Activity },
  { id: 'deployment', label: 'Deployment Info', icon: CloudUpload },
  { id: 'demo', label: 'Demonstration Mode', icon: PlayCircle },
];

export default function Sidebar({ activeTab, onSelectTab, environment }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-section-label">LAB MODULES</div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-env-card">
          <div className="sidebar-env-label">ENVIRONMENT</div>
          <div className="sidebar-env-value mono">{environment || 'unknown'}</div>
        </div>
      </div>
    </aside>
  );
}
