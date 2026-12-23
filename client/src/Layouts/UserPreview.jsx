import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/userDashboard/Sidebar";
import TopNavbar from "../components/userDashboard/TopNavbar";

export default function UserPreview() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleToggleSidebar = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-800">
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopNavbar onToggleSidebar={handleToggleSidebar} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {/* Active tab UI (Pending, Delivered, Received, History, Profile) renders here */}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
