function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h2>Admin Dashboard</h2>
        <p>Manage your CareerOS platform</p>
      </div>

      <div className="topbar-profile">
        <div className="profile-avatar">A</div>

        <div className="profile-info">
          <h4>Administrator</h4>
          <span>Super Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Topbar;