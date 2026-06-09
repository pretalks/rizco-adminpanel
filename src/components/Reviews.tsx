import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Loader2, 
  X, 
  Star,
  HelpCircle
} from "lucide-react";

interface Review {
  id: string;
  name: string;
  location: string;
  rating: number;
  review_text: string;
}

interface ReviewsProps {
  addToast: (message: string, type: "success" | "error") => void;
}

export const Reviews: React.FC<ReviewsProps> = ({ addToast }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [formName, setFormName] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formRating, setFormRating] = useState(5);
  const [formReviewText, setFormReviewText] = useState("");
  const [saving, setSaving] = useState(false);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        const mapped = data.map((r: any) => {
          const parts = (r.customer_name || "").split(" || ");
          return {
            id: r.id,
            name: parts[0] || "",
            location: parts[1] || "",
            rating: r.rating || 5,
            review_text: r.review_text
          };
        });
        setReviews(mapped);
      }
    } catch (err: any) {
      console.error("Failed to load reviews:", err);
      addToast(err.message || "Failed to load reviews", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleCreateOpen = () => {
    setEditingReview(null);
    setFormName("");
    setFormLocation("");
    setFormRating(5);
    setFormReviewText("");
    setIsModalOpen(true);
  };

  const handleEditOpen = (review: Review) => {
    setEditingReview(review);
    setFormName(review.name);
    setFormLocation(review.location);
    setFormRating(review.rating);
    setFormReviewText(review.review_text);
    setIsModalOpen(true);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formReviewText.trim()) {
      addToast("Please fill in all required fields", "error");
      return;
    }
    setSaving(true);

    const payload = {
      customer_name: `${formName.trim()} || ${formLocation.trim()}`,
      review_text: formReviewText.trim(),
      rating: formRating
    };

    try {
      if (editingReview) {
        const { error } = await supabase
          .from("reviews")
          .update(payload)
          .eq("id", editingReview.id);

        if (error) throw error;
        addToast("Review updated successfully!", "success");
      } else {
        const { error } = await supabase
          .from("reviews")
          .insert([payload]);

        if (error) throw error;
        addToast("Review added successfully!", "success");
      }
      setIsModalOpen(false);
      loadReviews();
    } catch (err: any) {
      console.error("Save review error:", err);
      addToast(err.message || "Failed to save review", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", id);

      if (error) throw error;
      addToast("Review deleted successfully!", "success");
      loadReviews();
    } catch (err: any) {
      console.error("Delete review error:", err);
      addToast(err.message || "Failed to delete review", "error");
    }
  };

  const filteredReviews = reviews.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.review_text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Client Reviews</h1>
          <p className="section-subtitle">Manage reviewer testimonials displaying on your home page.</p>
        </div>
        <button onClick={handleCreateOpen} className="btn-action">
          <Plus size={16} /> Add Review
        </button>
      </div>

      <div className="table-card">
        <div className="table-search-bar">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviews by name, location or review text..."
            className="table-search-input"
          />
        </div>

        {loading ? (
          <div className="spinner-container">
            <Loader2 className="spinner" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="text-center py-16">
            <HelpCircle className="mx-auto h-12 w-12 text-muted-foreground/60" />
            <h3 className="mt-4 text-base font-extrabold text-foreground">No reviews found</h3>
            <p className="mt-1 text-xs text-muted-foreground">Try adjusting your search query.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fill, minmax(20rem, 1fr))" }}>
            {filteredReviews.map((review) => (
              <div 
                key={review.id}
                style={{
                  backgroundColor: "white",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius-xl)",
                  padding: "1.5rem",
                  boxShadow: "var(--shadow-soft)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", gap: "0.125rem", color: "hsl(var(--accent))" }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          size={14} 
                          fill={i < review.rating ? "currentColor" : "none"}
                          style={{ color: i < review.rating ? "hsl(var(--accent))" : "hsl(var(--muted))" }}
                        />
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button 
                        onClick={() => handleEditOpen(review)}
                        className="btn-close"
                        title="Edit"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button 
                        onClick={() => handleDeleteReview(review.id)}
                        className="btn-close"
                        style={{ color: "hsl(var(--destructive))" }}
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <blockquote style={{ fontSize: "0.875rem", fontStyle: "italic", color: "hsl(var(--foreground))", marginTop: "1rem", lineHeight: 1.6 }}>
                    "{review.review_text}"
                  </blockquote>
                </div>

                <div 
                  style={{ 
                    marginTop: "1.25rem", 
                    paddingTop: "0.75rem", 
                    borderTop: "1px solid hsl(var(--border))",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem"
                  }}
                >
                  <div 
                    style={{
                      width: "2.25rem",
                      height: "2.25rem",
                      borderRadius: "50%",
                      backgroundColor: "hsl(var(--secondary))",
                      border: "1px solid hsl(var(--border))",
                      display: "grid",
                      placeItems: "center",
                      fontSize: "0.75rem",
                      fontWeight: 900,
                      color: "hsl(var(--primary))"
                    }}
                  >
                    {review.name ? review.name[0].toUpperCase() : "U"}
                  </div>
                  <div>
                    <h4 style={{ fontSize: "0.875rem", fontWeight: 800 }}>{review.name}</h4>
                    <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))" }}>{review.location || "Verified Client"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingReview ? "Edit Review" : "Add Review"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="btn-close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveReview} className="modal-body space-y-4">
              <div className="form-group">
                <label className="form-label">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                  placeholder="e.g. Ravi Kumar"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location / Role</label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                  placeholder="e.g. Homeowner · Hyderabad"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Rating Score</label>
                <div className="stars-selector">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormRating(star)}
                      className="star-btn"
                    >
                      <Star 
                        size={24}
                        fill={star <= formRating ? "hsl(var(--accent))" : "none"}
                        style={{ color: star <= formRating ? "hsl(var(--accent))" : "hsl(var(--muted))" }}
                      />
                    </button>
                  ))}
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "hsl(var(--muted-foreground))", marginLeft: "0.5rem" }}>
                    ({formRating} Stars)
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Review Text *</label>
                <textarea
                  required
                  value={formReviewText}
                  onChange={(e) => setFormReviewText(e.target.value)}
                  rows={4}
                  className="form-input"
                  style={{ paddingLeft: "1rem", fontFamily: "inherit" }}
                  placeholder="Paste or write customer review text..."
                />
              </div>

              <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : "Save Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
