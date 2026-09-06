import { BrowserRouter, Routes, Route, Navigate, NavLink } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  MessageCircle,
  FileText,
  Activity,
  UserRound,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import ProfileSetup from "./pages/ProfileSetup";
import Dashboard from "./pages/Dashboard";
import MedicalReports from "./pages/MedicalReports";
import HealthTracking from "./pages/HealthTracking";

import "./App.css";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppLayout({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    window.location.href = "/";
  };

  return (
    <div className={`healthmate-app ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="healthmate-sidebar">
        <div className="healthmate-sidebar-top">
          <div className="healthmate-logo">
            <div className="healthmate-logo-icon">♥</div>
            <span>HealthMate AI</span>
          </div>

          <button
            className="healthmate-sidebar-toggle"
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
        </div>

        <nav className="healthmate-sidebar-nav">
          <NavLink to="/dashboard" title="Dashboard">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/chat" title="AI Assistant">
            <MessageCircle size={19} />
            <span>AI Assistant</span>
          </NavLink>

          <NavLink to="/medical-reports" title="Medical Reports">
            <FileText size={19} />
            <span>Medical Reports</span>
          </NavLink>

          <NavLink to="/health-tracking" title="Health Tracking">
            <Activity size={19} />
            <span>Health Tracking</span>
          </NavLink>

          <NavLink to="/profile" title="Profile">
            <UserRound size={19} />
            <span>Profile</span>
          </NavLink>
        </nav>

        <div className="healthmate-sidebar-bottom">
          <NavLink to="/profile" title="Settings">
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            title="Log Out"
          >
            <LogOut size={19} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <main className="healthmate-main">
        {children}
      </main>
    </div>
  );
}

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/profile-setup"
          element={
            <ProtectedRoute>
              <ProfileSetup />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedLayout>
              <Chat />
            </ProtectedLayout>
          }
        />

        <Route
          path="/medical-reports"
          element={
            <ProtectedLayout>
              <MedicalReports />
            </ProtectedLayout>
          }
        />

        <Route
          path="/health-tracking"
          element={
            <ProtectedLayout>
              <HealthTracking />
            </ProtectedLayout>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedLayout>
              <Profile />
            </ProtectedLayout>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
