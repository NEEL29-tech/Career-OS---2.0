import { useAuth } from "../../context/AuthContext";

function Topbar() {
  const { user } = useAuth();

  const avatarLetter = user?.email?.charAt(0).toUpperCase() || "A";

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h2>Admin Dashboard</h2>
        <p>Manage your CareerOS platform</p>
      </div>

      <div className="topbar-profile">
        <div className="profile-avatar">
          {avatarLetter}
        </div>

        <div className="profile-info">
          <h4>Admin</h4>
          <span>{user?.email}</span>
        </div>
      </div>
    </header>
  );
}

export default Topbar;