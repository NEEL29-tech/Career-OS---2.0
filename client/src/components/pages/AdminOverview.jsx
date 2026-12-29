function AdminOverview() {
  const stats = [
    {
      title: "Total Users",
      value: "0",
      description: "Registered platform users",
      icon: "👥",
    },
    {
      title: "Students",
      value: "0",
      description: "Enrolled learners",
      icon: "🎓",
    },
    {
      title: "Faculty",
      value: "0",
      description: "Active instructors",
      icon: "👨‍🏫",
    },
    {
      title: "Active Users",
      value: "0",
      description: "Currently active accounts",
      icon: "📈",
    },
  ];

  return (
    <div className="overview-page">
      <div className="overview-heading">
        <div>
          <h1>Overview</h1>
          <p>Here's what's happening on your CareerOS platform.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className="stat-card-top">
              <span>{stat.title}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>

            <h2>{stat.value}</h2>
            <p>{stat.description}</p>
          </div>
        ))}
      </div>

      <div className="overview-section">
        <h2>Platform Activity</h2>
        <p>Your platform activity and analytics will appear here.</p>
      </div>
    </div>
  );
}

export default AdminOverview;