
const express = require("express");
const router = express.Router();
const validateOrigin = require("../middleware/validateOrigin");
const {registerStudent, loginStudent, refreshAccessToken, logout, getMe,changePassword} = require("../controllers/authController")

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

console.log({
    validateOrigin: typeof validateOrigin,
    refreshAccessToken: typeof refreshAccessToken,
    logout: typeof logout,
    registerStudent: typeof registerStudent,
    loginStudent: typeof loginStudent
});
// Public routes
router.post("/register", registerStudent);
router.post("/login", loginStudent);
router.post("/refresh", validateOrigin,refreshAccessToken);
router.post("/logout",validateOrigin, logout);

// Protected routes
router.get("/me", protect, getMe);

router.get(
    "/admin-test",
    protect,
    authorizeRoles("admin"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Admin! Access Granted"
        });
    }
);
router.patch(
    "/change-password",
    protect,
    changePassword
);

module.exports = router;
