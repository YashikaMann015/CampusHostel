
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");
const verifyInternalService = require("../middleware/verifyInternalService");

const {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaintStatus,
    assignComplaint,
    getAssignedComplaints,
    closeComplaint,
    updateAssignmentInternal,
    updateComplaintStatusInternal
} = require("../controllers/complaintController");

// ==========================================
// 1. STUDENT ROUTES
// ==========================================

// Student submits a complaint
router.post(
    "/",
    protect,
    createComplaint
);

// Student views their own complaints
router.get(
    "/my",
    protect,
    getMyComplaints
);

// Student closes their own resolved complaint
router.patch(
    "/:complaintId/close",
    protect,
    authorizeRoles("STUDENT"),
    closeComplaint
);


// ==========================================
// 2. WARDEN / ADMIN ROUTES
// ==========================================

// Warden/Admin views all complaints
router.get(
    "/",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    getAllComplaints
);

// Warden/Admin assigns complaint to staff
router.patch(
    "/:complaintId/assign",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    assignComplaint
);


// ==========================================
// 3. STAFF ROUTES
// ==========================================

// Staff views complaints assigned to them
router.get(
    "/assigned",
    protect,
    authorizeRoles("STAFF"),
    getAssignedComplaints
);

// Staff/Warden/Admin updates complaint status
router.patch(
    "/:complaintId/status",
    protect,
    authorizeRoles("STAFF", "WARDEN", "ADMIN"),
    updateComplaintStatus
);


// ==========================================
// 4. INTERNAL SERVICE ROUTES
// ==========================================

// Assignment Service updates complaint assignment
router.patch(
    "/internal/:complaintId/assignment",
    verifyInternalService,
    updateAssignmentInternal
);

// Assignment Service updates complaint status
router.patch(
    "/internal/:complaintId/status",
    verifyInternalService,
    updateComplaintStatusInternal
);

// Analytics Service fetches complaints for dashboard calculations
router.get(
    "/internal/analytics",
    verifyInternalService,
    getAllComplaints
);

module.exports = router;
