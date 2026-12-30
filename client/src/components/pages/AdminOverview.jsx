
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getUsers } from "../services/authService";

function AdminOverview() {
  const { accessToken } = useAuth();

  const [stats, setStats] = useState({
    totalUsers: 0,
    students: 0,
    faculty: 0,
    activeUsers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!accessToken) return;

    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const [all, students, faculty, active] = await Promise.all([
          getUsers(accessToken, { limit: 1 }),
          getUsers(accessToken, { role: "student", limit: 1 }),
          getUsers(accessToken, { role: "faculty", limit: 1 }),
          getUsers(accessToken, { isActive: "true", limit: 1 }),
        ]);

        setStats({
          totalUsers: all.pagination.totalUsers,
          students: students.pagination.totalUsers,
          faculty: faculty.pagination.totalUsers,
          activeUsers: active.pagination.totalUsers,
        });
      } catch (err) {
        setError(err.message || "Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [accessToken]);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "Registered platform users",
      icon: "👥",
    },
    {
      title: "Students",
      value: stats.students,
      description: "Enrolled learners",
      icon: "🎓",
    },
    {
      title: "Faculty",
      value: stats.faculty,
      description: "Active instructors",
      icon: "👨‍🏫",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      description: "Active accounts",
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

      {error && <p className="dashboard-error">{error}</p>}

      <div className="stats-grid">
        {statCards.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className="stat-card-top">
              <span>{stat.title}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>

            <h2>{loading ? "..." : stat.value}</h2>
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
