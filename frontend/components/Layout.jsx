import React, { useEffect, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, Check, ChevronDown, CircleHelp, Clock3,
  Command, Fingerprint, LayoutDashboard, LockKeyhole, Mail, Search,
  Settings2, Shield, ShieldAlert, ShieldCheck, Users, WalletCards, X
} from "lucide-react";

const primaryNav = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "screening", label: "Live screening", icon: Fingerprint, badge: "LIVE" },
  { id: "transactions", label: "Transactions", icon: WalletCards },
  { id: "evidence", label: "Evidence vault", icon: LockKeyhole, badge: "3" }
];

const operationsNav = [
  { id: "monitoring", label: "Signal monitoring", icon: Activity },
  { id: "team", label: "Security team", icon: Users }
];

export function Layout({ active, onNavigate, children }) {
  const [openPanel, setOpenPanel] = useState(null);
  const [notifications, setNotifications] = useState([
    { id: "review", title: "Elevated review ready", detail: "TXN-2026-10476 · Asterion Labs", time: "12 min ago", unread: true },
    { id: "evidence", title: "Evidence reference created", detail: "CID-DEMO-7F3A91C2 · Sepolia simulated", time: "1 hr ago", unread: true },
    { id: "workspace", title: "Workspace protection active", detail: "High-value screening is operational.", time: "Today", unread: true }
  ]);
  const unreadCount = notifications.filter((notification) => notification.unread).length;

  useEffect(() => {
    if (!openPanel) return undefined;
    function dismissPanel(event) {
      if (event.type === "keydown" && event.key === "Escape") {
        setOpenPanel(null);
        return;
      }
      if (event.type === "pointerdown" && !event.target.closest("[data-panel-trigger]") && !event.target.closest("[data-popover]")) {
        setOpenPanel(null);
      }
    }
    document.addEventListener("pointerdown", dismissPanel);
    document.addEventListener("keydown", dismissPanel);
    return () => {
      document.removeEventListener("pointerdown", dismissPanel);
      document.removeEventListener("keydown", dismissPanel);
    };
  }, [openPanel]);

  function togglePanel(panel) {
    setOpenPanel((current) => current === panel ? null : panel);
  }

  function navigateFromPanel(page) {
    setOpenPanel(null);
    onNavigate(page);
  }

  function renderPanel(panel) {
    if (openPanel !== panel) return null;
    const panelType = panel === "header-workspace" ? "workspace" : panel;
    const closeButton = <button className="popover-close" type="button" aria-label="Close panel" onClick={() => setOpenPanel(null)}><X size={15} /></button>;

    if (panelType === "help") return <section className="popover-panel sidebar-popover" data-popover role="dialog" aria-label="Help center">
      <div className="popover-heading"><span className="popover-icon blue"><CircleHelp size={17} /></span><div><strong>Help center</strong><small>SentinelPay demo support</small></div>{closeButton}</div>
      <p className="popover-copy">Quick guidance for using this local payment-security console.</p>
      <button className="popover-link" type="button" onClick={() => navigateFromPanel("screening")}><span><strong>Run a screening</strong><small>Review the high-value authorization workflow.</small></span><ArrowUpRight size={14} /></button>
      <button className="popover-link" type="button" onClick={() => navigateFromPanel("evidence")}><span><strong>Open the evidence vault</strong><small>View illustrative references from demo screenings.</small></span><ArrowUpRight size={14} /></button>
      <div className="popover-foot"><Mail size={14} /><span>Support: help@sentinelpay.example</span></div>
    </section>;

    if (panelType === "workspace") return <section className="popover-panel sidebar-popover workspace-popover" data-popover role="dialog" aria-label="Enterprise workspace">
      <div className="popover-heading"><span className="popover-icon gold">N</span><div><strong>Enterprise workspace</strong><small>Current workspace</small></div>{closeButton}</div>
      <div className="workspace-detail"><strong>Northstar Private</strong><span>Enterprise plan · Workspace ID NSP-ENT-042</span></div>
      <div className="popover-data-row"><span>Environment</span><strong><i className="popover-status" /> Sepolia demo</strong></div>
      <div className="popover-data-row"><span>Screening threshold</span><strong>₹1,00,000</strong></div>
      <div className="popover-foot"><ShieldCheck size={14} /><span>Workspace services operational</span></div>
    </section>;

    if (panelType === "admin") return <section className="popover-panel sidebar-popover" data-popover role="dialog" aria-label="Security administrator">
      <div className="popover-heading"><span className="popover-icon violet">AS</span><div><strong>Security administrator</strong><small>Workspace role</small></div>{closeButton}</div>
      <div className="profile-detail"><strong>Arjun Sharma</strong><span>arjun.sharma@northstar.example</span></div>
      <div className="popover-data-row"><span>Access scope</span><strong>Northstar Private</strong></div>
      <div className="popover-data-row"><span>Permissions</span><strong>Review · Evidence · Team</strong></div>
      <div className="popover-foot"><ShieldCheck size={14} /><span>Demo profile · No live account connected</span></div>
    </section>;

    if (panelType === "account") return <section className="popover-panel top-popover account-popover" data-popover role="dialog" aria-label="Account details">
      <div className="popover-heading"><span className="popover-icon violet">AS</span><div><strong>Arjun Sharma</strong><small>Security administrator</small></div>{closeButton}</div>
      <div className="profile-detail"><span>arjun.sharma@northstar.example</span></div>
      <div className="popover-data-row"><span>Workspace</span><strong>Northstar Private</strong></div>
      <div className="popover-data-row"><span>Time zone</span><strong>Asia/Kolkata (IST)</strong></div>
      <div className="popover-foot"><LockKeyhole size={14} /><span>Account details are illustrative demo data.</span></div>
    </section>;

    return <section className="popover-panel top-popover notifications-popover" data-popover role="dialog" aria-label="Notifications">
      <div className="popover-heading"><span className="popover-icon blue"><Bell size={16} /></span><div><strong>Notifications</strong><small>{unreadCount ? `${unreadCount} unread · Demo activity` : "All caught up · Demo activity"}</small></div>{closeButton}</div>
      <div className="notification-list">{notifications.map((notification) => <button className={`notification-item ${notification.unread ? "unread" : ""}`} key={notification.id} type="button" onClick={() => setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, unread: false } : item))}>
        <span className="notification-indicator">{notification.unread ? <i /> : <Check size={12} />}</span>
        <span><strong>{notification.title}</strong><small>{notification.detail}</small><small className="notification-time"><Clock3 size={11} /> {notification.time}</small></span>
      </button>)}</div>
      {unreadCount > 0 && <button className="mark-read-button" type="button" onClick={() => setNotifications((items) => items.map((item) => ({ ...item, unread: false })))}>Mark all as read</button>}
      <div className="popover-foot"><Bell size={14} /><span>Sample notifications; no bank alerts are connected.</span></div>
    </section>;
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => onNavigate("overview")}>
          <span className="brand-mark"><Shield size={19} strokeWidth={2.3} /></span>
          <span className="brand-copy">sentinel<span>pay</span><small>PAYMENT SECURITY</small></span>
        </a>
        <div className="panel-anchor" data-panel-trigger>
          <button className="workspace-select" type="button" aria-expanded={openPanel === "workspace"} onClick={() => togglePanel("workspace")}>
            <span className="workspace-avatar">N</span>
            <span><strong>Northstar Private</strong><small>Enterprise workspace</small></span>
            <ChevronDown size={14} />
          </button>
          {renderPanel("workspace")}
        </div>
        <nav aria-label="Main navigation" className="side-nav">
          <p className="nav-label">WORKSPACE</p>
          {primaryNav.map((item) => <NavItem key={item.id} item={item} active={active === item.id} onClick={() => onNavigate(item.id)} />)}
          <p className="nav-label nav-label-spaced">INTELLIGENCE</p>
          {operationsNav.map((item) => <NavItem key={item.id} item={item} active={active === item.id} onClick={() => onNavigate(item.id)} />)}
        </nav>
        <div className="sidebar-bottom">
          <div className="panel-anchor" data-panel-trigger>
            <button className="quiet-nav" type="button" aria-expanded={openPanel === "help"} onClick={() => togglePanel("help")}><CircleHelp size={16} /> Help center <ArrowUpRight size={13} /></button>
            {renderPanel("help")}
          </div>
          <button className="quiet-nav"><Settings2 size={16} /> Settings</button>
          <div className="panel-anchor" data-panel-trigger>
            <button className="user-card" type="button" aria-expanded={openPanel === "admin"} onClick={() => togglePanel("admin")}>
              <span className="user-avatar">AS</span>
              <span className="user-meta"><strong>Arjun Sharma</strong><small>Security administrator</small></span>
              <ChevronDown size={14} />
            </button>
            {renderPanel("admin")}
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumbs">
            <div className="panel-anchor" data-panel-trigger>
              <button className="breadcrumb-workspace" type="button" aria-expanded={openPanel === "header-workspace"} onClick={() => togglePanel("header-workspace")}>Workspace</button>
              {renderPanel("header-workspace")}
            </div>
            <span className="crumb-sep">/</span>
            <strong>{primaryNav.find((item) => item.id === active)?.label || (active === "monitoring" ? "Signal monitoring" : "Security team")}</strong>
          </div>
          <div className="topbar-tools">
            <span className="environment-badge"><i /> Sepolia demo environment</span>
            <button className="icon-button search-shortcut" aria-label="Search"><Search size={17} /><kbd><Command size={10} /> K</kbd></button>
            <div className="panel-anchor" data-panel-trigger>
              <button className="icon-button notification-button" type="button" aria-label="Notifications" aria-expanded={openPanel === "notifications"} onClick={() => togglePanel("notifications")}><Bell size={17} />{unreadCount > 0 && <i />}</button>
              {renderPanel("notifications")}
            </div>
            <div className="top-divider" />
            <div className="panel-anchor" data-panel-trigger>
              <button className="top-user account-trigger" type="button" aria-label="Account details for Arjun Sharma" aria-expanded={openPanel === "account"} onClick={() => togglePanel("account")}>AS</button>
              {renderPanel("account")}
            </div>
          </div>
        </header>
        <main className="main-content">{children}</main>
        <footer className="app-footer">
          <span><ShieldCheck size={13} /> Protected by SentinelPay</span>
          <span className="footer-center">Quiet protection for high-value payments</span>
          <span><span className="live-dot" /> All systems operational</span>
        </footer>
      </div>
    </div>
  );
}

function NavItem({ item, active, onClick }) {
  const Icon = item.icon;
  return (
    <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>
      <Icon size={17} strokeWidth={active ? 2.1 : 1.8} />
      <span>{item.label}</span>
      {item.badge && <span className={`nav-badge ${item.badge === "LIVE" ? "live" : ""}`}>{item.badge}</span>}
    </button>
  );
}

export function PageHeader({ eyebrow, title, description, action, icon: Icon = ShieldAlert }) {
  return (
    <div className="page-heading">
      <div className="heading-copy">
        <div className="eyebrow"><span className="eyebrow-icon"><Icon size={13} /></span>{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}
