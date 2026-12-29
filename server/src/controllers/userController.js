const User = require("../models/User");
const mongoose = require("mongoose");
const getAllUsers = async (req, res) => {
  try {
    // 1. Get pagination values
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    // 2. Calculate how many users to skip
    const skip = (page - 1) * limit;

    // 3. Build search filter
    const filter = {};

    if (req.query.search) {
      const search = req.query.search.trim();

      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // 4. Filter by role
    if (req.query.role) {
      const allowedRoles = ["admin", "faculty", "student"];

      if (!allowedRoles.includes(req.query.role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role filter.",
        });
      }

      filter.role = req.query.role;
    }
    // 5. Filter by account status
if (req.query.isActive !== undefined) {
    if (!["true", "false"].includes(req.query.isActive)) {
        return res.status(400).json({
            success: false,
            message: "Invalid account status filter."
        });
    }

    filter.isActive = req.query.isActive === "true";
}
// 6. Fetch users and total count
const [users, totalUsers] = await Promise.all([
    User.find(filter)
        .select("name email role isActive lastLoginAt lastActiveAt createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

    User.countDocuments(filter)
]);// 7. Calculate pagination details
const totalPages = Math.ceil(totalUsers / limit);

// 8. Send response
return res.status(200).json({
    success: true,
    users,
    pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
    }
});
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
const getUserById = async (req, res) => {
  try {
    // 1. Get user ID from URL
    const { id } = req.params;

    // 2. Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    // 3. Find user by ID
    const user = await User.findById(id)
      .select("name email role isActive lastLoginAt lastActiveAt createdAt")
      .lean();

    // 4. Check whether user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // 5. Send user details
    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get user by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
module.exports = { getAllUsers ,getUserById };
