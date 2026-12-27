import { Routes, Route } from "react-router-dom";
import AdminLayout from "../Layouts/AdminLayout";
import UserList from "../pages/admin/users/UserList";
import DriverList from "../pages/admin/drivers/DriverList";
import List from "../pages/admin/package/List";
import Create from "../pages/admin/package/Create";
import Manage from "../pages/admin/package/Manage";
import Settings from "../pages/admin/settings/Settings";
import AdminProfile from "../pages/admin/profile/AdminProfile";

const AdminRoute = () => {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<UserList />} />
        <Route path="users" element={<UserList />} />
        <Route path="drivers" element={<DriverList />} />
        <Route path="package">
          <Route index element={<List />} />
          <Route path="create" element={<Create />} />
          <Route path="list" element={<List />} />
          <Route path="manage" element={<Manage />} />
        </Route>
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<AdminProfile />} />
      </Route>
    </Routes>
  );
};

export default AdminRoute;
