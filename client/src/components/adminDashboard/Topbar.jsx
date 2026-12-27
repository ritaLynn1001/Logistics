import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import profileFallback from "../../assets/profile.png";
import { FaRegBell } from "react-icons/fa";

const Topbar = () => {
  const [admin, setAdmin] = useState({ name: "Admin", email: sessionStorage.getItem("adminEmail") || "" });
  const [imageVersion, setImageVersion] = useState(Date.now());
  const { pathname } = useLocation();

  const loadProfile = useCallback(async (signal) => {
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("/api/admin/me", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        signal,
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok) {
        setAdmin(result.data);
        setImageVersion(Date.now());
      }
    } catch (error) {
      if (error.name !== "AbortError") return;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProfile(controller.signal);
    const refreshProfile = () => loadProfile();
    window.addEventListener("admin-profile-updated", refreshProfile);
    return () => {
      controller.abort();
      window.removeEventListener("admin-profile-updated", refreshProfile);
    };
  }, [loadProfile, pathname]);

  return (
    <nav className="flex justify-between items-center bg-sky-50  p-6 shadow-sm border-t rounded-xl border-gray-200">
        <h2 className="text-gray-700 text-xl font-semibold trackingwide">Admin Dashboard</h2>
        <div className="flex justify-center items-center gap-2">
            <div className="w-10 h-10 p-2 bg-sky-100 hover:bg-sky-200 rounded-full flex items-center justify-center transition-clors cursor-pointer">
                <FaRegBell className="text-lg text-gray-700"/>
            </div>
            <Link to="/admin/profile" className="flex items-center justify-center gap-2 rounded-lg p-1 hover:bg-sky-100">
                <div>
                    <img src={admin?.profileImage ? `/${admin.profileImage}?v=${imageVersion}` : profileFallback} alt="Admin profile" className="w-10 h-10 rounded-full object-cover shadow-sm" onError={(event) => { event.currentTarget.src = profileFallback; }}/>
                </div>
            <div className="flex flex-col justify-center">
                <h3 className="text-sm text-gray-600 font-semibold">{admin?.name || "Admin"}</h3>
                <p className="text-xs text-gray-400 font-light">{admin?.email || "Super Admin"}</p>
            </div>
            </Link>
        </div>
    </nav>
  );
};

export default Topbar;
