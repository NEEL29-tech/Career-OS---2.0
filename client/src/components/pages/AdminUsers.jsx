import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getUsers } from "../services/authService";

function AdminUsers() {
  const { accessToken } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    if (!accessToken) return;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getUsers(accessToken, {
          page: 1,
          limit: 10,
          search: debouncedSearch,
          ...(roleFilter !== "all" && { role: roleFilter }),
        });
        setUsers(data.users);
      } catch (err) {
        setError(err.message || "Unable to fetch users.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [accessToken, debouncedSearch, roleFilter]);

  return (
    <div className="users-page">
      <div className="users-heading">
        <div>
          <h1>User Management</h1>
          <p>Manage all registered CareerOS users.</p>
        </div>
      </div>

      {loading && <p>Loading users...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <div className="users-table-container">
          <div className="users-table-controls">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="faculty">Faculty</option>
              <option value="student">Student</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>

                  <td>
                    <span className={`role-badge ${user.role}`}>
                      {user.role}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${user.isActive ? "active" : "inactive"}`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    {new Date(user.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && <p>No users found.</p>}
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
