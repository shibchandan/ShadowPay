import React from 'react';
import { TrashIcon } from './Icons.jsx';

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'ROUTING', label: 'Routing' },
  { id: 'SETTLED', label: 'Settled' },
  { id: 'WARNING', label: 'Warning' },
  { id: 'ERROR', label: 'Errors' },
];

const LEVEL_LABELS = {
  system: 'SYS',
  routing: 'ROUTE',
  settled: 'OK',
  warning: 'WARN',
  error: 'ERR',
};

export default function DevConsole({
  outcomeLogs,
  terminalFilter,
  setTerminalFilter,
  setOutcomeLogs,
}) {
  const filteredLogs = outcomeLogs.filter((log) => {
    if (terminalFilter === 'ALL') return true;
    return log.type.toUpperCase() === terminalFilter;
  });

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Dev console</h1>
        <p className="page-description">
          Live simulation events and gateway logs.
        </p>
      </header>

      <section className="card card-flush">
        <div className="console-toolbar">
          <div className="console-tabs" role="tablist" aria-label="Filter log level">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={terminalFilter === f.id}
                className={`console-tab ${terminalFilter === f.id ? 'active' : ''}`}
                onClick={() => setTerminalFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="console-actions">
            <span className="card-meta tabular">
              {filteredLogs.length} {filteredLogs.length === 1 ? 'event' : 'events'}
            </span>
            <button
              type="button"
              className="console-clear"
              onClick={() => setOutcomeLogs([])}
            >
              <TrashIcon />
              Clear
            </button>
          </div>
        </div>

        <div className="console-body" role="log" aria-live="polite">
          {filteredLogs.length === 0 ? (
            <div className="empty-state">
              No routing events match the current filter
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div className="console-line" key={log.id}>
                <span className="console-time">{log.time}</span>
                <span className={`console-level ${log.type}`}>
                  {LEVEL_LABELS[log.type] || 'SYS'}
                </span>
                <span className="console-text">{log.text}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
