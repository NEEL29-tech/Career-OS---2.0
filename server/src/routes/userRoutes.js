const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
    getAllUsers,
    getUserById,
    createFaculty,
    updateFacultyStatus
} = require("../controllers/userController");

// All routes below require authentication and Admin role
router.use(protect, authorizeRoles("admin"));

router.get("/", getAllUsers);
router.post("/faculty", createFaculty);
router.get("/:id", getUserById);
router.patch(
    "/faculty/:id/status",
    updateFacultyStatus
);
module.exports = router;