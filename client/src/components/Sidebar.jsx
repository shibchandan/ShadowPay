import React from 'react';
import {
  LogoIcon,
  GridIcon,
  NetworkIcon,
  SendIcon,
  HistoryIcon,
  TerminalIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from './Icons.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', Icon: GridIcon },
  { id: 'mesh', label: 'Mesh simulator', Icon: NetworkIcon },
  { id: 'wallet', label: 'Wallet & pay', Icon: SendIcon },
  { id: 'ledger', label: 'Audit ledger', Icon: HistoryIcon },
  { id: 'console', label: 'Dev console', Icon: TerminalIcon },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  totalPacketsInMesh,
  sidebarOpen,
  setSidebarOpen,
  apiOnline,
}) {
  const statusText =
    apiOnline === true ? 'Online' : apiOnline === false ? 'Offline' : 'Connecting';
  const statusDotClass =
    apiOnline === true ? 'positive' : apiOnline === false ? 'negative' : '';

  return (
    <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <LogoIcon />
          <span className="brand-title">ShadowPay</span>
        </div>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-expanded={sidebarOpen}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {sidebarOpen ? <PanelLeftCloseIcon /> : <PanelLeftOpenIcon />}
        </button>
      </div>

      <nav className="sidebar-menu" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav-item ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
            aria-label={sidebarOpen ? undefined : label}
            title={sidebarOpen ? undefined : label}
          >
            <Icon />
            {sidebarOpen && <span>{label}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div
          className="rail-meta-row"
          title={sidebarOpen ? undefined : `Mesh grid: ${statusText}`}
        >
          <span className="rail-meta-label">
            <span className={`status-dot ${statusDotClass}`} aria-hidden="true" />
            {sidebarOpen && 'Mesh grid'}
          </span>
          {sidebarOpen && <span className="rail-meta-value">{statusText}</span>}
        </div>
        <div
          className="rail-meta-row"
          title={sidebarOpen ? undefined : `Queued packets: ${totalPacketsInMesh}`}
        >
          <span className="rail-meta-label">
            <span className="status-dot accent" aria-hidden="true" />
            {sidebarOpen && 'Queued packets'}
          </span>
          {sidebarOpen && (
            <span className="rail-meta-value">{totalPacketsInMesh}</span>
          )}
        </div>
      </div>
    </aside>
  );
}
