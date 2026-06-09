import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Upload, 
  Loader2, 
  Check, 
  X, 
  Home, 
  HelpCircle,
  ShoppingBag
} from "lucide-react";

interface Product {
  id: string;
  title: string;
  image_url: string;
  description: string;
  features: string[];
  show_on_homepage: boolean;
}

interface ProductsProps {
  addToast: (message: string, type: "success" | "error") => void;
}

export const Products: React.FC<ProductsProps> = ({ addToast }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formShowOnHomepage, setFormShowOnHomepage] = useState(false);
  const [formFeatures, setFormFeatures] = useState<string[]>([]);
  const [newFeatureText, setNewFeatureText] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        const mapped = data.map((p: any) => {
          const descParts = (p.description || "").split("\n---\n");
          const description = descParts[0] || "";
          const features = descParts[1] ? descParts[1].split("\n").filter(Boolean) : [];
          return {
            id: p.id,
            title: p.title,
            image_url: p.image_url || "",
            description: description,
            features: features,
            show_on_homepage: p.show_on_homepage || false
          };
        });
        setProducts(mapped);
      }
    } catch (err: any) {
      console.error("Failed to load products:", err);
      addToast(err.message || "Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreateOpen = () => {
    setEditingProduct(null);
    setFormTitle("");
    setFormDesc("");
    setFormImageUrl("");
    setFormShowOnHomepage(false);
    setFormFeatures([]);
    setNewFeatureText("");
    setIsModalOpen(true);
  };

  const handleEditOpen = (product: Product) => {
    setEditingProduct(product);
    setFormTitle(product.title);
    setFormDesc(product.description);
    setFormImageUrl(product.image_url);
    setFormShowOnHomepage(product.show_on_homepage);
    setFormFeatures(product.features);
    setNewFeatureText("");
    setIsModalOpen(true);
  };

  const handleAddFeature = () => {
    if (newFeatureText.trim()) {
      setFormFeatures([...formFeatures, newFeatureText.trim()]);
      setNewFeatureText("");
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setFormFeatures(formFeatures.filter((_, i) => i !== idx));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `product-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("products").getPublicUrl(filePath);
      setFormImageUrl(data.publicUrl);
      addToast("Image uploaded successfully!", "success");
    } catch (err: any) {
      console.error("Upload error:", err);
      addToast(err.message || "Image upload failed", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const formattedDescription = formDesc.trim() + (formFeatures.length > 0 ? "\n---\n" + formFeatures.filter(Boolean).join("\n") : "");
    const payload = {
      title: formTitle.trim(),
      image_url: formImageUrl.trim(),
      description: formattedDescription,
      show_on_homepage: formShowOnHomepage
    };

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id);

        if (error) throw error;
        addToast("Product updated successfully!", "success");
      } else {
        const { error } = await supabase
          .from("products")
          .insert([payload]);

        if (error) throw error;
        addToast("Product created successfully!", "success");
      }
      setIsModalOpen(false);
      loadProducts();
    } catch (err: any) {
      console.error("Save product error:", err);
      addToast(err.message || "Failed to save product", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

      if (error) throw error;
      addToast("Product deleted successfully!", "success");
      loadProducts();
    } catch (err: any) {
      console.error("Delete error:", err);
      addToast(err.message || "Failed to delete product", "error");
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Products Management</h1>
          <p className="section-subtitle">Manage solar packages and products displaying on the website.</p>
        </div>
        <button onClick={handleCreateOpen} className="btn-action">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="table-card">
        <div className="table-search-bar">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by title or descriptions..."
            className="table-search-input"
          />
        </div>

        {loading ? (
          <div className="spinner-container">
            <Loader2 className="spinner" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <HelpCircle className="mx-auto h-12 w-12 text-muted-foreground/60" />
            <h3 className="mt-4 text-base font-extrabold text-foreground">No products found</h3>
            <p className="mt-1 text-xs text-muted-foreground">Try adjusting your search query.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Homepage</th>
                  <th>Features</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <div 
                          style={{
                            width: "3.5rem",
                            height: "2.5rem",
                            borderRadius: "var(--radius-md)",
                            overflow: "hidden",
                            border: "1px solid hsl(var(--border))",
                            backgroundColor: "hsl(var(--secondary))",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          {p.image_url ? (
                            <img src={p.image_url} alt={p.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <ShoppingBag size={16} className="text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800 }}>{p.title}</div>
                          <div style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))" }} className="line-clamp-1">{p.description}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {p.show_on_homepage ? (
                        <span className="badge badge-success">
                          <Home size={10} /> Yes
                        </span>
                      ) : (
                        <span className="badge badge-muted">No</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem", maxWidth: "20rem" }}>
                        {p.features?.slice(0, 3).map((f, i) => (
                          <span key={i} style={{ fontSize: "10px", padding: "0.125rem 0.375rem", backgroundColor: "hsl(var(--secondary))", borderRadius: "var(--radius-md)", color: "hsl(var(--muted-foreground))", fontWeight: "700" }}>
                            {f}
                          </span>
                        ))}
                        {p.features?.length > 3 && (
                          <span style={{ fontSize: "10px", padding: "0.125rem 0.375rem", backgroundColor: "hsl(var(--secondary))", borderRadius: "var(--radius-md)", color: "hsl(var(--muted-foreground))", fontWeight: "700" }}>
                            +{p.features.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.375rem", justifyContent: "flex-end" }}>
                        <button 
                          onClick={() => handleEditOpen(p)}
                          className="btn-close"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(p.id)}
                          className="btn-close"
                          style={{ color: "hsl(var(--destructive))" }}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slideout Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingProduct ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="btn-close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="modal-body space-y-4">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                  placeholder="e.g. Premium Home Solar System"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  rows={3}
                  className="form-input"
                  style={{ paddingLeft: "1rem", fontFamily: "inherit" }}
                  placeholder="Describe this solar package details..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Product Image</label>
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
                <label className="form-label">Features Tags</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="text"
                    value={newFeatureText}
                    onChange={(e) => setNewFeatureText(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="e.g. 25-year Warranty"
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddFeature(); } }}
                  />
                  <button type="button" onClick={handleAddFeature} className="btn-secondary" style={{ flex: "none", width: "auto" }}>
                    Add
                  </button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginTop: "0.75rem" }}>
                  {formFeatures.map((f, i) => (
                    <span key={i} className="badge badge-muted" style={{ padding: "0.25rem 0.5rem", gap: "0.375rem" }}>
                      {f}
                      <button type="button" onClick={() => handleRemoveFeature(i)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "inherit", display: "grid", placeItems: "center" }}>
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="switch-container">
                <div>
                  <h3 className="switch-label-title">Show on Homepage</h3>
                  <p className="switch-label-desc">Display this product in the website homepage showcase.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={formShowOnHomepage}
                    onChange={(e) => setFormShowOnHomepage(e.target.checked)}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : (editingProduct ? "Update Product" : "Create Product")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
