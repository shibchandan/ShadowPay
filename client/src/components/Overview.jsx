import React from 'react';
import { formatINR } from '../App.jsx';

export default function Overview({ accounts, transactions, meshDevices, walletTokens }) {
  const activeNodesCount = meshDevices.length;
  const onlineBridgesCount = meshDevices.filter((d) => d.hasInternet).length;
  const offlineNodesCount = Math.max(0, activeNodesCount - onlineBridgesCount);
  const totalPacketsInMesh = meshDevices.reduce((sum, d) => sum + (d.packetCount || 0), 0);
  const totalLockedFunds = accounts.reduce(
    (sum, a) => sum + Number.parseFloat(a.prefundedBalance || 0),
    0
  );
  const settledTxsCount = transactions.filter((t) => t.status === 'SETTLED').length;
  const rejectedTxsCount = transactions.filter((t) => t.status !== 'SETTLED').length;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Overview</h1>
        <p className="page-description">
          Device status, queued packets, and account balances.
        </p>
      </header>

      <section className="stats-grid" aria-label="Simulation metrics">
        <div className="stat-card">
          <span className="stat-label">Devices</span>
          <span className="stat-value">{activeNodesCount}</span>
          <span className="stat-sub">
            {onlineBridgesCount} bridge · {offlineNodesCount} offline
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Packets in transit</span>
          <span className="stat-value">{totalPacketsInMesh}</span>
          <span className="stat-sub">Across device queues</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Prefunded pool</span>
          <span className="stat-value">{formatINR(totalLockedFunds)}</span>
          <span className="stat-sub">Reserved for offline use</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Settled transactions</span>
          <span className="stat-value">{settledTxsCount}</span>
          <span className="stat-sub">
            {rejectedTxsCount > 0 ? `${rejectedTxsCount} rejected` : '0 rejected'}
          </span>
        </div>
      </section>

      <section className="card card-flush">
        <div className="card-header">
          <h2 className="card-title">Accounts</h2>
          <span className="card-meta tabular">{accounts.length} total</span>
        </div>

        <div className="data-table-wrap">
          {accounts.length === 0 ? (
            <div className="empty-state">No accounts loaded</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>VPA</th>
                  <th className="col-right">Prefunded</th>
                  <th className="col-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc._id}>
                    <td className="account-name">{acc.name}</td>
                    <td className="account-vpa">{acc._id}</td>
                    <td className="col-right amount-cell amount-muted">
                      {formatINR(acc.prefundedBalance)}
                      {walletTokens[acc._id] && (
                        <span className="tag-inline">Locked</span>
                      )}
                    </td>
                    <td className="col-right amount-cell">{formatINR(acc.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
