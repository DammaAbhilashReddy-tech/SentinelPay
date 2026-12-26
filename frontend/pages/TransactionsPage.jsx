import React, { useEffect, useState } from "react";
import { Download, Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "../services/api-client.js";
import { PageHeader } from "../components/Layout.jsx";
import { EmptyState } from "../components/Shared.jsx";
import { TransactionTable } from "./OverviewPage.jsx";

export function TransactionsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    api.transactions({ q: query, status }).then((result) => {
      if (!cancelled) { setTransactions(result.transactions); setError(""); }
    }).catch((requestError) => { if (!cancelled) setError(requestError.message); });
    return () => { cancelled = true; };
  }, [query, status]);
  return <>
    <PageHeader eyebrow="Payment intelligence" title="Transaction activity" description="Search and review high-value authorizations across your protected workspace." action={<button className="button button-secondary" onClick={() => window.print()}><Download size={15} /> Export report</button>} />
    <div className="transaction-summary"><div><strong>248</strong><span>SCREENED TODAY</span></div><div><strong>12</strong><span>QUIET REVIEW FLAGS</span></div><div><strong>₹18.6 Cr</strong><span>PROTECTED VOLUME</span></div><div><strong>1.4 sec</strong><span>AVG. ASSESSMENT</span></div></div>
    <section className="surface transactions-panel">
      <div className="filter-toolbar"><div className="search-field"><Search size={16} /><input aria-label="Search transactions" placeholder="Search by recipient or reference…" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery("")}><X size={14} /></button>}<kbd>⌘ K</kbd></div><div className="filter-actions"><span><SlidersHorizontal size={14} /> Filter</span><div className="filter-tabs">{["All", "Review", "Low"].map((item) => <button className={status === item ? "selected" : ""} key={item} onClick={() => setStatus(item)}>{item}</button>)}</div></div></div>
      {error ? <div role="alert" className="inline-error">{error}</div> : transactions.length ? <TransactionTable transactions={transactions} /> : <EmptyState search title="No transactions found" detail="Try another reference, recipient, or risk filter." />}
      <div className="table-pagination"><span>Showing <strong>{transactions.length}</strong> transaction{transactions.length === 1 ? "" : "s"} <i>·</i> Demo data</span><div><button disabled>Previous</button><button className="page-current">1</button><button disabled>Next</button></div></div>
    </section>
    <p className="demo-disclaimer">Transaction references and amounts are fictional sample data. No payment instructions are connected.</p>
  </>;
}
