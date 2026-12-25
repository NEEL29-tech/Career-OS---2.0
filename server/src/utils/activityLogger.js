const UserActivity = require("../models/UserActivity");

const logUserActivity = async ({
  userId = null,
  action,
  success,
  req,
}) => {
  try {
    await UserActivity.create({
      user: userId,
      action,
      success,
      ipAddress: req.ip || null,
      userAgent: req.get("user-agent") || null,
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};

module.exports = logUserActivity;