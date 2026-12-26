import React, { useEffect, useState } from "react";
import { Camera, Check, Copy, Fingerprint, FileCheck2, LockKeyhole, ShieldCheck, Video } from "lucide-react";
import { api, formatCurrency } from "../services/api-client.js";
import { PageHeader } from "../components/Layout.jsx";
import { EmptyState, RiskBadge } from "../components/Shared.jsx";

export function EvidencePage() {
  const [evidence, setEvidence] = useState([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [openClipId, setOpenClipId] = useState("");
  useEffect(() => {
    api.evidence().then((result) => setEvidence(result.evidence)).catch((requestError) => setError(requestError.message));
  }, []);
  async function copyReference(id) {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(id);
      window.setTimeout(() => setCopied(""), 1800);
    } catch (copyError) {
      setError("Clipboard access was denied by the browser.");
      console.error("Could not copy evidence reference.", copyError);
    }
  }
  return <>
    <PageHeader eyebrow="Tamper-evident records" title="Evidence vault" description="Review host-stored evidence references, payment photos, and previously saved video clips." action={<div className="vault-status"><LockKeyhole size={15} /><span>Host-local storage</span></div>} icon={Fingerprint} />
    <section className="evidence-hero surface"><div className="evidence-hero-icon"><FileCheck2 size={20} /></div><div><div className="section-kicker">EVIDENCE INTEGRITY</div><h2>Every record leaves a verifiable trail</h2><p>Each evidence reference is linked to its screening details and a simulated Sepolia ledger entry.</p></div><div className="evidence-hero-metric"><strong>{evidence.length}</strong><span>DEMO RECORDS</span></div></section>
    <div className="evidence-notice"><span><ShieldCheck size={16} /></span><p><strong>Demo environment:</strong> Captured payment photos and evidence references are saved on this app host. Previously saved video clips remain viewable. References are not real IPFS CIDs and no Ethereum transaction has been submitted.</p></div>
    <section className="surface evidence-panel"><div className="section-heading evidence-heading"><div><div className="section-kicker">RECENTLY PRESERVED</div><h2>Evidence records</h2></div><span className="evidence-network"><i /> SEPOLIA TEST NETWORK · SIMULATED</span></div>
      {error && <div role="alert" className="inline-error">{error}</div>}
      {evidence.length ? <div className="evidence-records">{evidence.map((record) => <article className="evidence-record" key={record.id}><div className="record-type-icon"><Fingerprint size={18} /></div><div className="record-main"><div className="record-id-row"><strong>{record.transactionId}</strong><RiskBadge score={record.risk} /></div><span>{record.recipient} <i>·</i> {formatCurrency(record.amount)}</span><div className="record-reference"><LockKeyhole size={12} /><code>{record.id}</code><button onClick={() => copyReference(record.id)} aria-label={`Copy ${record.id}`}><>{copied === record.id ? <Check size={13} /> : <Copy size={13} />}{copied === record.id ? "Copied" : "Copy"}</></button></div></div><div className="record-time"><span>{record.time}</span><small><i /> {record.network}</small></div>{record.imageUrl && <div className="record-image"><Camera size={14} /><img src={record.imageUrl} alt={`Payment photo for ${record.transactionId}`} /></div>}{record.clipUrl && <button className="record-open" onClick={() => setOpenClipId(openClipId === record.id ? "" : record.id)} aria-expanded={openClipId === record.id} aria-label={`${openClipId === record.id ? "Hide" : "View"} previously saved video clip for ${record.transactionId}`}><Video size={15} />{openClipId === record.id ? "Hide clip" : "View saved clip"}</button>}{record.clipUrl && openClipId === record.id && <div className="record-clip"><video src={record.clipUrl} controls controlsList="nodownload" preload="metadata" aria-label={`Previously saved video clip for ${record.transactionId}`} /></div>}</article>)}</div> : !error && <EmptyState title="No evidence references yet" detail="Captured payment photos and higher-risk screening records will appear here." />}
      <div className="evidence-foot"><span><Check size={13} /> Evidence references are immutable in production</span><span>Showing {evidence.length} records</span></div>
    </section>
    <div className="integrity-cards"><article className="surface"><span className="integrity-icon blue"><LockKeyhole size={16} /></span><strong>Host-local files</strong><p>Captured photos and previously saved clips are kept in the app's non-public data folder; demo files are not encrypted at rest.</p></article><article className="surface"><span className="integrity-icon green"><Fingerprint size={16} /></span><strong>Content addressed</strong><p>Production IPFS references can identify the exact preserved evidence payload.</p></article><article className="surface"><span className="integrity-icon violet"><Check size={16} /></span><strong>Ledger verified</strong><p>On-chain metadata provides a tamper-evident audit trail in production.</p></article></div>
  </>;
}
