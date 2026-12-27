import { useEffect, useState } from "react";
import profileFallback from "../../../assets/profile.png";

const AdminProfile = () => {
  const [form, setForm] = useState({ name: "", email: "", profileImage: "", currentPassword: "", newPassword: "" });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageVersion, setImageVersion] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }
    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  useEffect(() => {
    const controller = new AbortController();
    const loadProfile = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const response = await fetch("/api/admin/me", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Could not load admin profile.");
        setForm((current) => ({ ...current, ...result.data, profileImage: result.data.profileImage ?? "" }));
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Could not load admin profile.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadProfile();
    return () => controller.abort();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("/api/admin/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          ...(form.currentPassword || form.newPassword
            ? { currentPassword: form.currentPassword, newPassword: form.newPassword }
            : {}),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save admin profile.");
      setForm((current) => ({ ...current, ...result.data, profileImage: result.data.profileImage ?? "", currentPassword: "", newPassword: "" }));
      sessionStorage.setItem("adminEmail", result.data.email);

      if (selectedImage) {
        const imageResponse = await fetch("/api/admin/me/profile-image", {
          method: "PUT",
          headers: {
            "Content-Type": selectedImage.type,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: selectedImage,
        });
        const imageResult = await imageResponse.json().catch(() => ({}));
        if (!imageResponse.ok) throw new Error(imageResult.message || "Profile details saved, but the photo upload failed.");
        setForm((current) => ({ ...current, ...imageResult.data, currentPassword: "", newPassword: "" }));
        setSelectedImage(null);
        setImageVersion(Date.now());
      }

      window.dispatchEvent(new Event("admin-profile-updated"));
      setNotice("Profile updated successfully.");
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100";

  return (
    <section className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Admin Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Update your account details and profile photo.</p>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading profile...</p> : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-4 rounded-lg bg-slate-50 p-4">
            <img src={imagePreview || (form.profileImage ? `/${form.profileImage}?v=${imageVersion}` : profileFallback)} alt="Admin profile" className="h-16 w-16 rounded-full border border-gray-200 bg-white object-cover" onError={(event) => { event.currentTarget.src = profileFallback; }} />
            <div>
              <p className="font-medium text-gray-800">{form.name || "Admin"}</p>
              <p className="text-sm text-gray-500">{form.email}</p>
            </div>
          </div>

          <label className="block text-sm font-medium text-gray-700">Name
            <input className={inputClass} name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label className="block text-sm font-medium text-gray-700">Email
            <input className={inputClass} type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label className="block text-sm font-medium text-gray-700">Profile photo
            <input className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-sky-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-sky-700`} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              if (file && file.size > 5 * 1024 * 1024) {
                setError("Profile image must be 5 MB or smaller.");
                event.target.value = "";
                return;
              }
              setError("");
              setSelectedImage(file);
            }} />
            <span className="mt-1 block text-xs font-normal text-gray-500">JPG, PNG, or WebP · 5 MB max</span>
          </label>

          <div className="border-t border-gray-200 pt-5">
            <h2 className="text-sm font-semibold text-gray-800">Change password (optional)</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700">Current password
                <input className={inputClass} type="password" name="currentPassword" value={form.currentPassword} onChange={handleChange} autoComplete="current-password" />
              </label>
              <label className="block text-sm font-medium text-gray-700">New password
                <input className={inputClass} type="password" name="newPassword" value={form.newPassword} onChange={handleChange} minLength={8} autoComplete="new-password" />
              </label>
            </div>
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-4">
            <button type="submit" disabled={saving} className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
          </div>
        </form>
      )}
    </section>
  );
};

export default AdminProfile;
