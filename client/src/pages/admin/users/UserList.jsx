import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import Header from "../../../components/adminDashboard/Header";
import SearchItem from "../../../components/SearchItem";
import PaginationFooter from "../../../utils/PaginationFooter";

const PAGE_SIZE = 8;

const UserList = () => {
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [cities, setCities] = useState([]);
  const [townships, setTownships] = useState([]);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const fetchCities = async () => {
      try {
        const response = await fetch("/api/locations/cities", { signal: controller.signal });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Failed to load cities.");
        setCities(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Failed to load cities.");
      }
    };
    fetchCities();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!editingUser?.cityId) {
      setTownships([]);
      return;
    }
    const controller = new AbortController();
    const fetchTownships = async () => {
      try {
        const response = await fetch(`/api/locations/cities/${editingUser.cityId}/townships`, { signal: controller.signal });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Failed to load townships.");
        setTownships(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Failed to load townships.");
      }
    };
    fetchTownships();
    return () => controller.abort();
  }, [editingUser?.cityId]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
          search,
        });
        const token = sessionStorage.getItem("token");
        const response = await fetch(`/api/users?${params.toString()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setError(data.message || "Failed to load users.");
          return;
        }

        const list = Array.isArray(data.users) ? data.users : data.data || [];
        const total = data.pagination?.totalUsers ?? data.total ?? data.totalUsers ?? list.length;
        const pages = data.pagination?.totalPages ?? data.totalPages ?? Math.max(1, Math.ceil(total / PAGE_SIZE));
        setUsers(list);
        setTotalItems(total);
        setTotalPages(pages);
      } catch (err) {
        if (err.name !== "AbortError") setError("Unable to reach the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
    return () => controller.abort();
  }, [currentPage, search, refreshKey]);

  const authHeaders = () => {
    const token = sessionStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleDelete = async (user) => {
    setDeletingUser(user);
  };

  const confirmDelete = async () => {
    if (!deletingUser) return;
    setError("");
    try {
      const response = await fetch(`/api/users/${deletingUser.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message || "Failed to delete user.");
        return;
      }
      setDeletingUser(null);
      setRefreshKey((key) => key + 1);
    } catch {
      setError("Unable to reach the server.");
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingUser.name,
          email: editingUser.email,
          phone: editingUser.phone,
          townshipId: Number(editingUser.townshipId),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message || "Failed to update user.");
        return;
      }
      setEditingUser(null);
      setRefreshKey((key) => key + 1);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE;
  const lastIndex = Math.min(startIndex + users.length, totalItems);

  return (
    <div className="flex min-h-[80vh] flex-col justify-between gap-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 lg:p-8">
      <div className="space-y-4 md:space-y-5">
        <Header title="User List" role="Add New User" createUrl="/createUser" />
        {location.state?.notice && (
          <p role="status" className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {location.state.notice}
          </p>
        )}
        <div className="text-[13px]">
          <SearchItem value={searchInput} onChange={setSearchInput} placeholder="Search users..." />
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-[13px] leading-5">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-[0.06em] text-gray-500">
                <th className="px-4 py-3 md:px-5">Name</th>
                <th className="px-4 py-3 md:px-5">Email</th>
                <th className="px-4 py-3 md:px-5">Phone Number</th>
                <th className="px-4 py-3 md:px-5">Address</th>
                <th className="w-[108px] whitespace-nowrap px-3 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No users found.</td></tr>
              ) : users.map((user) => (
                <tr key={user.id ?? user.email} className="transition-colors hover:bg-gray-50/90">
                  <td className="px-4 py-3.5 text-[13px] leading-5 font-medium text-gray-900 md:px-5">{user.name}</td>
                  <td className="px-4 py-3.5 text-[13px] leading-5 text-gray-600 md:px-5">{user.email}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[13px] leading-5 tabular-nums text-gray-600 md:px-5">{user.phone}</td>
                  <td className="px-4 py-3.5 text-[13px] leading-5 text-gray-600 md:px-5">
                    {[user.township?.name, user.township?.city?.name].filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...user, cityId: user.township?.cityId ?? "" })}
                        aria-label={`Edit ${user.name}`}
                        title="Edit user"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-100 text-sky-800 shadow-sm transition hover:border-sky-400 hover:bg-sky-600 
                        hover:text-white
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1"
                      >
                        <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user)}
                        aria-label={`Delete ${user.name}`}
                        title="Delete user"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-100 text-red-800 shadow-sm transition 
                        hover:border-red-300 hover:bg-red-600 
                        hover:text-white
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-1"
                      >
                        <FiTrash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PaginationFooter
        currentPage={currentPage}
        totalPages={totalPages}
        startIndex={startIndex}
        lastIndex={lastIndex}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
      />

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdate} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-gray-800">Edit user</h3>
            {[["name", "Name", "text"], ["email", "Email", "email"], ["phone", "Phone number", "tel"]].map(([field, label, type]) => (
              <label key={field} className="block text-[13px] font-medium text-gray-700">
                {label}
                <input
                  type={type}
                  required
                  value={editingUser[field] ?? ""}
                  onChange={(event) => setEditingUser((user) => ({ ...user, [field]: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-[13px] font-normal outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </label>
            ))}
            <label className="block text-[13px] font-medium text-gray-700">City
              <select required value={editingUser.cityId ?? ""} onChange={(event) => setEditingUser((user) => ({ ...user, cityId: event.target.value, townshipId: "" }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                <option value="">Select city</option>
                {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium text-gray-700">Township
              <select required disabled={!editingUser.cityId} value={editingUser.townshipId ?? ""} onChange={(event) => setEditingUser((user) => ({ ...user, townshipId: event.target.value }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                <option value="">{editingUser.cityId ? "Select township" : "Select city first"}</option>
                {townships.map((township) => <option key={township.id} value={township.id}>{township.name}</option>)}
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingUser(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-[13px]">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-sky-600 px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        </div>
      )}
      {deletingUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-user-title" className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 id="delete-user-title" className="text-lg font-semibold text-gray-900">Delete user?</h3>
            <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete {deletingUser.name}? This cannot be undone.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => { setDeletingUser(null); setError(""); }} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
