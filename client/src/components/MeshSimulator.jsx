import React from 'react';
import {
  AntennaIcon,
  PhoneIcon,
  InfoIcon,
  RefreshIcon,
  UploadIcon,
  RotateCcwIcon,
} from './Icons.jsx';

const NODE_POSITIONS = {
  'phone-alice': { x: 18, y: 72 },
  'phone-stranger1': { x: 18, y: 28 },
  'phone-stranger2': { x: 50, y: 50 },
  'phone-stranger3': { x: 82, y: 72 },
  'phone-bridge': { x: 82, y: 28 },
};

const CONNECTIONS = [
  ['phone-alice', 'phone-stranger1'],
  ['phone-alice', 'phone-stranger2'],
  ['phone-stranger1', 'phone-stranger2'],
  ['phone-stranger1', 'phone-bridge'],
  ['phone-stranger2', 'phone-stranger3'],
  ['phone-stranger2', 'phone-bridge'],
  ['phone-stranger3', 'phone-bridge'],
];

const NODE_LABELS = {
  'phone-alice': 'Alice (phone-alice)',
  'phone-stranger1': 'Stranger 1 (transit)',
  'phone-stranger2': 'Stranger 2 (transit)',
  'phone-stranger3': 'Stranger 3 (transit)',
  'phone-bridge': 'Bridge gateway',
};

export default function MeshSimulator({
  meshDevices,
  loading,
  apiOnline,
  handleGossip,
  handleFlush,
  handleReset,
  handleToggleInternet,
  selectedNode,
  setSelectedNode,
  flyingPackets,
}) {
  const controlsDisabled = loading || apiOnline === false;
  const getDevice = (id) => meshDevices.find((d) => d.deviceId === id);

  const isConnectionActive = (n1, n2) =>
    flyingPackets.some(
      (p) => (p.from === n1 && p.to === n2) || (p.from === n2 && p.to === n1)
    );

  const selectedDevInfo = getDevice(selectedNode);

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Mesh simulator</h1>
        <p className="page-description">
          Inspect device queues, run gossip rounds, and toggle bridge connectivity.
        </p>
      </header>

      <section className="card">
        <div className="mesh-layout">
          <div className="mesh-canvas" aria-label="Mesh topology graph">
            <div className="mesh-canvas-legend" aria-hidden="true">
              <span className="legend-item">
                <span className="status-dot accent" />
                Bridge
              </span>
              <span className="legend-item">
                <span className="status-dot" />
                Offline
              </span>
            </div>

            <svg className="mesh-connections" aria-hidden="true">
              {CONNECTIONS.map(([n1, n2], idx) => {
                const p1 = NODE_POSITIONS[n1];
                const p2 = NODE_POSITIONS[n2];
                if (!p1 || !p2) return null;
                const isActive = isConnectionActive(n1, n2);
                return (
                  <line
                    key={idx}
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke={
                      isActive ? '#45b8b0' : 'rgba(237, 237, 237, 0.12)'
                    }
                    strokeWidth={isActive ? '2' : '1'}
                    strokeDasharray={isActive ? undefined : '4 4'}
                  />
                );
              })}
            </svg>

            {flyingPackets.map((f) => {
              const start = NODE_POSITIONS[f.from];
              const end = NODE_POSITIONS[f.to];
              if (!start || !end) return null;
              return (
                <div
                  key={f.id}
                  className="flying-packet"
                  style={{
                    '--start-x': `${start.x}%`,
                    '--start-y': `${start.y}%`,
                    '--end-x': `${end.x}%`,
                    '--end-y': `${end.y}%`,
                  }}
                />
              );
            })}

            {Object.entries(NODE_POSITIONS).map(([id, pos]) => {
              const dev = getDevice(id);
              const count = dev ? dev.packetCount : 0;
              const isBridge = dev ? dev.hasInternet : false;
              const isSelected = selectedNode === id;

              return (
                <button
                  key={id}
                  type="button"
                  className={`mesh-node ${isBridge ? 'bridge' : ''} ${isSelected ? 'selected' : ''}`}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={() => setSelectedNode(isSelected ? null : id)}
                  aria-pressed={isSelected}
                  aria-label={`${NODE_LABELS[id] || id}, ${isBridge ? 'bridge online' : 'offline'}, ${count} queued packets`}
                >
                  {isBridge ? <AntennaIcon /> : <PhoneIcon />}
                  <span className="node-id">{id.replace('phone-', '')}</span>
                  <span className="node-net">{isBridge ? 'Bridge' : 'Offline'}</span>
                  {count > 0 && <span className="node-count">{count}</span>}
                </button>
              );
            })}
          </div>

          <aside className="inspector-panel" aria-label="Node inspector">
            {selectedDevInfo ? (
              <>
                <div className="inspector-header">
                  <div className="inspector-title">
                    {selectedDevInfo.hasInternet ? <AntennaIcon /> : <PhoneIcon />}
                    <span>{NODE_LABELS[selectedDevInfo.deviceId] || selectedDevInfo.deviceId}</span>
                  </div>
                  <span className="card-meta tabular">
                    {selectedDevInfo.hasInternet ? 'Online' : 'Offline'}
                  </span>
                </div>

                <div className="inspector-toggle-row">
                  <label htmlFor="node-internet-toggle" className="switch-label">
                    {selectedDevInfo.hasInternet
                      ? 'Bridge gateway active'
                      : 'Offline relay (gossip only)'}
                  </label>
                  <span className="switch-container">
                    <input
                      id="node-internet-toggle"
                      type="checkbox"
                      checked={selectedDevInfo.hasInternet}
                      onChange={() => handleToggleInternet(selectedDevInfo.deviceId)}
                      disabled={controlsDisabled}
                    />
                    <span className="switch-slider" />
                  </span>
                </div>

                <div className="queue-header">
                  <span>Queued packets</span>
                  <span className="mono tabular">{selectedDevInfo.packetCount}</span>
                </div>

                {selectedDevInfo.packets && selectedDevInfo.packets.length > 0 ? (
                  <div className="queue-list">
                    {selectedDevInfo.packets.map((pkt) => (
                      <div key={pkt.packetId} className="queue-item">
                        <div className="queue-item-meta">
                          <span className="queue-item-id">{pkt.packetId.slice(0, 8)}</span>
                          <span className="queue-item-ttl">TTL {pkt.ttl}</span>
                        </div>
                        {pkt.path && pkt.path.length > 0 && (
                          <div className="queue-item-hops">
                            {pkt.path
                              .map((h) => h.receiverNodeId.replace('phone-', ''))
                              .join(' → ')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    No packets queued on this device
                  </div>
                )}
              </>
            ) : (
              <div className="inspector-placeholder">
                <InfoIcon />
                <span>
                  Select a node on the mesh canvas to inspect its packet queue and toggle internet connectivity.
                </span>
              </div>
            )}
          </aside>
        </div>

        <div className="simulator-controls">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGossip}
            disabled={controlsDisabled}
          >
            <RefreshIcon />
            Run gossip round
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleFlush}
            disabled={controlsDisabled}
          >
            <UploadIcon />
            Flush bridges
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleReset}
            disabled={controlsDisabled}
          >
            <RotateCcwIcon />
            Reset simulation
          </button>
        </div>
      </section>
    </div>
  );
}
