import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { 
  Plus, 
  Upload, 
  Trash2, 
  Loader2, 
  Check, 
  X, 
  Layers
} from "lucide-react";

interface GalleryItem {
  id: string;
  image_url: string;
  category: string;
  title: string;
}

interface GalleryProps {
  addToast: (message: string, type: "success" | "error") => void;
}

const CATEGORIES = [
  "Residential Projects",
  "Commercial Projects",
  "Industrial Projects",
  "Rooftop Installations",
  "Solar EPC Projects"
];

export const Gallery: React.FC<GalleryProps> = ({ addToast }) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formTitle, setFormTitle] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadGallery = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        const mapped = data.map((g: any) => {
          const title = g.title || "";
          let category = "Residential Projects";
          let displayTitle = title;
          if (title.startsWith("[")) {
            const closingBracketIdx = title.indexOf("]");
            if (closingBracketIdx > 1) {
              category = title.substring(1, closingBracketIdx);
              displayTitle = title.substring(closingBracketIdx + 1).trim();
            }
          }
          return {
            id: g.id,
            image_url: g.image_url,
            category: category,
            title: displayTitle
          };
        });
        setItems(mapped);
      }
    } catch (err: any) {
      console.error("Failed to load gallery:", err);
      addToast(err.message || "Failed to load gallery items", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleCreateOpen = () => {
    setFormCategory(CATEGORIES[0]);
    setFormTitle("");
    setFormImageUrl("");
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `gallery-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("gallery")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("gallery").getPublicUrl(filePath);
      setFormImageUrl(data.publicUrl);
      addToast("Image uploaded successfully!", "success");
    } catch (err: any) {
      console.error("Upload error:", err);
      addToast(err.message || "Image upload failed", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formImageUrl) {
      addToast("Please upload or provide an image URL", "error");
      return;
    }
    setSaving(true);

    const payload = {
      image_url: formImageUrl.trim(),
      title: `[${formCategory}] ${formTitle.trim()}`
    };

    try {
      const { error } = await supabase
        .from("gallery")
        .insert([payload]);

      if (error) throw error;
      addToast("Photo added to gallery successfully!", "success");
      setIsModalOpen(false);
      loadGallery();
    } catch (err: any) {
      console.error("Save item error:", err);
      addToast(err.message || "Failed to save gallery photo", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this photo from the gallery?")) return;

    try {
      const { error } = await supabase
        .from("gallery")
        .delete()
        .eq("id", id);

      if (error) throw error;
      addToast("Photo deleted successfully!", "success");
      loadGallery();
    } catch (err: any) {
      console.error("Delete error:", err);
      addToast(err.message || "Failed to delete photo", "error");
    }
  };

  const filteredItems = selectedCategory === "All"
    ? items
    : items.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Gallery Showcase</h1>
          <p className="section-subtitle">Manage completed solar project installation photo items.</p>
        </div>
        <button onClick={handleCreateOpen} className="btn-action">
          <Plus size={16} /> Upload Photo
        </button>
      </div>

      {/* Category Pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <button
          onClick={() => setSelectedCategory("All")}
          className={`btn-secondary ${selectedCategory === "All" ? "active" : ""}`}
          style={{
            borderRadius: "9999px",
            padding: "0.5rem 1.25rem",
            fontSize: "0.75rem",
            fontWeight: 700,
            width: "auto",
            flex: "none",
            backgroundColor: selectedCategory === "All" ? "hsl(var(--primary))" : "white",
            color: selectedCategory === "All" ? "white" : "inherit",
            borderColor: selectedCategory === "All" ? "hsl(var(--primary))" : "hsl(var(--border))"
          }}
        >
          All Categories
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`btn-secondary ${selectedCategory === cat ? "active" : ""}`}
            style={{
              borderRadius: "9999px",
              padding: "0.5rem 1.25rem",
              fontSize: "0.75rem",
              fontWeight: 700,
              width: "auto",
              flex: "none",
              backgroundColor: selectedCategory === cat ? "hsl(var(--primary))" : "white",
              color: selectedCategory === cat ? "white" : "inherit",
              borderColor: selectedCategory === cat ? "hsl(var(--primary))" : "hsl(var(--border))"
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner-container">
          <Loader2 className="spinner" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-16 text-center shadow-card">
          <Layers className="mx-auto h-12 w-12 text-muted-foreground/60" />
          <h3 className="mt-4 text-base font-extrabold text-foreground">No photos found in this category</h3>
          <p className="mt-1 text-xs text-muted-foreground">Upload a photo to get started.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fill, minmax(16rem, 1fr))" }}>
          {filteredItems.map((item) => (
            <div 
              key={item.id}
              style={{
                backgroundColor: "white",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius-xl)",
                padding: "0.75rem",
                boxShadow: "var(--shadow-soft)",
                display: "flex",
                flexDirection: "column",
                position: "relative"
              }}
            >
              {/* Image Container */}
              <div 
                style={{
                  aspectRatio: "4/3",
                  width: "100%",
                  overflow: "hidden",
                  borderRadius: "var(--radius-lg)",
                  backgroundColor: "hsl(var(--secondary))",
                  position: "relative"
                }}
              >
                <img 
                  src={item.image_url} 
                  alt={item.title} 
                  style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                />
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  style={{
                    position: "absolute",
                    top: "0.5rem",
                    right: "0.5rem",
                    width: "2rem",
                    height: "2rem",
                    borderRadius: "50%",
                    backgroundColor: "rgba(0, 0, 0, 0.6)",
                    color: "white",
                    display: "grid",
                    placeItems: "center",
                    border: "none",
                    cursor: "pointer"
                  }}
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Meta details */}
              <div style={{ marginTop: "0.75rem", padding: "0 0.25rem" }}>
                <span 
                  style={{
                    fontSize: "9px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    color: "hsl(var(--primary))",
                    letterSpacing: "0.05em"
                  }}
                >
                  {item.category}
                </span>
                <h3 
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 700,
                    color: "hsl(var(--foreground))",
                    marginTop: "0.125rem",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  }}
                >
                  {item.title || "Untitled Project"}
                </h3>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Upload Photo</h2>
              <button onClick={() => setIsModalOpen(false)} className="btn-close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="modal-body space-y-4">
              <div className="form-group">
                <label className="form-label">Project Image *</label>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <label className="btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", width: "auto", flex: "none" }}>
                      {uploadingImage ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      Upload Image
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                    </label>
                    {formImageUrl && (
                      <span className="badge badge-success">
                        <Check size={10} /> Image Loaded
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="Or paste direct image URL (fallback)"
                    className="form-input"
                    style={{ paddingLeft: "1rem", fontSize: "0.75rem" }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Photo Title / Caption</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                  placeholder="e.g. 5kW System in Hyderabad"
                />
              </div>

              <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : "Save Photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
