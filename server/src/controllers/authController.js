const User = require("../models/User");

const RefreshToken = require("../models/RefreshToken");

const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} = require("../utils/tokenUtils");

const logUserActivity = require("../utils/activityLogger");

// Cookie configuration
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/v1/auth",
};

const REFRESH_TOKEN_DURATION = 7 * 24 * 60 * 60 * 1000;

// ========================================
// 1. REGISTER STUDENT
// ========================================

const registerStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate fields
    if (
      !name ||
      !email ||
      !password ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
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
        message: "Email already registered.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create student
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
    });

    // Record registration activity
    await logUserActivity({
      userId: user._id,
      action: "REGISTER",
      success: true,
      req,
    });

    return res.status(201).json({
      success: true,
      message: "Student registered successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ========================================
// 2. LOGIN
// ========================================

const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      !email ||
      !password ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user with password
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    // User does not exist
    if (!user) {
      await logUserActivity({
        action: "LOGIN_FAILED",
        success: false,
        req,
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check account status
    if (!user.isActive) {
      await logUserActivity({
        userId: user._id,
        action: "LOGIN_FAILED",
        success: false,
        req,
      });

      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      await logUserActivity({
        userId: user._id,
        action: "LOGIN_FAILED",
        success: false,
        req,
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    const tokenHash = hashRefreshToken(refreshToken);

    // Create refresh token record
    await RefreshToken.create({
      user: user._id,
      familyId: crypto.randomUUID(),
      tokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_DURATION),
    });

    // Update login timestamps
    const loginTime = new Date();

    await User.findByIdAndUpdate(user._id, {
      $set: {
        lastLoginAt: loginTime,
        lastActiveAt: loginTime,
      },
    });

    // Record successful login
    await logUserActivity({
      userId: user._id,
      action: "LOGIN",
      success: true,
      req,
    });

    // Store refresh token in HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_DURATION,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ========================================
// 3. REFRESH ACCESS TOKEN
// ========================================

const refreshAccessToken = async (req, res) => {
  let replacementToken = null;

  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not provided.",
      });
    }

    const tokenHash = hashRefreshToken(token);

    const storedToken = await RefreshToken.findOne({
      tokenHash,
    });

    if (!storedToken) {
      res.clearCookie("refreshToken", COOKIE_OPTIONS);

      return res.status(401).json({
        success: false,
        message: "Invalid refresh token.",
      });
    }

    // Detect refresh token reuse
    if (storedToken.revokedAt) {
      await RefreshToken.updateMany(
        {
          familyId: storedToken.familyId,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        },
      );

      res.clearCookie("refreshToken", COOKIE_OPTIONS);

      return res.status(401).json({
        success: false,
        message: "Refresh token reuse detected. Please log in again.",
      });
    }

    // Check expiration
    if (storedToken.expiresAt <= new Date()) {
      res.clearCookie("refreshToken", COOKIE_OPTIONS);

      return res.status(401).json({
        success: false,
        message: "Refresh token expired. Please log in again.",
      });
    }

    // Verify user
    const user = await User.findById(storedToken.user);

    if (!user || !user.isActive) {
      await RefreshToken.updateMany(
        {
          familyId: storedToken.familyId,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        },
      );

      res.clearCookie("refreshToken", COOKIE_OPTIONS);

      return res.status(401).json({
        success: false,
        message: "User not found or account inactive.",
      });
    }

    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRefreshToken);
    const now = new Date();

    // Create replacement token
    replacementToken = await RefreshToken.create({
      user: user._id,
      familyId: storedToken.familyId,
      tokenHash: newTokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_DURATION),
    });

    // Atomically revoke old token
    const revokedToken = await RefreshToken.findOneAndUpdate(
      {
        _id: storedToken._id,
        revokedAt: null,
        expiresAt: { $gt: now },
      },
      {
        $set: {
          revokedAt: now,
          replacedByTokenHash: newTokenHash,
        },
      },
      { new: true },
    );

    // Handle concurrent refresh requests
    if (!revokedToken) {
      await RefreshToken.deleteOne({
        _id: replacementToken._id,
      });

      replacementToken = null;

      return res.status(401).json({
        success: false,
        message: "Refresh token already used. Please log in again.",
      });
    }

    const accessToken = generateAccessToken(user);

    res.cookie("refreshToken", newRefreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_DURATION,
    });

    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully.",
      accessToken,
    });
  } catch (error) {
    console.error("Refresh token error:", error);

    if (replacementToken) {
      try {
        await RefreshToken.deleteOne({
          _id: replacementToken._id,
        });
      } catch (cleanupError) {
        console.error("Replacement token cleanup failed:", cleanupError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ========================================
// 4. LOGOUT
// ========================================

const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      const tokenHash = hashRefreshToken(token);

      // Find and revoke the active refresh token
      const revokedToken = await RefreshToken.findOneAndUpdate(
        {
          tokenHash,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        },
        {
          new: true,
        },
      );

      // Record logout activity only after successful revocation
      if (revokedToken) {
        await logUserActivity({
          userId: revokedToken.user,
          action: "LOGOUT",
          success: true,
          req,
        });
      }
    }

    // Clear refresh token cookie
    res.clearCookie("refreshToken", COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ========================================
// 5. GET CURRENT USER
// ========================================

const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ========================================
// 6. CHANGE PASSWORD
// ========================================

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // 1. Validate input
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    // 2. Validate new password
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters.",
      });
    }

    // 3. Find authenticated user with password
    const user = await User.findById(req.user._id).select("+password");

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found or account inactive.",
      });
    }

    // 4. Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // 5. Prevent using the same password
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    // 6. Hash and save new password
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    // 7. Revoke all existing refresh-token sessions
    await RefreshToken.updateMany(
      {
        user: user._id,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );

    // 8. Clear refresh cookie
    res.clearCookie("refreshToken", COOKIE_OPTIONS);

    // 9. Record activity
    await logUserActivity({
      userId: user._id,
      action: "PASSWORD_CHANGED",
      success: true,
      req,
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });

  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  registerStudent,
  loginStudent,
  refreshAccessToken,
  logout,
  getMe,
  changePassword
};
