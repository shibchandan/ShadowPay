import React from 'react';
import { formatINR } from '../App.jsx';
import {
  PhoneIcon,
  AntennaIcon,
  ArrowRightIcon,
  ChevronDownIcon,
} from './Icons.jsx';

export default function AuditLedger({ transactions, expandedTxId, setExpandedTxId }) {
  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Audit ledger</h1>
        <p className="page-description">
          Settled and rejected transactions. Expand any row to view routing and settlement details.
        </p>
      </header>

      <section className="card card-flush">
        <div className="card-header">
          <h2 className="card-title">Transactions</h2>
          <span className="card-meta tabular">
            {transactions.length} {transactions.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="empty-state">
            No transactions yet. Queue a payment in Wallet &amp; pay and flush bridge nodes in Mesh simulator.
          </div>
        ) : (
          <div>
            <div className="ledger-header-row" aria-hidden="true">
              <span>Route</span>
              <span>Amount</span>
              <span>Status</span>
              <span />
            </div>

            {transactions.map((tx) => {
              const isExpanded = expandedTxId === tx._id;
              const isSettled = tx.status === 'SETTLED';
              const senderName = (tx.senderVpa || '').split('@')[0] || '—';
              const receiverName = (tx.receiverVpa || '').split('@')[0] || '—';
              const bridgeName = (tx.bridgeNodeId || '').replace('phone-', '') || '—';
              const statusClass = (tx.status || '').toLowerCase();
              const recordedAt = tx.signedAt
                ? new Date(tx.signedAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })
                : '—';

              return (
                <div
                  className={`ledger-item ${isExpanded ? 'expanded' : ''}`}
                  key={tx._id}
                >
                  <button
                    type="button"
                    className="ledger-item-header"
                    onClick={() => setExpandedTxId(isExpanded ? null : tx._id)}
                    aria-expanded={isExpanded}
                  >
                    <div className="ledger-route-cell">
                      <span className="ledger-route">
                        <span>{senderName}</span>
                        <ArrowRightIcon />
                        <span>{receiverName}</span>
                      </span>
                      <span className="ledger-sub">
                        {tx.hopCount} {tx.hopCount === 1 ? 'hop' : 'hops'} · bridge{' '}
                        {bridgeName}
                      </span>
                    </div>

                    <span className="ledger-amount">{formatINR(tx.amount)}</span>

                    <span className={`tag-status ${statusClass}`}>
                      {isSettled ? 'Settled' : 'Rejected'}
                    </span>

                    <span className="ledger-chevron">
                      <ChevronDownIcon />
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="ledger-details">
                      <div className="specs-grid">
                        <div className="spec-item">
                          <span className="spec-label">Reference</span>
                          <span className="spec-value">
                            {tx.packetHash ? tx.packetHash.slice(0, 8) : '—'}
                          </span>
                        </div>
                        <div className="spec-item">
                          <span className="spec-label">Mode</span>
                          <span className="spec-value">
                            {tx.isPrefunded || tx.hopCount > 0
                              ? 'Pre-funded wallet'
                              : 'Direct debit'}
                          </span>
                        </div>
                        <div className="spec-item">
                          <span className="spec-label">Bridge node</span>
                          <span className="spec-value">{bridgeName}</span>
                        </div>
                        <div className="spec-item">
                          <span className="spec-label">Recorded</span>
                          <span className="spec-value">{recordedAt}</span>
                        </div>
                      </div>

                      <div className="audit-path-block">
                        <span className="audit-block-label">Delivery path</span>
                        <div className="audit-path-flow">
                          <div className="audit-hop verified">
                            <PhoneIcon />
                            <div className="audit-hop-info">
                              <span className="hop-name">{senderName}</span>
                              <span className="hop-status">Sender</span>
                            </div>
                          </div>

                          {tx.auditedPath && tx.auditedPath.length > 0 ? (
                            tx.auditedPath.map((hop, index) => (
                              <React.Fragment key={index}>
                                <span className="hop-connector" aria-hidden="true">
                                  <ArrowRightIcon />
                                </span>
                                <div
                                  className={`audit-hop ${hop.verified ? 'verified' : 'unverified'}`}
                                >
                                  {(hop.deviceId || '').includes('bridge') ? (
                                    <AntennaIcon />
                                  ) : (
                                    <PhoneIcon />
                                  )}
                                  <div className="audit-hop-info">
                                    <span className="hop-name">
                                      {(hop.deviceId || '').replace('phone-', '') || '—'}
                                    </span>
                                    <span className="hop-status">
                                      {hop.verified ? 'Relayed' : 'Failed'}
                                    </span>
                                  </div>
                                </div>
                              </React.Fragment>
                            ))
                          ) : (
                            <>
                              <span className="hop-connector" aria-hidden="true">
                                <ArrowRightIcon />
                              </span>
                              <div className="audit-hop direct">
                                <AntennaIcon />
                                <div className="audit-hop-info">
                                  <span className="hop-name">{bridgeName}</span>
                                  <span className="hop-status">Direct</span>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
