import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { 
  Save, 
  Upload, 
  Loader2, 
  Plus, 
  Trash2, 
  Edit2, 
  MapPin,
  Building,
  Phone as PhoneIcon,
  Mail,
  X
} from "lucide-react";

interface Branch {
  city: string;
  address: string;
  state: string;
  coords: [number, number]; // [lng, lat]
  phone: string;
}

interface SettingsState {
  logo_url: string;
  phone: string;
  email: string;
  head_office: string;
  branches: Branch[];
}

interface SettingsProps {
  addToast: (message: string, type: "success" | "error") => void;
}

function parseBranchAddress(val: string, index: number): Branch | null {
  if (!val) return null;
  // Format: City: Address | Phone | Lng, Lat
  const [cityPart, rest] = val.split(":");
  if (!rest) {
    return {
      city: `Branch ${index + 1}`,
      address: val,
      state: "Telangana",
      coords: [78.4, 17.4],
      phone: "7020278740"
    };
  }
  const parts = rest.split("|");
  const address = parts[0]?.trim() || "";
  const phone = parts[1]?.trim() || "";
  const coordsStr = parts[2]?.trim() || "";
  let coords: [number, number] = [78.4, 17.4];
  if (coordsStr) {
    const [lng, lat] = coordsStr.split(",").map(Number);
    if (!isNaN(lng) && !isNaN(lat)) {
      coords = [lng, lat];
    }
  }
  return {
    city: cityPart.trim(),
    address,
    state: cityPart.trim().toLowerCase() === "ballarpur" ? "Maharashtra" : "Telangana",
    coords,
    phone
  };
}

export const Settings: React.FC<SettingsProps> = ({ addToast }) => {
  const [settings, setSettings] = useState<SettingsState>({
    logo_url: "/assets/brand/logo.jpg",
    phone: "",
    email: "",
    head_office: "",
    branches: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Branch Modal Form State
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranchIdx, setEditingBranchIdx] = useState<number | null>(null);
  const [branchCity, setBranchCity] = useState("");
  const [branchState, setBranchState] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchLng, setBranchLng] = useState(78.4);
  const [branchLat, setBranchLat] = useState(17.4);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .single();

      if (error && error.code !== "PGRST116") throw error; // Skip if no row exists yet

      if (data) {
        const branchesList: Branch[] = [];
        [data.branch_address_1, data.branch_address_2, data.branch_address_3].forEach((addr, i) => {
          if (addr) {
            const parsed = parseBranchAddress(addr, i);
            if (parsed) branchesList.push(parsed);
          }
        });

        setSettings({
          logo_url: data.logo_url || "",
          phone: data.phone || "",
          email: data.email || "",
          head_office: data.address || "",
          branches: branchesList
        });
      }
    } catch (err: any) {
      console.error("Failed to load settings:", err);
      addToast(err.message || "Failed to load settings", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `brand-assets/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("logo")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("logo").getPublicUrl(filePath);
      setSettings(prev => ({ ...prev, logo_url: data.publicUrl }));
      addToast("Logo uploaded successfully!", "success");
    } catch (err: any) {
      console.error("Logo upload error:", err);
      addToast(err.message || "Logo upload failed", "error");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleAddBranchOpen = () => {
    setEditingBranchIdx(null);
    setBranchCity("");
    setBranchState("Telangana");
    setBranchAddress("");
    setBranchPhone("");
    setBranchLng(78.4);
    setBranchLat(17.4);
    setIsBranchModalOpen(true);
  };

  const handleEditBranchOpen = (idx: number) => {
    const branch = settings.branches[idx];
    setEditingBranchIdx(idx);
    setBranchCity(branch.city);
    setBranchState(branch.state);
    setBranchAddress(branch.address);
    setBranchPhone(branch.phone);
    setBranchLng(branch.coords[0]);
    setBranchLat(branch.coords[1]);
    setIsBranchModalOpen(true);
  };

  const handleSaveBranchForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchCity.trim() || !branchAddress.trim()) {
      addToast("City and Address are required", "error");
      return;
    }

    const newBranch: Branch = {
      city: branchCity.trim(),
      state: branchState.trim() || "Telangana",
      address: branchAddress.trim(),
      phone: branchPhone.trim(),
      coords: [Number(branchLng), Number(branchLat)]
    };

    let updated = [...settings.branches];
    if (editingBranchIdx !== null) {
      updated[editingBranchIdx] = newBranch;
      addToast("Branch updated locally", "success");
    } else {
      updated.push(newBranch);
      addToast("Branch added locally", "success");
    }

    setSettings(prev => ({ ...prev, branches: updated }));
    setIsBranchModalOpen(false);
  };

  const handleDeleteBranch = (idx: number) => {
    if (!confirm("Are you sure you want to remove this branch? Remember to save settings to write changes to database.")) return;
    setSettings(prev => ({
      ...prev,
      branches: prev.branches.filter((_, i) => i !== idx)
    }));
    addToast("Branch removed locally", "success");
  };

  const handleSaveAllSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const formatBranchAddress = (b: Branch) => {
      if (!b) return "";
      return `${b.city}: ${b.address} | ${b.phone || ""} | ${b.coords ? b.coords.join(",") : ""}`;
    };

    const payload = {
      id: 1,
      logo_url: settings.logo_url,
      phone: settings.phone.trim(),
      email: settings.email.trim(),
      address: settings.head_office.trim(),
      branch_address_1: settings.branches[0] ? formatBranchAddress(settings.branches[0]) : null,
      branch_address_2: settings.branches[1] ? formatBranchAddress(settings.branches[1]) : null,
      branch_address_3: settings.branches[2] ? formatBranchAddress(settings.branches[2]) : null,
      updated_at: new Date().toISOString()
    };

    try {
      const { error } = await supabase
        .from("site_settings")
        .upsert(payload);

      if (error) throw error;
      addToast("Website settings saved successfully!", "success");
      loadSettings();
    } catch (err: any) {
      console.error("Save settings error:", err);
      addToast(err.message || "Failed to save configurations", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Website Settings</h1>
        <p className="section-subtitle">Configure contact parameters, logo branding, and branch office listings.</p>
      </div>

      {loading ? (
        <div className="spinner-container">
          <Loader2 className="spinner" />
        </div>
      ) : (
        <form onSubmit={handleSaveAllSettings} style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "1fr" }} className="lg:grid-cols-3">
          {/* Main settings form */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }} className="lg:col-span-2">
            <div className="rounded-3xl border border-border bg-white p-6 shadow-card space-y-5">
              <h3 className="text-base font-extrabold text-foreground uppercase tracking-wider border-b border-border pb-3 flex items-center gap-2">
                <Building size={16} className="text-primary" /> Brand Identity & Contact details
              </h3>

              {/* Logo Uploader */}
              <div className="form-group">
                <label className="form-label">Brand Logo</label>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.5rem" }}>
                  <div 
                    style={{
                      width: "4.5rem",
                      height: "4.5rem",
                      borderRadius: "var(--radius-xl)",
                      overflow: "hidden",
                      border: "1px solid hsl(var(--border))",
                      backgroundColor: "hsl(var(--secondary))",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {settings.logo_url ? (
                      <img src={settings.logo_url} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    ) : (
                      <Building size={24} className="text-muted-foreground" />
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                    <label className="btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", width: "auto", padding: "0.5rem 1rem", fontSize: "0.75rem" }}>
                      {uploadingLogo ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                      Upload Logo
                      <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                    </label>
                    <input
                      type="text"
                      value={settings.logo_url}
                      onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                      placeholder="Logo URL"
                      className="form-input"
                      style={{ paddingLeft: "1rem", fontSize: "0.75rem", padding: "0.375rem 0.75rem" }}
                    />
                  </div>
                </div>
              </div>

              {/* Email & Phone Grid */}
              <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))" }}>
                <div className="form-group">
                  <label className="form-label flex items-center gap-1">
                    <PhoneIcon size={12} /> Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label flex items-center gap-1">
                    <Mail size={12} /> Support Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="support@rizcopower.com"
                  />
                </div>
              </div>

              {/* Head Office Address */}
              <div className="form-group">
                <label className="form-label">Head Office Address *</label>
                <textarea
                  required
                  value={settings.head_office}
                  onChange={(e) => setSettings({ ...settings, head_office: e.target.value })}
                  rows={3}
                  className="form-input"
                  style={{ paddingLeft: "1rem", fontFamily: "inherit" }}
                  placeholder="Enter full physical address of head office..."
                />
              </div>
            </div>

            {/* Branches Card */}
            <div className="rounded-3xl border border-border bg-white p-6 shadow-card space-y-4">
              <div 
                style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center",
                  borderBottom: "1px solid hsl(var(--border))",
                  paddingBottom: "0.75rem"
                }}
              >
                <h3 className="text-base font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <MapPin size={16} className="text-primary" /> Branch Locations ({settings.branches.length}/3)
                </h3>
                <button
                  type="button"
                  onClick={handleAddBranchOpen}
                  disabled={settings.branches.length >= 3}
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
                  <Plus size={12} /> Add Branch
                </button>
              </div>

              {settings.branches.length === 0 ? (
                <div className="text-center py-8 rounded-2xl border border-dashed border-border bg-secondary/10">
                  <MapPin className="mx-auto h-8 w-8 text-muted-foreground/50" />
                  <h4 className="mt-2 text-xs font-extrabold text-foreground">No branch locations configured</h4>
                </div>
              ) : (
                <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))" }}>
                  {settings.branches.map((branch, i) => (
                    <div 
                      key={i}
                      style={{
                        borderRadius: "var(--radius-lg)",
                        border: "1px solid hsl(var(--border))",
                        padding: "1rem",
                        backgroundColor: "hsl(var(--secondary) / 0.15)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between"
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontWeight: 800, fontSize: "0.875rem" }}>{branch.city}</span>
                          <span style={{ fontSize: "9px", padding: "0.125rem 0.375rem", backgroundColor: "hsl(var(--secondary))", borderRadius: "var(--radius-md)", color: "hsl(var(--muted-foreground))", fontWeight: "700" }}>
                            {branch.state}
                          </span>
                        </div>
                        <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", marginTop: "0.5rem", lineHeight: 1.5 }} className="line-clamp-2">
                          {branch.address}
                        </p>
                        {branch.phone && (
                          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "10px", color: "hsl(var(--muted-foreground))", marginTop: "0.5rem", fontWeight: "700" }}>
                            <PhoneIcon size={10} /> {branch.phone}
                          </div>
                        )}
                        <div style={{ fontSize: "9px", color: "hsl(var(--muted-foreground) / 0.75)", marginTop: "0.25rem", fontFamily: "monospace" }}>
                          Coords: [{branch.coords.join(", ")}]
                        </div>
                      </div>

                      <div 
                        style={{ 
                          display: "flex", 
                          justifyContent: "flex-end", 
                          gap: "0.25rem", 
                          marginTop: "1rem",
                          paddingTop: "0.5rem",
                          borderTop: "1px solid hsl(var(--border) / 0.6)"
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleEditBranchOpen(i)}
                          className="btn-close"
                          title="Edit"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBranch(i)}
                          className="btn-close"
                          style={{ color: "hsl(var(--destructive))" }}
                          title="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Publish Card */}
          <div>
            <div className="rounded-3xl border border-border bg-white p-6 shadow-card space-y-4 sticky top-6">
              <h3 className="text-base font-extrabold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                Publish Settings
              </h3>
              <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", lineHeight: 1.6 }}>
                Updating website settings will immediately sync changes across all page banner components, footer maps, and customer support contact channels.
              </p>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary"
                style={{
                  display: "flex",
                  width: "100%",
                  height: "2.75rem",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem"
                }}
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Settings
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Interactive Branch Modal Dialog */}
      {isBranchModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingBranchIdx !== null ? "Edit Branch" : "Add Branch"}</h2>
              <button type="button" onClick={() => setIsBranchModalOpen(false)} className="btn-close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveBranchForm} className="modal-body space-y-4">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    required
                    value={branchCity}
                    onChange={(e) => setBranchCity(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="e.g. Hyderabad"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    value={branchState}
                    onChange={(e) => setBranchState(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: "1rem" }}
                    placeholder="e.g. Telangana"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  value={branchPhone}
                  onChange={(e) => setBranchPhone(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: "1rem" }}
                  placeholder="e.g. 7020278740"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Address *</label>
                <textarea
                  required
                  value={branchAddress}
                  onChange={(e) => setBranchAddress(e.target.value)}
                  rows={3}
                  className="form-input"
                  style={{ paddingLeft: "1rem", fontFamily: "inherit" }}
                  placeholder="Enter branch full address..."
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="border-t border-border pt-4">
                <div className="form-group">
                  <label className="form-label font-mono">Longitude</label>
                  <input
                    type="number"
                    step="0.00001"
                    required
                    value={branchLng}
                    onChange={(e) => setBranchLng(Number(e.target.value))}
                    className="form-input"
                    style={{ paddingLeft: "1rem", fontFamily: "monospace" }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label font-mono">Latitude</label>
                  <input
                    type="number"
                    step="0.00001"
                    required
                    value={branchLat}
                    onChange={(e) => setBranchLat(Number(e.target.value))}
                    className="form-input"
                    style={{ paddingLeft: "1rem", fontFamily: "monospace" }}
                  />
                </div>
              </div>

              <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
                <button type="button" onClick={() => setIsBranchModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Apply Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
