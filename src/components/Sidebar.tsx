import React from "react";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Image as ImageIcon, 
  Home, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Sun,
  X
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentTab, 
  setCurrentTab, 
  isOpen, 
  setIsOpen, 
  onLogout 
}) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: ShoppingBag },
    { id: "gallery", label: "Gallery", icon: ImageIcon },
    { id: "slides", label: "Homepage Slides", icon: Home },
    { id: "reviews", label: "Reviews", icon: MessageSquare },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            zIndex: 95,
            display: "block"
          }}
          className="md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div>
          {/* Sidebar Brand Logo */}
          <div className="sidebar-header">
            <div className="sidebar-logo-icon">
              <Sun size={20} style={{ color: "oklch(0.78 0.15 80)" }} />
            </div>
            <div>
              <span className="sidebar-brand-name">RIZCO POWER</span>
              <span className="sidebar-brand-sub" style={{ display: "block" }}>Admin Panel</span>
            </div>
            {/* Close Button for mobile drawer */}
            <button 
              onClick={() => setIsOpen(false)}
              className="btn-close md:hidden"
              style={{ color: "white", marginLeft: "auto" }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`sidebar-link ${currentTab === item.id ? "active" : ""}`}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="sidebar-footer">
          <button onClick={onLogout} className="sidebar-logout">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};
