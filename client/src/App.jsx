import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./components/pages/Login";
import Register from "./components/pages/Register";
import AdminOverview from "./components/pages/AdminOverview";
import UserManagement from "./components/pages/UserManagement";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";

function App() {
  return (
    <Routes>
      {/* Default Route */}
      <Route path="/" element={<Navigate to="/register" replace />} />

      {/* Authentication Routes */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<UserManagement />} />
        </Route>
      </Route>

      {/* Temporary Faculty and Student Routes */}
      <Route
        path="/faculty"
        element={<div>Faculty Dashboard Coming Soon</div>}
      />

      <Route
        path="/student"
        element={<div>Student Dashboard Coming Soon</div>}
      />

      {/* 404 / Unknown Routes */}
      <Route path="*" element={<Navigate to="/register" replace />} />
    </Routes>
  );
}

export default App;
