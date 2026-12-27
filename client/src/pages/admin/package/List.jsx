import { useEffect, useState } from "react";
import { FiEdit2, FiEye, FiTrash2 } from "react-icons/fi";
import Header from "../../../components/adminDashboard/Header.jsx";
import SearchItem from "../../../components/SearchItem.jsx";
import PaginationFooter from "../../../utils/PaginationFooter.jsx";
import Preview from "./Preview.jsx";

const PAGE_SIZE = 8;
const PACKAGE_TYPES = ["Document", "Parcel", "Fragile", "Electronics", "Food", "Other"];

const toPreviewPackage = (item) => ({
  packageId: item.trackingId,
  qrToken: item.qrToken,
  senderName: item.sender?.name ?? "",
  receiverName: item.receiver?.name ?? "",
  type: item.packageType,
  weight: item.weight,
  status: item.status === "PENDING" ? "Pending" : item.status === "DELIVERY" ? "Delivering" : "Received",
});

const List = () => {
  const [packages, setPackages] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingPackage, setEditingPackage] = useState(null);
  const [deletingPackage, setDeletingPackage] = useState(null);
  const [viewingPackage, setViewingPackage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchPackages = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ page: String(currentPage), limit: String(PAGE_SIZE), search });
        const token = sessionStorage.getItem("token");
        const response = await fetch(`/api/packages?${params.toString()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Failed to load packages.");
        const list = Array.isArray(result.data) ? result.data : [];
        setPackages(list);
        setTotalItems(result.pagination?.total ?? list.length);
        setTotalPages(Math.max(1, result.pagination?.totalPages ?? Math.ceil(list.length / PAGE_SIZE)));
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Unable to reach the server.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchPackages();
    return () => controller.abort();
  }, [currentPage, refreshKey, search]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUsers = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const response = await fetch("/api/users?page=1&limit=100", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (response.ok) setUsers(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError("Could not load users for package editing.");
      }
    };
    fetchUsers();
    return () => controller.abort();
  }, []);

  const authHeaders = () => {
    const token = sessionStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleDelete = async (item) => {
    setDeletingPackage(item);
  };

  const confirmDelete = async () => {
    if (!deletingPackage) return;
    setError("");
    try {
      const response = await fetch(`/api/packages/${deletingPackage.id}`, { method: "DELETE", headers: authHeaders() });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Failed to delete package.");
      setDeletingPackage(null);
      setViewingPackage(null);
      if (packages.length === 1 && currentPage > 1) setCurrentPage((page) => page - 1);
      else setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/packages/${editingPackage.id}`, {
        method: "PUT",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: Number(editingPackage.senderId),
          receiverId: Number(editingPackage.receiverId),
          packageType: editingPackage.packageType,
          weight: Number(editingPackage.weight),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Failed to update package.");
      setEditingPackage(null);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE;
  const lastIndex = Math.min(startIndex + packages.length, totalItems);

  return (
    <div className="flex min-h-[80vh] flex-col justify-between gap-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 lg:p-8">
      <div className="space-y-4 md:space-y-5">
        <Header title="Manage Packages" role="Add New Package" createUrl="/admin/package/create" />
        <div className="text-[13px]">
          <SearchItem value={searchInput} onChange={setSearchInput} placeholder="Search packages..." />
        </div>

        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full min-w-[900px] border-collapse text-left text-[13px] leading-5">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-[0.06em] text-gray-500">
                <th className="px-4 py-3">Tracking ID</th>
                <th className="px-4 py-3">Sender</th>
                <th className="px-4 py-3">Receiver</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Weight</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-3 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Loading packages...</td></tr>
              ) : packages.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No packages found.</td></tr>
              ) : packages.map((item) => {
                const status = item.status === "PENDING" ? "Pending" : item.status === "DELIVERY" ? "Delivering" : "Received";
                const statusClass = item.status === "PENDING" ? "bg-amber-100 text-amber-700" : item.status === "DELIVERY" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700";
                return (
                  <tr key={item.id} className="transition-colors hover:bg-gray-50/90">
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-sky-700">
                      <button type="button" onClick={() => setViewingPackage(item)} className="hover:underline">{item.trackingId}</button>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700">{item.sender?.name ?? "—"}</td>
                    <td className="px-4 py-3.5 text-gray-700">{item.receiver?.name ?? "—"}</td>
                    <td className="px-4 py-3.5 text-gray-600">{item.packageType}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">{Number(item.weight).toFixed(2)} kg</td>
                    <td className="px-4 py-3.5"><span className={`rounded-md px-2 py-1 font-semibold ${statusClass}`}>{status}</span></td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button type="button" onClick={() => setViewingPackage(item)} aria-label={`View ${item.trackingId}`} title="View package" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-800 shadow-sm transition hover:border-black hover:bg-black hover:text-white"><FiEye className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setEditingPackage({ ...item, senderId: item.sender?.id ?? "", receiverId: item.receiver?.id ?? "" })} aria-label={`Edit ${item.trackingId}`} title="Edit package" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-100 text-sky-800 shadow-sm transition hover:border-sky-400 hover:bg-sky-600 hover:text-white"><FiEdit2 className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleDelete(item)} aria-label={`Delete ${item.trackingId}`} title="Delete package" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-100 text-red-800 shadow-sm transition hover:border-red-300 hover:bg-red-600 hover:text-white"><FiTrash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PaginationFooter currentPage={currentPage} totalPages={totalPages} startIndex={startIndex} lastIndex={lastIndex} totalItems={totalItems} onPageChange={setCurrentPage} />

      {viewingPackage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
          onClick={() => setViewingPackage(null)}
        >
          <div className="w-full max-w-3xl rounded-xl bg-[#F8FAFC] p-4 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <Preview packageInfo={toPreviewPackage(viewingPackage)} />
          </div>
        </div>
      )}

      {editingPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdate} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-gray-800">Edit package {editingPackage.trackingId}</h3>
            <label className="block text-[13px] font-medium text-gray-700">Sender
              <select required value={editingPackage.senderId} onChange={(event) => setEditingPackage((item) => ({ ...item, senderId: event.target.value }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                <option value="">Select sender</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name} ({user.email})</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium text-gray-700">Receiver
              <select required value={editingPackage.receiverId} onChange={(event) => setEditingPackage((item) => ({ ...item, receiverId: event.target.value }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                <option value="">Select receiver</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name} ({user.email})</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium text-gray-700">Package type
              <select required value={editingPackage.packageType} onChange={(event) => setEditingPackage((item) => ({ ...item, packageType: event.target.value }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                {PACKAGE_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium text-gray-700">Weight (kg)
              <input type="number" required min="0.01" step="0.01" value={editingPackage.weight} onChange={(event) => setEditingPackage((item) => ({ ...item, weight: event.target.value }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingPackage(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-[13px]">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-sky-600 px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        </div>
      )}
      {deletingPackage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-package-title" className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 id="delete-package-title" className="text-lg font-semibold text-gray-900">Delete package?</h3>
            <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete package {deletingPackage.trackingId}? This cannot be undone.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => { setDeletingPackage(null); setError(""); }} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default List;
