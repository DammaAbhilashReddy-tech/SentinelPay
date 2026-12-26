import React, { useCallback, useEffect, useState } from "react";
import { Activity, AlertCircle, Fingerprint, ShieldCheck, Users } from "lucide-react";
import { Layout, PageHeader } from "./components/Layout.jsx";
import { OverviewPage } from "./pages/OverviewPage.jsx";
import { ScreeningPage } from "./pages/ScreeningPage.jsx";
import { TransactionsPage } from "./pages/TransactionsPage.jsx";
import { EvidencePage } from "./pages/EvidencePage.jsx";
import { api } from "./services/api-client.js";

export function App() {
  const [active, setActive] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState("");

  const refreshOverview = useCallback(async () => {
    try {
      setOverview(await api.overview());
      setLoadError("");
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);

  useEffect(() => { refreshOverview(); }, [refreshOverview]);

  async function runScreening(payload) {
    const result = await api.screen(payload);
    await refreshOverview();
    return result;
  }

  async function createEvidence(transactionId, image) {
    const result = await api.saveEvidence(transactionId, image);
    setToast(image
      ? `Payment photo ${result.evidence.id} saved on this host.`
      : `Evidence reference ${result.evidence.id} saved to the demo vault.`);
    window.setTimeout(() => setToast(""), 4000);
    return result;
  }

  function renderPage() {
    if (active === "overview") return <OverviewPage data={overview} onNavigate={setActive} />;
    if (active === "screening") return <ScreeningPage onScreen={runScreening} onSaveEvidence={createEvidence} onNavigate={setActive} />;
    if (active === "transactions") return <TransactionsPage />;
    if (active === "evidence") return <EvidencePage />;
    if (active === "monitoring") return <PlaceholderPage icon={Activity} eyebrow="Intelligence" title="Signal monitoring" description="Track the health of every detection channel across the protected workspace." rows={["Facial expression analysis", "Voice characteristics", "Behavioral interaction patterns"]} />;
    return <PlaceholderPage icon={Users} eyebrow="Workspace administration" title="Security team" description="Manage the response team responsible for reviewing quiet escalation signals." rows={["Security operations", "Fraud investigations", "Payment risk administrators"]} />;
  }

  return (
    <Layout active={active} onNavigate={setActive}>
      {loadError && <div className="global-error" role="alert"><AlertCircle size={15} /> Could not load workspace data: {loadError}<button onClick={refreshOverview}>Retry</button></div>}
      {renderPage()}
      {toast && <div className="toast"><ShieldCheck size={16} />{toast}<button aria-label="Dismiss notification" onClick={() => setToast("")}>×</button></div>}
    </Layout>
  );
}

function PlaceholderPage({ icon: Icon, eyebrow, title, description, rows }) {
  return <><PageHeader eyebrow={eyebrow} title={title} description={description} icon={Icon} /><section className="surface placeholder-panel"><div className="placeholder-heading"><span className="placeholder-shield"><Icon size={20} /></span><div><strong>Workspace services are operational</strong><span>This section is part of the SentinelPay console demo.</span></div></div><div className="placeholder-list">{rows.map((row, index) => <div key={row}><span className="placeholder-index">0{index + 1}</span><strong>{row}</strong><span className="operational"><i /> Operational</span></div>)}</div><p className="demo-disclaimer"><Fingerprint size={13} /> Live integrations are not connected in this local demo.</p></section></>;
}
