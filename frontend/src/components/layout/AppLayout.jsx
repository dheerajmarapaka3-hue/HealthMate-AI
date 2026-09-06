import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  Bot,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";

const navigation = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "AI Assistant", icon: Bot },
  { to: "/medical-reports", label: "Medical Reports", icon: FileText },
  { to: "/health-tracking", label: "Health Tracking", icon: Activity },
  { to: "/profile", label: "Profile", icon: UserRound },
];

function Brand({ collapsed = false }) {
  return (
    <div className={`hm-brand ${collapsed ? "is-collapsed" : ""}`}>
      <div className="hm-brand-mark">
        <span>+</span>
      </div>
      <div className="hm-brand-copy">
        <strong>HealthMate</strong>
        <span>AI HEALTH COMPANION</span>
      </div>
    </div>
  );
}

function Navigation({ collapsed, onNavigate }) {
  return (
    <nav className="hm-nav" aria-label="Main navigation">
      <div className="hm-nav-label">WORKSPACE</div>
      {navigation.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `hm-nav-item ${isActive ? "active" : ""}`
          }
          title={collapsed ? label : undefined}
        >
          <span className="hm-nav-icon">
            <Icon size={19} strokeWidth={2} />
          </span>
          <span className="hm-nav-text">{label}</span>
          <span className="hm-nav-glow" />
        </NavLink>
      ))}
    </nav>
  );
}

function Sidebar({ collapsed, setCollapsed }) {
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    window.location.href = "/";
  };

  return (
    <aside className={`hm-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="hm-sidebar-header">
        <Brand collapsed={collapsed} />
        <button
          type="button"
          className="hm-collapse"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          title={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>

      <Navigation collapsed={collapsed} />

      <div className="hm-sidebar-footer">
        <div className="hm-status">
          <span className="hm-status-dot" />
          <div>
            <strong>AI Assistant</strong>
            <span>Online & ready</span>
          </div>
        </div>

        <button
          type="button"
          className="hm-logout"
          onClick={handleLogout}
          title={collapsed ? "Log out" : undefined}
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}

function MobileHeader({ onOpen }) {
  return (
    <header className="hm-mobile-header">
      <button
        type="button"
        className="hm-mobile-menu"
        onClick={onOpen}
        aria-label="Open navigation"
      >
        <Menu size={21} />
      </button>
      <Brand />
      <div className="hm-mobile-indicator" />
    </header>
  );
}

function MobileDrawer({ open, onClose }) {
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    window.location.href = "/";
  };

  return (
    <>
      <div
        className={`hm-drawer-backdrop ${open ? "open" : ""}`}
        onClick={onClose}
      />
      <aside className={`hm-mobile-drawer ${open ? "open" : ""}`}>
        <div className="hm-drawer-header">
          <Brand />
          <button
            type="button"
            className="hm-drawer-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <Navigation onNavigate={onClose} />

        <button type="button" className="hm-mobile-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Log out
        </button>
      </aside>
    </>
  );
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className={`hm-shell ${collapsed ? "sidebar-small" : ""}`}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <MobileHeader onOpen={() => setMobileOpen(true)} />
      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="hm-main">
        <div className="hm-page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
