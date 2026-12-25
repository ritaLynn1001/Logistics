import AdminRoute from "./routes/AdminRoute";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import CreateUser from "./pages/CreateUser";
import CreateDriver from "./pages/CreateDriver";
import UserRoute from "./routes/UserRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/createUser" element={<CreateUser />} />
      <Route path="/createDriver" element={<CreateDriver />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/*" element={<AdminRoute />} />
      <Route path="/user/*" element={<UserRoute />} />
    </Routes>
  );
}

export default App;
