import { Outlet } from "react-router-dom";
import Sidebar from "../components/adminDashboard/Sidebar";
import Topbar from "../components/adminDashboard/Topbar";

const AdminLayout = () => {
  return (
    <div className="min-h-screen grid grid-cols-[260px_1fr] bg-gray-100">
      <Sidebar />

      <div className="flex flex-col min-w-0">
        <Topbar />

        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
