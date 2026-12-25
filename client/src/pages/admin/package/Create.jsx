import { useCallback, useEffect, useState } from "react";
import PackageForm from "./PackageForm";
import Preview from "./Preview";

const INITIAL_PACKAGE_INFO = {
  senderId: "",
  receiverId: "",
  packageType: "",
  weight: "",
};

const PACKAGE_TYPES = ["Document", "Parcel", "Fragile", "Electronics", "Food", "Other"];

const Create = () => {
  const [packageInfo, setPackageInfo] = useState(INITIAL_PACKAGE_INFO);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedPackage, setSubmittedPackage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const token = sessionStorage.getItem("token");
        const response = await fetch("/api/users?page=1&limit=100", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Could not load users.");
        setUsers(Array.isArray(result.data) ? result.data : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message || "Could not load users.");
      } finally {
        if (!controller.signal.aborted) setLoadingUsers(false);
      }
    };
    fetchUsers();
    return () => controller.abort();
  }, []);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setPackageInfo((previous) => ({ ...previous, [name]: value }));
  }, []);

  const handleSelectType = useCallback((selectedType) => {
    setPackageInfo((previous) => ({ ...previous, packageType: selectedType }));
  }, []);

  const resetData = useCallback(() => {
    setPackageInfo(INITIAL_PACKAGE_INFO);
    setSubmittedPackage(null);
    setError("");
  }, []);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("/api/packages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          senderId: Number(packageInfo.senderId),
          receiverId: Number(packageInfo.receiverId),
          packageType: packageInfo.packageType,
          weight: Number(packageInfo.weight),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Failed to create package.");

      const created = result.data;
      setSubmittedPackage({
        packageId: created.trackingId,
        qrToken: created.qrToken,
        senderName: created.sender?.name ?? "",
        receiverName: created.receiver?.name ?? "",
        type: created.packageType,
        weight: created.weight,
        status: created.status === "PENDING" ? "Pending" : created.status,
      });
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }, [packageInfo]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-center gap-6 lg:flex-row">
        <div className="w-full max-w-[480px] lg:w-1/2">
          {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <PackageForm
            packageInfo={packageInfo}
            packageTypes={PACKAGE_TYPES}
            users={users}
            loadingUsers={loadingUsers}
            submitting={submitting}
            onChange={handleChange}
            onSelectType={handleSelectType}
            onReset={resetData}
            onSubmit={handleSubmit}
          />
        </div>
        {submittedPackage && (
          <div className="w-full max-w-[480px] animate-fade-in lg:w-1/2">
            <Preview packageInfo={submittedPackage} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Create;
