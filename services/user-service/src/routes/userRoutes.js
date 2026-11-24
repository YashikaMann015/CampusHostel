
const express = require("express");
const router = express.Router();

const verifyInternalService = require("../middleware/verifyInternalService");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
    getProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    verifyStaff,
    getAllStaff
} = require("../controllers/userController");

// Create user profile
router.post("/profile", protect, createProfile);

// Get user profile
router.get("/profile", protect, getProfile);

// Update user profile
router.put("/profile", protect, updateProfile);

// Delete user profile (Warden/Admin only)
router.delete(
    "/profile/:profileId",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    deleteProfile
);

// IMPORTANT: Keep this route BEFORE /internal/:authUserId
router.get(
    "/internal/staff",
    verifyInternalService,
    getAllStaff
);

// Verify one staff member
router.get(
    "/internal/:authUserId",
    verifyInternalService,
    verifyStaff
);

// Get all staff members (Warden/Admin only)
router.get(
    "/staff",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    getAllStaff
);

module.exports = router;
