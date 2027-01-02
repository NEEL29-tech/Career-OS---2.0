
const User = require("../models/User");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const RefreshToken = require("../models/RefreshToken");

// ==========================================
// 1. GET ALL USERS
// ==========================================
const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    const filter = {};

    // Search by name or email
    if (req.query.search) {
      const search = req.query.search.trim();

      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Filter by role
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

    // Filter by account status
    if (req.query.isActive !== undefined) {
      if (!["true", "false"].includes(req.query.isActive)) {
        return res.status(400).json({
          success: false,
          message: "Invalid account status filter.",
        });
      }

      filter.isActive = req.query.isActive === "true";
    }

    // Fetch users and total count
    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("name email role isActive lastLoginAt lastActiveAt createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalUsers / limit);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ==========================================
// 2. GET USER BY ID
// ==========================================
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id)
      .select("name email role isActive lastLoginAt lastActiveAt createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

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

// ==========================================
// 3. CREATE FACULTY
// ==========================================
const createFaculty = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash temporary password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create faculty account
    const faculty = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "faculty",
    });

    return res.status(201).json({
      success: true,
      message: "Faculty account created successfully.",
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        role: faculty.role,
        isActive: faculty.isActive,
        createdAt: faculty.createdAt,
      },
    });
  } catch (error) {
    console.error("Create faculty error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ==========================================
// 4. UPDATE FACULTY ACCOUNT STATUS
// ==========================================
const updateFacultyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Validate faculty ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid faculty ID.",
      });
    }

    // Validate status
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    // Find faculty account
    const faculty = await User.findOne({
      _id: id,
      role: "faculty",
    });

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty account not found.",
      });
    }

    // Update account status
    faculty.isActive = isActive;
    await faculty.save();

    // Revoke all active refresh tokens when deactivating
    if (!isActive) {
      await RefreshToken.updateMany(
        {
          user: faculty._id,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        }
      );
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Faculty account activated successfully."
        : "Faculty account deactivated successfully.",
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        role: faculty.role,
        isActive: faculty.isActive,
      },
    });
  } catch (error) {
    console.error("Update faculty status error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
  getAllUsers,
  getUserById,
  createFaculty,
  updateFacultyStatus,
};
