const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
    createHostel,
    getAllHostels,
    getHostelById,
    updateHostel,
    deleteHostel
} = require("../controllers/hostelController");

// View hostels: all authenticated users
router.get("/", protect, getAllHostels);
router.get("/:hostelId", protect, getHostelById);

// Manage hostels: WARDEN and ADMIN only
router.post(
    "/",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    createHostel
);

router.put(
    "/:hostelId",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    updateHostel
);

router.delete(
    "/:hostelId",
    protect,
    authorizeRoles("WARDEN", "ADMIN"),
    deleteHostel
);

module.exports = router;