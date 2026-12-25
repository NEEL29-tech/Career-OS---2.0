
const mongoose = require("mongoose");

const userActivitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    action: {
      type: String,
      enum: [
        "REGISTER",
        "LOGIN",
        "LOGIN_FAILED",
        "LOGOUT",
        "TOKEN_REFRESH",
      ],
      required: true,
    },

    success: {
      type: Boolean,
      required: true,
    },

    ipAddress: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

userActivitySchema.index({ user: 1, createdAt: -1 });

const UserActivity = mongoose.model(
  "UserActivity",
  userActivitySchema
);

module.exports = UserActivity;
