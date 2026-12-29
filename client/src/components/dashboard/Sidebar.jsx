import { NavLink } from "react-router-dom";

function Sidebar() {
  const navItems = [
    { name: "Overview", path: "/admin" },
    { name: "User Management", path: "/admin/users" },
    { name: "Content Management", path: "/admin/content" },
    { name: "Analytics", path: "/admin/analytics" },
    { name: "Settings", path: "/admin/settings" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>CareerOS</h2>
        <span>ADMIN PANEL</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;