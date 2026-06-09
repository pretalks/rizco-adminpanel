import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { 
  Plus, 
  Upload, 
  Trash2, 
  Edit2, 
  Loader2, 
  Check, 
  X, 
  Image as ImageIcon,
  Eye,
  EyeOff
} from "lucide-react";

interface Banner {
  id: string;
  image_url: string;
  eyebrow: string;
  title: string;
  accent: string;
  subtitle: string;
  is_active: boolean;
}

interface SlidesProps {
  addToast: (message: string, type: "success" | "error") => void;
}

export const Slides: React.FC<SlidesProps> = ({ addToast }) => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formEyebrow, setFormEyebrow] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formAccent, setFormAccent] = useState("");
  const [formSubtitle, setFormSubtitle] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("homepage_slides")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (data) {
        const mapped = data.map((slide: any) => {
          const titleParts = (slide.title || "").split(" || ");
          const title = titleParts[0] || "";
          const accent = titleParts[1] || "";
          
          const subtitleParts = (slide.subtitle || "").split(" || ");
          const eyebrow = subtitleParts[0] || "";
          const subtitle = subtitleParts[1] || "";

          return {
            id: slide.id,
            image_url: slide.image_url,
            eyebrow: eyebrow,
            title: title,
            accent: accent,
            subtitle: subtitle,
            is_active: slide.active !== false
          };
        });
        setBanners(mapped);
      }
    } catch (err: any) {
      console.error("Failed to load banners:", err);
      addToast(err.message || "Failed to load banners", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleCreateOpen = () => {
    setEditingBanner(null);
    setFormEyebrow("");
    setFormTitle("");
    setFormAccent("");
    setFormSubtitle("");
    setFormImageUrl("");
    setFormIsActive(true);
    setIsModalOpen(true);
  };

  const handleEditOpen = (banner: Banner) => {
    setEditingBanner(banner);
    setFormEyebrow(banner.eyebrow);
    setFormTitle(banner.title);
    setFormAccent(banner.accent);
    setFormSubtitle(banner.subtitle);
    setFormImageUrl(banner.image_url);
    setFormIsActive(banner.is_active);
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `hero-banners/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("homepage")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("homepage").getPublicUrl(filePath);
      setFormImageUrl(data.publicUrl);
      addToast("Image uploaded successfully!", "success");
    } catch (err: any) {
      console.error("Upload error:", err);
      addToast(err.message || "Upload failed", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formImageUrl) {
      addToast("Please upload or provide an image URL", "error");
      return;
    }
    setSaving(true);

    const payload = {
      image_url: formImageUrl.trim(),
      title: `${formTitle.trim()} || ${formAccent.trim()}`,
      subtitle: `${formEyebrow.trim()} || ${formSubtitle.trim()}`,
      active: formIsActive
    };

    try {
      if (editingBanner) {
        const { error } = await supabase
          .from("homepage_slides")
          .update(payload)
          .eq("id", editingBanner.id);

        if (error) throw error;
        addToast("Hero banner updated successfully!", "success");
      } else {
        const { error } = await supabase
          .from("homepage_slides")
          .insert([payload]);

        if (error) throw error;
        addToast("Hero banner created successfully!", "success");
      }
      setIsModalOpen(false);
      loadBanners();
    } catch (err: any) {
      console.error("Save banner error:", err);
      addToast(err.message || "Failed to save banner", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    const nextActive = !banner.is_active;

    // Optimistic Update
    setBanners(banners.map(b => b.id === banner.id ? { ...b, is_active: nextActive } : b));

    try {
      const { error } = await supabase
        .from("homepage_slides")
        .update({ active: nextActive })
        .eq("id", banner.id);

      if (error) throw error;
      addToast(nextActive ? "Banner activated!" : "Banner deactivated!", "success");
    } catch (err: any) {
      console.error("Toggle active error:", err);
      // Rollback
      setBanners(banners.map(b => b.id === banner.id ? { ...b, is_active: banner.is_active } : b));
      addToast(err.message || "Failed to update banner status", "error");
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (!confirm("Are you sure you want to delete this hero banner?")) return;

    try {
      const { error } = await supabase
        .from("homepage_slides")
        .delete()
        .eq("id", id);

      if (error) throw error;
      addToast("Hero banner deleted successfully!", "success");
      loadBanners();
    } catch (err: any) {
      console.error("Delete error:", err);
      addToast(err.message || "Failed to delete banner", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Homepage Slides</h1>
          <p className="section-subtitle">Manage carousel banners shown in your website header.</p>
        </div>
        <button onClick={handleCreateOpen} className="btn-action">
          <Plus size={16} /> Add Slide
        </button>
      </div>

      {loading ? (
        <div className="spinner-container">
          <Loader2 className="spinner" />
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-16 text-center shadow-card">
          <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground/60" />
          <h3 className="mt-4 text-base font-extrabold text-foreground">No slides created</h3>
          <p className="mt-1 text-xs text-muted-foreground">Add a banner slide to display on your homepage header.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {banners.map((banner, index) => (
            <div 
              key={banner.id}
              style={{
                backgroundColor: "white",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius-xl)",
                padding: "1rem",
                boxShadow: "var(--shadow-soft)",
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
                opacity: !banner.is_active ? 0.75 : 1
              }}
              className="md:flex-row md:items-stretch"
            >
              {/* Banner Image Preview Area */}
              <div 
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "16/9",
                  overflow: "hidden",
                  borderRadius: "var(--radius-lg)",
                  backgroundColor: "hsl(var(--secondary))",
                  border: "1px solid hsl(var(--border))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}
                className="md:w-64"
              >
                {banner.image_url ? (
                  <img src={banner.image_url} alt={banner.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <ImageIcon size={32} className="text-muted-foreground/60" />
                )}
                
                {/* Active Indicator Badge */}
                <div 
                  style={{
                    position: "absolute",
                    left: "0.75rem",
                    top: "0.75rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    boxShadow: "var(--shadow-soft)"
                  }}
                  className={`badge ${banner.is_active ? "badge-success" : "badge-muted"}`}
                >
                  {banner.is_active ? <Check size={10} /> : <X size={10} />}
                  {banner.is_active ? "Active" : "Inactive"}
                </div>

                {/* Sort Order Badge */}
                <div 
                  style={{
                    position: "absolute",
                    right: "0.75rem",
                    top: "0.75rem",
                    width: "1.5rem",
                    height: "1.5rem",
                    borderRadius: "50%",
                    backgroundColor: "rgba(0, 0, 0, 0.6)",
                    color: "white",
                    fontSize: "10px",
                    fontWeight: 900,
                    display: "grid",
                    placeItems: "center"
                  }}
                >
                  {index + 1}
                </div>
              </div>

              {/* Text Overlays Information */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {banner.eyebrow && (
                      <span className="badge badge-muted" style={{ fontWeight: 800 }}>
                        {banner.eyebrow}
                      </span>
                    )}
                  </div>
                  <h2 
                    style={{ 
                      fontFamily: "var(--font-display)", 
                      fontSize: "1.125rem", 
                      fontWeight: 800, 
                      color: "hsl(var(--foreground))",
                      marginTop: "0.5rem"
                    }}
                  >
                    {banner.title} <span style={{ color: "hsl(var(--primary))" }}>{banner.accent}</span>
                  </h2>
                  <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", marginTop: "0.25rem" }} className="line-clamp-2">
                    {banner.subtitle}
                  </p>
                </div>

                {/* Controls */}
                <div 
                  style={{ 
                    marginTop: "1rem", 
                    paddingTop: "0.75rem", 
                    borderTop: "1px solid hsl(var(--border))",
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  <button
                    onClick={() => handleToggleActive(banner)}
                    className="btn-secondary"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.375rem",
                      padding: "0.5rem 1rem",
                      fontSize: "0.75rem",
                      width: "auto"
                    }}
                  >
                    {banner.is_active ? (
                      <>
                        <EyeOff size={12} /> Deactivate
                      </>
                    ) : (
                      <>
                        <Eye size={12} /> Activate Slide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleEditOpen(banner)}
                    className="btn-close"
                    title="Edit"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteBanner(banner.id)}
                    className="btn-close"
                    style={{ color: "hsl(var(--destructive))" }}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingBanner ? "Edit Slide" : "Add Slide"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="btn-close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveBanner} className="modal-body space-y-4">
              {/* Image Uploader */}
              <div className="form-group">
                <label className="form-label">Slide Banner Image *</label>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <label className="btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", width: "auto", flex: "none" }}>
                      {uploadingImage ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      Upload Image
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                    </label>
                    {formImageUrl && (
                      <span className="badge badge-success">
                        <Check size={10} /> Loaded
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="Or paste direct image URL (fallback)"
                    className="form-input"
                    style={{ paddingLeft: "1rem", fontSize: "0.75rem" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">Eyebrow Tag</label>
                  <input
                    type="text"
                    value={formEyebrow}
                    onChange={(e) => setFormEyebrow(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="e.g. Commercial Solar"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Accent Highlight</label>
                  <input
                    type="text"
                    value={formAccent}
                    onChange={(e) => setFormAccent(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="e.g. Premium Systems"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                  placeholder="e.g. Powering India's Industries with"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subtitle Description</label>
                <textarea
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  rows={3}
                  className="form-input"
                  style={{ paddingLeft: "1rem", fontFamily: "inherit" }}
                  placeholder="e.g. Reduce operational costs by up to 90%..."
                />
              </div>

              {/* Active Toggle Switch */}
              <div className="switch-container">
                <div>
                  <h3 className="switch-label-title">Activate this Slide</h3>
                  <p className="switch-label-desc">Render this banner slide directly in the public homepage slideshow.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              {/* Action buttons */}
              <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : (editingBanner ? "Save Changes" : "Create Slide")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
