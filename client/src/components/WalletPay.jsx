import React from 'react';
import { LockIcon, SendIcon } from './Icons.jsx';

export default function WalletPay({
  accounts,
  loading,
  apiOnline,
  walletTokens,
  lockAmount,
  setLockAmount,
  handleLockFunds,
  senderVpa,
  setSenderVpa,
  receiverVpa,
  setReceiverVpa,
  amount,
  setAmount,
  isPrefunded,
  setIsPrefunded,
  pin,
  setPin,
  handleInject,
}) {
  const hasLockedBalance = Boolean(walletTokens[senderVpa]);
  const senderAccounts = accounts.filter((acc) => acc._id !== 'merchant@shadowpay');
  const numericAmount = Number.parseFloat(amount);
  const invalidPayment =
    !Number.isFinite(numericAmount) || numericAmount <= 0 || senderVpa === receiverVpa;
  const unavailable = loading || apiOnline === false || accounts.length === 0;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1 className="page-title">Wallet &amp; pay</h1>
        <p className="page-description">
          Reserve funds while online and send payments into the offline mesh.
        </p>
      </header>

      <div className="two-column-layout">
        <section className="card">
          <div className="card-header">
            <div className="card-title-group">
              <SendIcon />
              <h2 className="card-title">Send offline payment</h2>
            </div>
            <span className="card-meta">Queue: phone-alice</span>
          </div>

          <form className="form-stack" onSubmit={handleInject}>
            <div className="form-group">
              <label htmlFor="sender-vpa" className="form-label">
                From
              </label>
              <select
                id="sender-vpa"
                className="form-input"
                value={senderVpa}
                onChange={(e) => setSenderVpa(e.target.value)}
              >
                {senderAccounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name} ({acc._id})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="receiver-vpa" className="form-label">
                To
              </label>
              <select
                id="receiver-vpa"
                className="form-input"
                value={receiverVpa}
                onChange={(e) => setReceiverVpa(e.target.value)}
              >
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name} ({acc._id})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="payment-amount" className="form-label">
                Amount (INR)
              </label>
              <input
                id="payment-amount"
                className="form-input mono tabular"
                type="number"
                min="0.01"
                step="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-checkbox-row">
              <label htmlFor="prefunded-toggle" className="checkbox-label">
                <input
                  type="checkbox"
                  id="prefunded-toggle"
                  checked={isPrefunded}
                  onChange={(e) => setIsPrefunded(e.target.checked)}
                />
                <span>Use pre-funded balance</span>
              </label>
              <span className={`token-state ${hasLockedBalance ? 'active' : 'missing'}`}>
                {hasLockedBalance ? 'Ready' : 'Not locked'}
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="upi-pin" className="form-label">
                UPI PIN
              </label>
              <input
                id="upi-pin"
                className="form-input mono tabular"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN"
                maxLength="4"
              />
            </div>

            <button
              className="btn btn-primary btn-full"
              type="submit"
              disabled={unavailable || invalidPayment}
            >
              <SendIcon />
              Queue payment
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title-group">
              <LockIcon />
              <h2 className="card-title">Lock balance</h2>
            </div>
            <span className="card-meta">Online step</span>
          </div>

          <div className="form-stack">
            <div className="form-group">
              <label htmlFor="lock-amount" className="form-label">
                Amount to lock (INR)
              </label>
              <div className="form-inline">
                <input
                  id="lock-amount"
                  className="form-input mono tabular"
                  type="number"
                  min="1"
                  step="50"
                  value={lockAmount}
                  onChange={(e) => setLockAmount(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleLockFunds}
                  disabled={unavailable || senderVpa === 'merchant@shadowpay'}
                >
                  <LockIcon />
                  Lock
                </button>
              </div>
              <p className="form-hint">
                Reserves funds from the account balance for offline payments.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
