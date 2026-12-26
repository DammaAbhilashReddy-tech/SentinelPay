import React from "react";
import { ArrowDownRight, ArrowUpRight, FileSearch, Search } from "lucide-react";

export function MetricCard({ label, value, change, detail, icon: Icon, tone = "blue" }) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={16} /></span></div>
      <div className="metric-bottom"><strong>{value}</strong>{change && <span className={`metric-change ${change.startsWith("-") ? "negative" : ""}`}><ArrowUpRight size={12} />{change}</span>}</div>
      <div className="metric-detail">{detail}</div>
    </article>
  );
}

export function RiskBadge({ score }) {
  const tone = score >= 70 ? "critical" : score >= 40 ? "watch" : "clear";
  const label = score >= 70 ? "Elevated" : score >= 40 ? "Review" : "Low";
  return <span className={`risk-badge ${tone}`}><i />{label}<strong>{score}</strong></span>;
}

export function StatusBadge({ children, tone = "neutral" }) {
  return <span className={`status-badge ${tone}`}><i />{children}</span>;
}

export function EmptyState({ title, detail, search = false }) {
  return <div className="empty-state"><span className="empty-icon">{search ? <Search size={19} /> : <FileSearch size={19} />}</span><strong>{title}</strong><p>{detail}</p></div>;
}

export function Trend({ positive = true, children }) {
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return <span className={`trend ${positive ? "positive" : "negative"}`}><Icon size={13} />{children}</span>;
}
