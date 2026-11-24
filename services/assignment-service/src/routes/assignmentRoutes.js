const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
    createAssignment,
    getMyAssignments,
    acceptAssignment,
    startAssignment,
    completeAssignment
} = require("../controllers/assignmentController");

// Staff views only their own assignments
router.get(
    "/my",
    protect,
    authorizeRoles("STAFF"),
    getMyAssignments
);

// Warden/Admin creates an assignment
router.post(
    "/",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    createAssignment
);

// Staff accepts an assignment
router.patch(
    "/:assignmentId/accept",
    protect,
    authorizeRoles("STAFF"),
    acceptAssignment
);

// Staff starts working
router.patch(
    "/:assignmentId/start",
    protect,
    authorizeRoles("STAFF"),
    startAssignment
);

// Staff completes the work
router.patch(
    "/:assignmentId/complete",
    protect,
    authorizeRoles("STAFF"),
    completeAssignment
);

module.exports = router;