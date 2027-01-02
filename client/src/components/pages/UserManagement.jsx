import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getUsers } from "../services/authService";
import "../../styles/user-management.css";
function UserManagement() {
  const { accessToken } = useAuth();

  // Store users fetched from MongoDB
  const [users, setUsers] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      // Prepare API query parameters
      const params = {
        page: currentPage,
        limit: 10,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (role) {
        params.role = role;
      }

      if (status) {
        params.isActive = status;
      }

      // Fetch users from backend
      const data = await getUsers(accessToken, params);

      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || "Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (accessToken) {
      fetchUsers();
    }
  }, [accessToken, currentPage, search, role, status]);
  return (
    <div className="user-management">
      <div className="user-management-header">
        <div>
          <h1>User Management</h1>
          <p>Manage all registered CareerOS users.</p>
        </div>
      </div>
      <div className="user-filters">
        {/* Search users */}
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />

        {/* Filter by role */}
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="faculty">Faculty</option>
          <option value="student">Student</option>
        </select>

        {/* Filter by account status */}
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined Date</th>
            </tr>
          </thead>

          <tbody>
            {!loading && users.length === 0 ? (
              <tr>
                <td colSpan="5">No users found.</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="user-table-profile">
                      <div className="user-table-avatar">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <span>{user.name}</span>
                    </div>
                  </td>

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
              ))
            )}
          </tbody>
        </table>

        {pagination && (
  <div className="users-pagination">
    <p>
      Showing page {pagination.currentPage} of {pagination.totalPages}
      {" | "}
      Total Users: {pagination.totalUsers}
    </p>

    <div className="pagination-buttons">
      <button
        disabled={!pagination.hasPrevPage}
        onClick={() => setCurrentPage((prev) => prev - 1)}
      >
        Previous
      </button>

      <span>{pagination.currentPage}</span>

      <button
        disabled={!pagination.hasNextPage}
        onClick={() => setCurrentPage((prev) => prev + 1)}
      >
        Next
      </button>
    </div>
  </div>
)}
      </div>
      {loading && <p>Loading users...</p>}

      {error && <p className="dashboard-error">{error}</p>}
    </div>
  );
}
export default UserManagement;