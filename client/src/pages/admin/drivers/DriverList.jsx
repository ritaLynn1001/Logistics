import { useEffect, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import Header from "../../../components/adminDashboard/Header.jsx";
import SearchItem from "../../../components/SearchItem.jsx";
import PaginationFooter from "../../../utils/PaginationFooter.jsx";

const PAGE_SIZE = 8;

const DriverList = () => {
  const [drivers, setDrivers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingDriver, setEditingDriver] = useState(null);
  const [deletingDriver, setDeletingDriver] = useState(null);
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
    if (!editingDriver?.cityId) {
      setTownships([]);
      return;
    }
    const controller = new AbortController();
    const fetchTownships = async () => {
      try {
        const response = await fetch(`/api/locations/cities/${editingDriver.cityId}/townships`, { signal: controller.signal });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Failed to load townships.");
        setTownships(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Failed to load townships.");
      }
    };
    fetchTownships();
    return () => controller.abort();
  }, [editingDriver?.cityId]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDrivers = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
          search,
        });
        const token = sessionStorage.getItem("token");
        const response = await fetch(`/api/drivers?${params.toString()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          setError(result.message || "Failed to load drivers.");
          return;
        }

        const list = Array.isArray(result.data) ? result.data : [];
        const total = result.pagination?.total ?? list.length;
        setDrivers(list);
        setTotalItems(total);
        setTotalPages(Math.max(1, result.pagination?.totalPages ?? Math.ceil(total / PAGE_SIZE)));
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError("Unable to reach the server.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchDrivers();
    return () => controller.abort();
  }, [currentPage, refreshKey, search]);

  const authHeaders = () => {
    const token = sessionStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleDelete = async (driver) => {
    setDeletingDriver(driver);
  };

  const confirmDelete = async () => {
    if (!deletingDriver) return;
    setError("");
    try {
      const response = await fetch(`/api/drivers/${deletingDriver.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(result.message || "Failed to delete driver.");
        return;
      }

      setDeletingDriver(null);
      if (drivers.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        setRefreshKey((key) => key + 1);
      }
    } catch {
      setError("Unable to reach the server.");
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/drivers/${editingDriver.id}`, {
        method: "PUT",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingDriver.name,
          email: editingDriver.email,
          phone: editingDriver.phone,
          vehicleNo: editingDriver.vehicleNo,
          townshipId: Number(editingDriver.townshipId),
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(result.message || "Failed to update driver.");
        return;
      }

      setEditingDriver(null);
      setRefreshKey((key) => key + 1);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * PAGE_SIZE;
  const lastIndex = Math.min(startIndex + drivers.length, totalItems);

  return (
    <div className="flex min-h-[80vh] flex-col justify-between gap-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6 lg:p-8">
      <div className="space-y-4 md:space-y-5">
        <Header title="Manage Drivers" role="Add New Driver" createUrl="/createDriver" />
        <div className="text-[13px]">
          <SearchItem value={searchInput} onChange={setSearchInput} placeholder="Search drivers..." />
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full min-w-[980px] border-collapse text-left text-[13px] leading-5">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-[0.06em] text-gray-500">
                <th className="px-4 py-3">Driver Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone Number</th>
                <th className="px-4 py-3">Township</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Vehicle Number</th>
                <th className="px-3 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading drivers...</td></tr>
              ) : drivers.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No drivers found.</td></tr>
              ) : drivers.map((driver) => {
                const status = String(driver.status ?? "").toLowerCase();
                return (
                  <tr key={driver.id} className="transition-colors hover:bg-gray-50/90">
                    <td className="px-4 py-3.5 font-medium text-gray-900">{driver.name}</td>
                    <td className="px-4 py-3.5 text-gray-600">{driver.email}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">{driver.phone}</td>
                    <td className="px-4 py-3.5 text-gray-600">{driver.township?.name ?? "—"}</td>
                    <td className="px-4 py-3.5 text-gray-600">{driver.township?.city?.name ?? "—"}</td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-md px-2 py-1 font-semibold ${status === "active" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {status || "unknown"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-600">{driver.vehicleNo}</td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingDriver({ ...driver, cityId: driver.township?.cityId ?? "" })}
                          aria-label={`Edit ${driver.name}`}
                          title="Edit driver"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-100 text-sky-800 shadow-sm transition hover:border-sky-400 hover:bg-sky-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1"
                        >
                          <FiEdit2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(driver)}
                          aria-label={`Delete ${driver.name}`}
                          title="Delete driver"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-100 text-red-800 shadow-sm transition hover:border-red-300 hover:bg-red-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-1"
                        >
                          <FiTrash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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

      {editingDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdate} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-gray-800">Edit driver</h3>
            {[
              ["name", "Name", "text"],
              ["email", "Email", "email"],
              ["phone", "Phone number", "tel"],
              ["vehicleNo", "Vehicle number", "text"],
            ].map(([field, label, type]) => (
              <label key={field} className="block text-[13px] font-medium text-gray-700">
                {label}
                <input
                  type={type}
                  required
                  value={editingDriver[field] ?? ""}
                  onChange={(event) => setEditingDriver((driver) => ({ ...driver, [field]: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-[13px] font-normal outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </label>
            ))}
            <label className="block text-[13px] font-medium text-gray-700">City
              <select required value={editingDriver.cityId ?? ""} onChange={(event) => setEditingDriver((driver) => ({ ...driver, cityId: event.target.value, townshipId: "" }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                <option value="">Select city</option>
                {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium text-gray-700">Township
              <select required disabled={!editingDriver.cityId} value={editingDriver.townshipId ?? ""} onChange={(event) => setEditingDriver((driver) => ({ ...driver, townshipId: event.target.value }))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-normal">
                <option value="">{editingDriver.cityId ? "Select township" : "Select city first"}</option>
                {townships.map((township) => <option key={township.id} value={township.id}>{township.name}</option>)}
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingDriver(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-[13px]">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-sky-600 px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60">
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
      {deletingDriver && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-driver-title" className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 id="delete-driver-title" className="text-lg font-semibold text-gray-900">Delete driver?</h3>
            <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete {deletingDriver.name}? This cannot be undone.</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => { setDeletingDriver(null); setError(""); }} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverList;
