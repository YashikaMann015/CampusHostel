const express = require("express");
const router = express.Router();

const {
    createNotification,
    getMyNotifications,
    markAsRead
} = require("../controllers/notificationController");

const protect = require("../middleware/authMiddleware");
const verifyInternalService = require("../middleware/verifyInternalService");

// Internal services can create notifications
router.post("/internal", verifyInternalService, createNotification);

// Logged-in users can view their own notifications
router.get("/my", protect, getMyNotifications);

// Users can mark their own notifications as read
router.patch("/:notificationId/read", protect, markAsRead);

module.exports = router;