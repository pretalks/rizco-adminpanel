import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { Products } from "./components/Products";
import { Gallery } from "./components/Gallery";
import { Slides } from "./components/Slides";
import { Reviews } from "./components/Reviews";
import { Settings } from "./components/Settings";
import { 
  Shield, 
  Lock, 
  Mail, 
  Loader2, 
  ArrowRight,
  Menu,
  Sun
} from "lucide-react";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error";
}

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentTab, setCurrentTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Auth States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    // Check if session is authenticated
    const session = localStorage.getItem("rizco_admin_authenticated");
    if (session === "true") {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const addToast = (message: string, type: "success" | "error") => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove after 3.5s
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);

    setTimeout(() => {
      if (email.trim() === "admin@gmail.com" && password === "admin@123") {
        localStorage.setItem("rizco_admin_authenticated", "true");
        setIsAuthenticated(true);
        addToast("Logged in successfully!", "success");
      } else {
        addToast("Invalid email or password credentials!", "error");
      }
      setLoginLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    localStorage.removeItem("rizco_admin_authenticated");
    setIsAuthenticated(false);
    addToast("Logged out successfully", "success");
  };

  if (isAuthenticated === null) {
    return (
      <div className="spinner-container" style={{ minHeight: "100vh" }}>
        <Loader2 className="spinner" />
      </div>
    );
  }

  // Render Login view if unauthenticated
  if (!isAuthenticated) {
    return (
      <div className="auth-container">
        <div className="auth-blur-1"></div>
        <div className="auth-blur-2"></div>

        <div className="auth-card">
          <div className="auth-logo">
            <div className="auth-logo-icon">
              <Shield size={28} />
            </div>
          </div>

          <div className="auth-header">
            <h1 className="auth-title">RIZCO Admin Portal</h1>
            <p className="auth-subtitle">Sign in to manage your solar business settings</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-container">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-container">
                <Lock size={16} className="input-icon" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="form-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-primary"
              style={{ marginTop: "2rem" }}
            >
              {loginLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Global Toasts rendering */}
        <div className="toast-panel">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.type === "success" ? "toast-success" : "toast-error"}`}>
              {t.message}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Render Dashboard Tabs View switcher
  const renderTabContent = () => {
    switch (currentTab) {
      case "dashboard":
        return <Dashboard setCurrentTab={setCurrentTab} addToast={addToast} />;
      case "products":
        return <Products addToast={addToast} />;
      case "gallery":
        return <Gallery addToast={addToast} />;
      case "slides":
        return <Slides addToast={addToast} />;
      case "reviews":
        return <Reviews addToast={addToast} />;
      case "settings":
        return <Settings addToast={addToast} />;
      default:
        return <Dashboard setCurrentTab={setCurrentTab} addToast={addToast} />;
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        isOpen={mobileMenuOpen} 
        setIsOpen={setMobileMenuOpen}
        onLogout={handleLogout} 
      />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Mobile Header Nav */}
        <header className="mobile-top-bar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div 
              style={{ 
                background: "hsl(var(--primary))", 
                width: "2rem", 
                height: "2rem", 
                borderRadius: "var(--radius-md)",
                display: "grid",
                placeItems: "center",
                color: "white"
              }}
            >
              <Sun size={16} />
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.875rem" }}>
              RIZCO Admin
            </span>
          </div>
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="btn-close"
            style={{ backgroundColor: "hsl(var(--secondary))" }}
          >
            <Menu size={16} />
          </button>
        </header>

        {/* Main Panel Content wrapper */}
        <main className="main-content">
          {renderTabContent()}
        </main>
      </div>

      {/* Global Toasts panel */}
      <div className="toast-panel">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type === "success" ? "toast-success" : "toast-error"}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
