import { useEffect, useMemo, useState } from "react";
import { Search, Package as PackageIcon, Truck, ArrowRight } from "lucide-react";

const statusLabel = (status) => ({ PENDING: "Pending", DELIVERY: "Delivering", RECEIVED: "Received" }[status] ?? status);

const Manage = () => {
  const [packages, setPackages] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [cities, setCities] = useState([]);
  const [townships, setTownships] = useState([]);
  const [selectedCityId, setSelectedCityId] = useState("");
  const [selectedTownshipId, setSelectedTownshipId] = useState("");
  const [selectedPackageIds, setSelectedPackageIds] = useState([]);
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [packageSearch, setPackageSearch] = useState("");
  const [driverSearch, setDriverSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const token = sessionStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [packageResponse, driverResponse, cityResponse] = await Promise.all([
        fetch("/api/packages?page=1&limit=100", { headers }),
        fetch("/api/drivers?page=1&limit=100", { headers }),
        fetch("/api/locations/cities", { headers }),
      ]);
      const [packageResult, driverResult, cityResult] = await Promise.all([
        packageResponse.json().catch(() => ({})),
        driverResponse.json().catch(() => ({})),
        cityResponse.json().catch(() => ({})),
      ]);
      if (!packageResponse.ok) throw new Error(packageResult.message || "Could not load packages.");
      if (!driverResponse.ok) throw new Error(driverResult.message || "Could not load drivers.");
      if (!cityResponse.ok) throw new Error(cityResult.message || "Could not load cities.");

      const packageRows = Array.isArray(packageResult.data) ? packageResult.data : [];
      setPackages(packageRows);
      setDrivers(Array.isArray(driverResult.data) ? driverResult.data : []);
      setCities(Array.isArray(cityResult.data) ? cityResult.data : []);

      const firstPending = packageRows.find((item) => item.status === "PENDING");
      if (firstPending) {
        const destinationCityId = String(firstPending.receiver?.township?.city?.id ?? "");
        const destinationTownshipId = String(firstPending.receiver?.township?.id ?? "");
        setSelectedCityId((current) => current || destinationCityId);
        setSelectedTownshipId((current) => current || destinationTownshipId);
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedCityId) {
      setTownships([]);
      return;
    }
    const controller = new AbortController();
    const fetchTownships = async () => {
      try {
        const response = await fetch(`/api/locations/cities/${selectedCityId}/townships`, { signal: controller.signal });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Could not load townships.");
        setTownships(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Could not load townships.");
      }
    };
    fetchTownships();
    return () => controller.abort();
  }, [selectedCityId]);

  const pendingPackages = useMemo(() => packages.filter((item) => {
    const destinationTownshipId = String(item.receiver?.township?.id ?? "");
    const text = `${item.trackingId} ${item.receiver?.name ?? ""} ${item.sender?.name ?? ""}`.toLowerCase();
    return item.status === "PENDING" && destinationTownshipId === selectedTownshipId && text.includes(packageSearch.toLowerCase());
  }), [packages, selectedTownshipId, packageSearch]);

  const activeDrivers = useMemo(() => drivers.filter((driver) => {
    const text = `${driver.name} ${driver.phone} ${driver.id}`.toLowerCase();
    return driver.status === "ACTIVE" && String(driver.townshipId) === selectedTownshipId && text.includes(driverSearch.toLowerCase());
  }), [drivers, selectedTownshipId, driverSearch]);

  const selectedPackages = packages.filter((item) => item.status === "PENDING"
    && String(item.receiver?.township?.id ?? "") === selectedTownshipId
    && selectedPackageIds.includes(String(item.id)));
  const selectedDriver = drivers.find((item) => String(item.id) === selectedDriverId);
  const selectedTownship = townships.find((item) => String(item.id) === selectedTownshipId);
  const selectedCity = cities.find((item) => String(item.id) === selectedCityId);
  const allVisibleSelected = pendingPackages.length > 0 && pendingPackages.every((item) => selectedPackageIds.includes(String(item.id)));

  const togglePackage = (packageId) => {
    const id = String(packageId);
    setSelectedPackageIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const toggleVisiblePackages = () => {
    const visibleIds = pendingPackages.map((item) => String(item.id));
    setSelectedPackageIds((current) => allVisibleSelected
      ? current.filter((id) => !visibleIds.includes(id))
      : [...new Set([...current, ...visibleIds])]);
  };

  const assignPackages = async () => {
    if (selectedPackages.length === 0 || !selectedDriver) return;
    setAssigning(true);
    setError("");
    setNotice("");
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("/api/packages/batch-assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          driverId: Number(selectedDriver.id),
          packageIds: selectedPackages.map((item) => Number(item.id)),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not assign packages.");
      setNotice(`${result.data.length} packages assigned to ${selectedDriver.name}.`);
      setSelectedPackageIds([]);
      setSelectedDriverId("");
      await loadData();
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    } finally {
      setAssigning(false);
    }
  };

  const createdAtLabel = (value) => value
    ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : "—";

  const rowClass = (selected) => `cursor-pointer border-b border-slate-100 transition hover:bg-sky-50 ${selected ? "bg-sky-50" : "bg-white"}`;

  return (
    <div className="min-h-[80vh] bg-slate-100 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-3">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Package Delivery Management</h1>
            <p className="mt-1 text-sm text-slate-500">Assign pending packages to an active driver in the same township.</p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700">Pending packages only</span>
        </header>

        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-800">1. Select Packages (Same Township)</h2>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700">{pendingPackages.length} available · {selectedPackages.length} selected</span>
          </div>
          <div className="grid gap-3 px-5 pb-4 sm:grid-cols-[180px_220px_1fr]">
            <label className="sr-only" htmlFor="package-city">Select city</label>
            <select id="package-city" value={selectedCityId} onChange={(event) => { setSelectedCityId(event.target.value); setSelectedTownshipId(""); setSelectedPackageIds([]); setSelectedDriverId(""); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-sky-500">
              <option value="">Select city</option>
              {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
            </select>
            <label className="sr-only" htmlFor="package-township">Select township</label>
            <select id="package-township" value={selectedTownshipId} disabled={!selectedCityId} onChange={(event) => { setSelectedTownshipId(event.target.value); setSelectedPackageIds([]); setSelectedDriverId(""); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-sky-500 disabled:bg-slate-100">
              <option value="">Select township</option>
              {townships.map((township) => <option key={township.id} value={township.id}>{township.name}</option>)}
            </select>
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input value={packageSearch} onChange={(event) => setPackageSearch(event.target.value)} placeholder="Search package ID or customer..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-sky-500" />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-10 px-5 py-3"><input type="checkbox" checked={allVisibleSelected} onChange={toggleVisiblePackages} aria-label="Select all visible packages" /></th>
                  <th className="px-3 py-3">Package ID</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Destination</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Created date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">Loading packages...</td></tr> : pendingPackages.length === 0 ? <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">No pending packages found for this township.</td></tr> : pendingPackages.map((item) => {
                  const selected = selectedPackageIds.includes(String(item.id));
                  return <tr key={item.id} className={rowClass(selected)} onClick={() => togglePackage(item.id)}>
                    <td className="px-5 py-3"><input type="checkbox" checked={selected} onChange={() => togglePackage(item.id)} onClick={(event) => event.stopPropagation()} aria-label={`Select package ${item.trackingId}`} /></td>
                    <td className="px-3 py-3 font-semibold text-sky-700">{item.trackingId}</td>
                    <td className="px-3 py-3 text-slate-700">{item.receiver?.name ?? "—"}</td>
                    <td className="px-3 py-3 text-slate-600">{item.receiver?.township?.name}, {item.receiver?.township?.city?.name}</td>
                    <td className="px-3 py-3"><span className="rounded-md bg-amber-100 px-2 py-1 font-semibold text-amber-700">{statusLabel(item.status)}</span></td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-500">{createdAtLabel(item.createdAt)}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-800">2. Select Driver (Same Township, Active)</h2>
            <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-semibold text-green-700">{activeDrivers.length} active drivers</span>
          </div>
          <div className="px-5 pb-3">
            <label className="block text-[11px] font-medium text-slate-500">Delivery area</label>
            <div className="mt-1 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{selectedTownship ? `${selectedTownship.name}, ${selectedCity?.name ?? ""}` : "Select a city and township"}</div>
          </div>
          <div className="px-5 pb-4">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input value={driverSearch} onChange={(event) => setDriverSearch(event.target.value)} placeholder="Search driver name or phone..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-sky-500" />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <tr><th className="w-10 px-5 py-3"></th><th className="px-3 py-3">Driver ID</th><th className="px-3 py-3">Name</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Township</th><th className="px-3 py-3">Status</th></tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">Loading drivers...</td></tr> : activeDrivers.length === 0 ? <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">No active drivers found in this township.</td></tr> : activeDrivers.map((driver) => {
                  const selected = String(driver.id) === selectedDriverId;
                  return <tr key={driver.id} className={rowClass(selected)} onClick={() => setSelectedDriverId(String(driver.id))}>
                    <td className="px-5 py-3"><input type="radio" checked={selected} onChange={() => setSelectedDriverId(String(driver.id))} aria-label={`Select driver ${driver.name}`} /></td>
                    <td className="px-3 py-3 font-semibold text-sky-700">DLV-{String(driver.id).padStart(4, "0")}</td>
                    <td className="px-3 py-3 text-slate-700">{driver.name}</td>
                    <td className="px-3 py-3 text-slate-600">{driver.phone}</td>
                    <td className="px-3 py-3 text-slate-600">{driver.township?.name}, {driver.township?.city?.name}</td>
                    <td className="px-3 py-3"><span className="rounded-md bg-green-100 px-2 py-1 font-semibold text-green-700">Active</span></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">3. Assignment Summary</h2>
          <div className="mt-5 flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 md:max-w-[270px]">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Packages</p>
              <PackageIcon className="mt-2 h-4 w-4 text-sky-600" />
              <p className="mt-1 font-bold text-sky-700">{selectedPackages.length ? `${selectedPackages.length} selected` : "Select packages"}</p>
              <p className="mt-1 text-sm text-slate-700">{selectedPackages.slice(0, 2).map((item) => item.trackingId).join(", ")}{selectedPackages.length > 2 ? ` + ${selectedPackages.length - 2} more` : ""}</p>
              <p className="text-xs text-slate-500">{selectedTownship ? `${selectedTownship.name}, ${selectedCity?.name ?? ""}` : "—"}</p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600"><ArrowRight className="h-5 w-5" /></div>
            <div className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 md:max-w-[270px]">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Driver</p>
              <Truck className="mt-2 h-4 w-4 text-green-600" />
              <p className="mt-1 font-bold text-green-700">{selectedDriver ? `DLV-${String(selectedDriver.id).padStart(4, "0")}` : "Select a driver"}</p>
              <p className="mt-1 text-sm text-slate-700">{selectedDriver?.name ?? "—"}</p>
              <p className="text-xs text-slate-500">{selectedDriver?.phone ?? "—"} · {selectedDriver?.township?.name ?? "—"}</p>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => { setSelectedPackageIds([]); setSelectedDriverId(""); setNotice(""); setError(""); }} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200">Clear selection</button>
            <button type="button" onClick={assignPackages} disabled={selectedPackages.length === 0 || !selectedDriver || assigning} className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50">{assigning ? "Assigning..." : `Assign ${selectedPackages.length || ""} Package${selectedPackages.length === 1 ? "" : "s"}`}</button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Manage;
