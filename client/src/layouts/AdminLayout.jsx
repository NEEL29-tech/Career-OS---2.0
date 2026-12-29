import "../styles/admin-dashboard.css";
import { Outlet } from "react-router-dom";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        {/* Sidebar will go here */}
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          {/* Topbar will go here */}
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;