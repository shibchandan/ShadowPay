import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Overview from './components/Overview.jsx';
import MeshSimulator from './components/MeshSimulator.jsx';
import WalletPay from './components/WalletPay.jsx';
import AuditLedger from './components/AuditLedger.jsx';
import DevConsole from './components/DevConsole.jsx';

export function formatINR(value) {
  const num = Number.parseFloat(value);
  if (!Number.isFinite(num)) return '₹0.00';
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [meshDevices, setMeshDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(null);
  const [outcomeLogs, setOutcomeLogs] = useState([]);

  // Interactive UI state
  const [selectedNode, setSelectedNode] = useState(null);
  const [terminalFilter, setTerminalFilter] = useState('ALL');
  const [expandedTxId, setExpandedTxId] = useState(null);

  // Pre-funding and offline wallet token state
  const [walletTokens, setWalletTokens] = useState({});
  const [lockAmount, setLockAmount] = useState('300');
  const [isPrefunded, setIsPrefunded] = useState(false);
  const [flyingPackets, setFlyingPackets] = useState([]);

  // Payment form state
  const [senderVpa, setSenderVpa] = useState('alice@shadowpay');
  const [receiverVpa, setReceiverVpa] = useState('merchant@shadowpay');
  const [amount, setAmount] = useState('250.00');
  const [pin, setPin] = useState('1234');

  const fetchData = async () => {
    try {
      const [accRes, txRes, meshRes] = await Promise.all([
        fetch('/api/accounts'),
        fetch('/api/transactions'),
        fetch('/api/mesh/state'),
      ]);

      if (!accRes.ok || !txRes.ok || !meshRes.ok) {
        throw new Error('Backend returned an error');
      }

      const [accData, txData, meshData] = await Promise.all([
        accRes.json(),
        txRes.json(),
        meshRes.json(),
      ]);

      setAccounts(accData);
      setTransactions(txData);
      setMeshDevices(meshData);
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2500);
    return () => clearInterval(interval);
  }, []);

  const addLog = (msg, explicitType) => {
    let type = explicitType || 'system';
    if (!explicitType) {
      if (msg.toLowerCase().includes('failed') || msg.toLowerCase().includes('rejected')) {
        type = 'error';
      } else if (msg.toLowerCase().includes('duplicate') || msg.toLowerCase().includes('warning')) {
        type = 'warning';
      } else if (msg.toLowerCase().includes('settled') || msg.toLowerCase().includes('succeeded')) {
        type = 'settled';
      } else if (msg.toLowerCase().includes('gossip') || msg.toLowerCase().includes('transfer')) {
        type = 'routing';
      }
    }

    const logEntry = {
      id: Date.now() + Math.random().toString(36).slice(2, 7),
      time: new Date().toLocaleTimeString('en-GB', { hour12: false }),
      type,
      text: msg,
    };
    setOutcomeLogs((prev) => [logEntry, ...prev].slice(0, 50));
  };

  const handleToggleInternet = async (deviceId) => {
    setLoading(true);
    try {
      const res = await fetch('/api/mesh/toggle-internet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId }),
      });
      const data = await res.json();
      if (data.success) {
        addLog(
          `Node ${deviceId.replace('phone-', '')} connectivity set to ${data.hasInternet ? 'online (bridge)' : 'offline'}`,
          'routing'
        );
        fetchData();
      } else {
        addLog(`Internet toggle failed: ${data.error}`, 'error');
      }
    } catch (err) {
      addLog(`Internet toggle failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLockFunds = async () => {
    if (senderVpa === 'merchant@shadowpay') {
      addLog('Merchant account cannot lock pre-funded offline balances', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/wallet/lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderVpa, amount: lockAmount }),
      });
      const data = await res.json();
      if (data.success) {
        setWalletTokens((prev) => ({ ...prev, [senderVpa]: data.token }));
        addLog(
          `Prefunded balance locked: ${formatINR(lockAmount)} reserved for ${senderVpa}`,
          'settled'
        );
        fetchData();
      } else {
        addLog(`Wallet pre-funding failed: ${data.error}`, 'error');
      }
    } catch (err) {
      addLog(`Wallet pre-funding failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInject = async (e) => {
    e.preventDefault();

    const numericAmount = Number.parseFloat(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      addLog('Payment rejected: amount must be greater than zero', 'error');
      return;
    }

    if (senderVpa === receiverVpa) {
      addLog('Payment rejected: sender and receiver must be different accounts', 'error');
      return;
    }

    if (isPrefunded && !walletTokens[senderVpa]) {
      addLog(
        `Payment rejected: ${senderVpa.split('@')[0]} has no locked balance; lock funds first`,
        'error'
      );
      return;
    }

    setLoading(true);
    try {
      const payload = {
        senderVpa,
        receiverVpa,
        amount,
        pin,
        isPrefunded,
        offlineWalletToken: isPrefunded ? walletTokens[senderVpa] : null,
      };

      const res = await fetch('/api/demo/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        const type = isPrefunded ? 'pre-funded wallet' : 'direct debit';
        addLog(
          `Payment (${formatINR(amount)}, ${type}) queued on phone-alice`,
          'routing'
        );
        fetchData();
      } else {
        addLog(`Transaction injection failed: ${data.error}`, 'error');
      }
    } catch (err) {
      addLog(`Transaction injection failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGossip = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mesh/gossip', { method: 'POST' });
      const data = await res.json();

      if (data.hops && data.hops.length > 0) {
        const newFlights = data.hops.map((h, i) => ({
          id: `${Date.now()}-${i}`,
          from: h.from,
          to: h.to,
        }));
        setFlyingPackets(newFlights);
        setTimeout(() => {
          setFlyingPackets([]);
          fetchData();
        }, 1200);
      } else {
        fetchData();
      }

      addLog(
        `Gossip round complete: ${data.transfers} packet hop${data.transfers === 1 ? '' : 's'} transferred`,
        'routing'
      );
    } catch (err) {
      addLog(`Gossip round failed: ${err.message}`, 'error');
      fetchData();
    } finally {
      setLoading(false);
    }
  };

  const handleFlush = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mesh/flush', { method: 'POST' });
      const data = await res.json();

      if (data.uploadsCount === 0) {
        addLog('Gateway flush: no online bridge nodes hold queued packets', 'warning');
      } else {
        addLog(
          `Bridge uploaded ${data.uploadsCount} packet${data.uploadsCount === 1 ? '' : 's'} to gateway`,
          'routing'
        );
        data.outcomes.forEach((out) => {
          if (out.outcome === 'SETTLED') {
            addLog(`Settled ${out.packetHash.slice(0, 8)}`, 'settled');
            if (out.isPrefunded && out.senderVpa) {
              setWalletTokens((prev) => ({ ...prev, [out.senderVpa]: null }));
            }
          } else if (out.outcome === 'REJECTED') {
            addLog(
              `Rejected ${out.packetHash.slice(0, 8)}: ${out.reason || 'insufficient_balance'}`,
              'error'
            );
          } else if (out.outcome === 'DUPLICATE_DROPPED') {
            addLog(
              `Duplicate dropped for ${out.packetHash.slice(0, 8)}`,
              'warning'
            );
          } else if (out.outcome === 'INVALID') {
            addLog(
              `Rejected ${out.packetHash.slice(0, 8)}: ${out.reason}`,
              'error'
            );
          }
        });
      }
      fetchData();
    } catch (err) {
      addLog(`Upload flush failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await fetch('/api/mesh/reset', { method: 'POST' });
      setOutcomeLogs([]);
      setWalletTokens({});
      setSelectedNode(null);
      addLog(
        'Simulation reset: transactions and wallet locks cleared',
        'system'
      );
      fetchData();
    } catch (err) {
      addLog(`Reset failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalPacketsInMesh = meshDevices.reduce((sum, d) => sum + (d.packetCount || 0), 0);

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalPacketsInMesh={totalPacketsInMesh}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        apiOnline={apiOnline}
      />

      <main className="content-area">
        <div className="content-inner">
          {activeTab === 'overview' && (
            <Overview
              accounts={accounts}
              transactions={transactions}
              meshDevices={meshDevices}
              walletTokens={walletTokens}
            />
          )}

          {activeTab === 'mesh' && (
            <MeshSimulator
              meshDevices={meshDevices}
              loading={loading}
              apiOnline={apiOnline}
              handleGossip={handleGossip}
              handleFlush={handleFlush}
              handleReset={handleReset}
              handleToggleInternet={handleToggleInternet}
              selectedNode={selectedNode}
              setSelectedNode={setSelectedNode}
              flyingPackets={flyingPackets}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletPay
              accounts={accounts}
              loading={loading}
              apiOnline={apiOnline}
              walletTokens={walletTokens}
              lockAmount={lockAmount}
              setLockAmount={setLockAmount}
              handleLockFunds={handleLockFunds}
              senderVpa={senderVpa}
              setSenderVpa={setSenderVpa}
              receiverVpa={receiverVpa}
              setReceiverVpa={setReceiverVpa}
              amount={amount}
              setAmount={setAmount}
              isPrefunded={isPrefunded}
              setIsPrefunded={setIsPrefunded}
              pin={pin}
              setPin={setPin}
              handleInject={handleInject}
            />
          )}

          {activeTab === 'ledger' && (
            <AuditLedger
              transactions={transactions}
              expandedTxId={expandedTxId}
              setExpandedTxId={setExpandedTxId}
            />
          )}

          {activeTab === 'console' && (
            <DevConsole
              outcomeLogs={outcomeLogs}
              terminalFilter={terminalFilter}
              setTerminalFilter={setTerminalFilter}
              setOutcomeLogs={setOutcomeLogs}
            />
          )}
        </div>
      </main>
    </div>
  );
}
