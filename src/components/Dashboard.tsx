import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { 
  ShoppingBag, 
  Image as ImageIcon, 
  Home, 
  MessageSquare, 
  Loader2,
  ArrowRight
} from "lucide-react";

interface DashboardProps {
  setCurrentTab: (tab: string) => void;
  addToast: (message: string, type: "success" | "error") => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setCurrentTab, addToast }) => {
  const [counts, setCounts] = useState({
    products: 0,
    gallery: 0,
    slides: 0,
    reviews: 0
  });
  const [loading, setLoading] = useState(true);

  const loadCounts = async () => {
    setLoading(true);
    try {
      const [productsRes, galleryRes, slidesRes, reviewsRes] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("gallery").select("*", { count: "exact", head: true }),
        supabase.from("homepage_slides").select("*", { count: "exact", head: true }),
        supabase.from("reviews").select("*", { count: "exact", head: true })
      ]);

      if (productsRes.error) throw productsRes.error;
      if (galleryRes.error) throw galleryRes.error;
      if (slidesRes.error) throw slidesRes.error;
      if (reviewsRes.error) throw reviewsRes.error;

      setCounts({
        products: productsRes.count || 0,
        gallery: galleryRes.count || 0,
        slides: slidesRes.count || 0,
        reviews: reviewsRes.count || 0
      });
    } catch (err: any) {
      console.error("Failed to load counts:", err);
      addToast(err.message || "Failed to load dashboard metrics", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCounts();
  }, []);

  const cards = [
    { 
      id: "products", 
      label: "Total Products", 
      value: counts.products, 
      icon: ShoppingBag, 
      color: "oklch(0.55 0.18 250)", 
      bg: "rgba(59, 130, 246, 0.1)" 
    },
    { 
      id: "gallery", 
      label: "Gallery Images", 
      value: counts.gallery, 
      icon: ImageIcon, 
      color: "oklch(0.65 0.20 40)", 
      bg: "rgba(245, 158, 11, 0.1)" 
    },
    { 
      id: "slides", 
      label: "Homepage Slides", 
      value: counts.slides, 
      icon: Home, 
      color: "oklch(0.55 0.18 300)", 
      bg: "rgba(139, 92, 246, 0.1)" 
    },
    { 
      id: "reviews", 
      label: "Client Reviews", 
      value: counts.reviews, 
      icon: MessageSquare, 
      color: "oklch(0.60 0.16 150)", 
      bg: "rgba(16, 185, 129, 0.1)" 
    },
  ];

  if (loading) {
    return (
      <div className="spinner-container">
        <Loader2 className="spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Overview Dashboard</h1>
        <p className="section-subtitle">Realtime metrics from your connected Supabase database.</p>
      </div>

      <div className="metrics-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.id} className="metric-card">
              <div 
                className="metric-icon-box" 
                style={{ backgroundColor: card.bg, color: card.color }}
              >
                <Icon size={24} />
              </div>
              <div>
                <div className="metric-value">{card.value}</div>
                <div className="metric-label">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-border bg-white p-6 shadow-card space-y-4">
        <h3 className="text-base font-extrabold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
          Quick Actions
        </h3>
        <p className="text-sm text-muted-foreground">
          Use the shortcuts below to navigate and manage different content sections of rizcopower.com:
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2">
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => setCurrentTab(card.id)}
              className="btn-secondary"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem",
                textAlign: "left"
              }}
            >
              <span>Manage {card.label.split(" ")[1]}</span>
              <ArrowRight size={16} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
