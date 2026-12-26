import React from "react";
import {
  ArrowRight, ArrowUpRight, Clock3, Fingerprint, Landmark, ScanFace,
  ShieldAlert, ShieldCheck, Sparkles, Volume2, WalletCards
} from "lucide-react";
import { formatCurrency } from "../services/api-client.js";
import { MetricCard, RiskBadge, StatusBadge, Trend } from "../components/Shared.jsx";
import { Sparkline } from "../components/Sparkline.jsx";

export function OverviewPage({ data, onNavigate }) {
  const metrics = data?.metrics;
  const transactions = data?.transactions || [];
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "Asia/Kolkata"
  }).format(new Date()).toUpperCase();
  return (
    <>
      <div className="welcome-row">
        <div><div className="welcome-date">{today} <span /> LIVE MONITORING</div><h1>Good evening, Arjun <span className="wave">✳</span></h1><p>Your high-value payment network is being monitored. Here’s the latest.</p></div>
        <button className="button button-primary" onClick={() => onNavigate("screening")}><Fingerprint size={16} /> New screening <span className="button-shortcut">⌘ K</span></button>
      </div>
      <section className="trust-strip"><span className="trust-icon"><ShieldCheck size={17} /></span><div><strong>Quiet protection is active</strong><span>SentinelPay checks for possible coercion without interrupting a payment or alerting the authorizer.</span></div><span className="trust-meta"><i /> PROTECTED</span></section>
      <section className="metric-grid">
        <MetricCard label="Transactions screened" value={metrics?.screeningsToday ?? "—"} change="+12.8%" detail={<><Trend>vs. previous 30 days</Trend></>} icon={ScanFace} tone="blue" />
        <MetricCard label="Elevated risk signals" value={metrics?.elevatedRisk ?? "—"} change="−3.2%" detail={<span className="detail-neutral">quietly escalated for review</span>} icon={ShieldAlert} tone="amber" />
        <MetricCard label="Evidence references" value={metrics?.evidenceStored ?? "—"} change="+8.4%" detail={<span className="detail-neutral">tamper-evident records</span>} icon={Landmark} tone="violet" />
        <MetricCard label="Average screening" value={metrics?.avgScreeningTime ?? "—"} detail={<span className="detail-neutral">target under 2 seconds</span>} icon={Clock3} tone="green" />
      </section>
      <section className="overview-grid">
        <article className="surface chart-card">
          <div className="section-heading"><div><div className="section-kicker">NETWORK ACTIVITY</div><h2>Screening volume</h2><p>Transaction assessments across your workspace</p></div><button className="select-button">Last 7 days <span>⌄</span></button></div>
          <div className="chart-stat"><strong>1,284</strong><span>screenings</span><Trend>18.6%</Trend><span className="comparison-label">vs previous week</span></div>
          <Sparkline values={metrics?.riskTrend || [32, 44, 36, 58, 48, 70, 61, 52, 78, 64, 48, 56]} />
          <div className="chart-axis"><span>12:00 AM</span><span>6:00 AM</span><span>12:00 PM</span><span>6:00 PM</span><span>NOW</span></div>
          <div className="chart-footer"><span><i className="legend-dot blue-dot" /> Screened authorizations</span><span><i className="legend-dot amber-dot" /> Quiet review flags <strong>12</strong></span><button onClick={() => onNavigate("transactions")}>View analytics <ArrowRight size={13} /></button></div>
        </article>
        <article className="surface signal-card">
          <div className="section-heading"><div><div className="section-kicker">DETECTION CHANNELS</div><h2>Signal health</h2><p>Multimodal screening services</p></div><span className="health-indicator"><i /> Operational</span></div>
          <div className="signal-health-list">
            <Signal icon={ScanFace} title="Facial expression" detail="Liveness & stress cues" quality="98.4%" color="blue" />
            <Signal icon={Volume2} title="Voice characteristics" detail="Prosody & vocal strain" quality="96.1%" color="violet" />
            <Signal icon={ActivityIcon} title="Behavioral patterns" detail="Interaction & hesitation" quality="99.2%" color="green" />
          </div>
          <div className="signal-card-foot"><span>LAST MODEL SYNC</span><strong>2 minutes ago</strong><span className="model-version">Model v2.4.1</span></div>
        </article>
      </section>
      <section className="surface activity-card">
        <div className="section-heading activity-heading"><div><div className="section-kicker">REAL-TIME MONITORING</div><h2>Recent authorizations <span className="live-label"><i /> LIVE FEED</span></h2></div><button className="text-action" onClick={() => onNavigate("transactions")}>View all transactions <ArrowUpRight size={14} /></button></div>
        <TransactionTable transactions={transactions.slice(0, 5)} />
      </section>
      <section className="bottom-grid">
        <article className="surface insight-card"><span className="insight-icon"><Sparkles size={16} /></span><div><div className="section-kicker">SENTINEL INSIGHT</div><strong>Review flags are down 3.2% this month</strong><p>Recent model calibration reduced false positives while maintaining detection sensitivity.</p></div><button aria-label="View signal monitoring" onClick={() => onNavigate("monitoring")}><ArrowRight size={15} /></button></article>
        <article className="surface coverage-card"><div><div className="section-kicker">PROTECTION COVERAGE</div><strong>All systems are protected</strong><span>Threshold active at ₹1,00,000+</span></div><div className="coverage-ring"><span>100<small>%</small></span></div></article>
      </section>
      <p className="demo-disclaimer"><ShieldCheck size={13} /> Demonstration environment · Indicators, metrics, and network activity shown are simulated.</p>
    </>
  );
}

function Signal({ icon: Icon, title, detail, quality, color }) {
  return <div className="signal-health-row"><span className={`signal-icon ${color}`}><Icon size={16} /></span><span className="signal-description"><strong>{title}</strong><small>{detail}</small></span><span className="health-bars" aria-label={`${quality} healthy`}><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></span><strong className="health-number">{quality}</strong></div>;
}

function ActivityIcon(props) {
  return <WalletCards {...props} />;
}

export function TransactionTable({ transactions, compact = false }) {
  return (
    <div className={`table-scroll ${compact ? "compact" : ""}`}>
      <table className="data-table">
        <thead><tr><th>TRANSACTION</th><th>RECIPIENT</th><th>AMOUNT</th><th>RISK SCORE</th><th>STATUS</th><th>TIME</th></tr></thead>
        <tbody>{transactions.map((transaction) => (
          <tr key={transaction.id}>
            <td><div className="transaction-id"><span className="tx-icon">{transaction.initials}</span><strong>{transaction.id}</strong></div></td>
            <td><span className="recipient-name">{transaction.recipient}</span></td>
            <td className="amount-cell">{formatCurrency(transaction.amount)}</td>
            <td><RiskBadge score={transaction.risk} /></td>
            <td><StatusBadge tone="settled">{transaction.status}</StatusBadge></td>
            <td className="time-cell">{transaction.time}</td>
          </tr>
        ))}</tbody>
      </table>
      {!transactions.length && <div className="table-empty">No authorizations to show.</div>}
    </div>
  );
}
