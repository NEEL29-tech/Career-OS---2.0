import { Navigate, Route, Routes } from "react-router-dom";
import AdminUsers from "./components/pages/AdminUsers";
import Login from "./components/pages/Login";
import Register from "./components/pages/Register";
import AdminOverview from "./components/pages/AdminOverview";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/register" replace />} />

      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
      </Route>

      {/* Temporary Faculty and Student Pages */}
      <Route
        path="/faculty"
        element={<div>Faculty Dashboard Coming Soon</div>}
      />

      <Route
        path="/student"
        element={<div>Student Dashboard Coming Soon</div>}
      />

      <Route path="*" element={<Navigate to="/register" replace />} />
    </Routes>
  );
}

export default App;