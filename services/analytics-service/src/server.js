
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Service configuration
const COMPLAINT_SERVICE_URL = (
    process.env.COMPLAINT_SERVICE_URL || "http://localhost:5004"
).replace(/\/$/, "");

const USER_SERVICE_URL = (
    process.env.USER_SERVICE_URL || "http://localhost:5002"
).replace(/\/$/, "");

const INTERNAL_SERVICE_SECRET = process.env.INTERNAL_SERVICE_SECRET;

// Validate internal service secret
const validateInternalSecret = () => {
    if (
        !INTERNAL_SERVICE_SECRET ||
        INTERNAL_SERVICE_SECRET === "your_actual_existing_secret"
    ) {
        throw new Error("Internal service secret is not configured");
    }
};

// Fetch complaints securely from Complaint Service
const fetchComplaints = async () => {
    validateInternalSecret();

    console.log("[Analytics] Calling Complaint Service...");

    try {
        const response = await axios.get(
            `${COMPLAINT_SERVICE_URL}/api/complaints/internal/analytics`,
            {
                headers: {
                    "x-internal-service-secret": INTERNAL_SERVICE_SECRET
                },
                timeout: 10000
            }
        );

        console.log("[Analytics] Complaint Service successful.");

        return response.data.complaints || [];

    } catch (error) {
        console.error("[Analytics] Complaint Service FAILED:", {
            status: error.response?.status,
            message: error.response?.data?.message || error.message
        });

        throw error;
    }
};

// Fetch staff members securely from User Service
const fetchStaff = async () => {
    validateInternalSecret();

    console.log("[Analytics] Calling User Service...");

    try {
        const response = await axios.get(
            `${USER_SERVICE_URL}/api/users/internal/staff`,
            {
                headers: {
                    "x-internal-service-secret": INTERNAL_SERVICE_SECRET
                },
                timeout: 10000
            }
        );

        console.log("[Analytics] User Service successful.");

        return response.data.staffMembers || [];

    } catch (error) {
        console.error("[Analytics] User Service FAILED:", {
            status: error.response?.status,
            message: error.response?.data?.message || error.message
        });

        throw error;
    }
};

// Common error response
const handleAnalyticsError = (res, error, message) => {
    res.status(error.response?.status || 500).json({
        success: false,
        message,
        error: error.response?.data?.message || error.message
    });
};

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "Analytics Service",
        status: "Running",
        port: process.env.PORT || 5007
    });
});

// Root route
app.get("/", (req, res) => {
    res.json({
        message: "CampusHostel Analytics Service",
        version: "1.0.0"
    });
});

// 1. ANALYTICS OVERVIEW
app.get("/api/analytics/overview", async (req, res) => {
    try {
        const complaints = await fetchComplaints();

        const statusCounts = {
            PENDING: 0,
            ASSIGNED: 0,
            IN_PROGRESS: 0,
            RESOLVED: 0,
            CLOSED: 0,
            REJECTED: 0
        };

        complaints.forEach((complaint) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    statusCounts,
                    complaint.status
                )
            ) {
                statusCounts[complaint.status]++;
            }
        });

        res.status(200).json({
            success: true,
            message: "Analytics overview fetched successfully",
            overview: {
                totalComplaints: complaints.length,
                pendingComplaints: statusCounts.PENDING,
                assignedComplaints: statusCounts.ASSIGNED,
                inProgressComplaints: statusCounts.IN_PROGRESS,
                resolvedComplaints: statusCounts.RESOLVED,
                closedComplaints: statusCounts.CLOSED,
                rejectedComplaints: statusCounts.REJECTED
            }
        });

    } catch (error) {
        console.error("Overview Error:", error.message);

        handleAnalyticsError(
            res,
            error,
            "Failed to fetch analytics overview"
        );
    }
});

// 2. CATEGORY-WISE ANALYTICS
app.get("/api/analytics/categories", async (req, res) => {
    try {
        const complaints = await fetchComplaints();

        const categories = {
            ELECTRICAL: 0,
            PLUMBING: 0,
            CLEANING: 0,
            INTERNET: 0,
            FURNITURE: 0,
            OTHER: 0
        };

        complaints.forEach((complaint) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    categories,
                    complaint.category
                )
            ) {
                categories[complaint.category]++;
            }
        });

        const categoryData = Object.entries(categories).map(
            ([category, count]) => ({
                category,
                count
            })
        );

        res.status(200).json({
            success: true,
            message: "Category analytics fetched successfully",
            totalComplaints: complaints.length,
            categories: categoryData
        });

    } catch (error) {
        console.error("Category Analytics Error:", error.message);

        handleAnalyticsError(
            res,
            error,
            "Failed to fetch category analytics"
        );
    }
});

// 3. PRIORITY-WISE ANALYTICS
app.get("/api/analytics/priorities", async (req, res) => {
    try {
        const complaints = await fetchComplaints();

        const priorities = {
            LOW: 0,
            MEDIUM: 0,
            HIGH: 0,
            URGENT: 0
        };

        complaints.forEach((complaint) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    priorities,
                    complaint.priority
                )
            ) {
                priorities[complaint.priority]++;
            }
        });

        const priorityData = Object.entries(priorities).map(
            ([priority, count]) => ({
                priority,
                count
            })
        );

        res.status(200).json({
            success: true,
            message: "Priority analytics fetched successfully",
            totalComplaints: complaints.length,
            priorities: priorityData
        });

    } catch (error) {
        console.error("Priority Analytics Error:", error.message);

        handleAnalyticsError(
            res,
            error,
            "Failed to fetch priority analytics"
        );
    }
});

// 4. MONTHLY COMPLAINT TRENDS
app.get("/api/analytics/monthly", async (req, res) => {
    try {
        const complaints = await fetchComplaints();

        const monthlyCounts = {};

        complaints.forEach((complaint) => {
            if (!complaint.createdAt) return;

            const date = new Date(complaint.createdAt);

            if (Number.isNaN(date.getTime())) return;

            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");

            const key = `${year}-${month}`;

            if (!monthlyCounts[key]) {
                monthlyCounts[key] = 0;
            }

            monthlyCounts[key]++;
        });

        const monthlyData = Object.entries(monthlyCounts)
            .sort(([monthA], [monthB]) => monthA.localeCompare(monthB))
            .map(([month, count]) => ({
                month,
                count
            }));

        res.status(200).json({
            success: true,
            message: "Monthly analytics fetched successfully",
            totalComplaints: complaints.length,
            monthlyTrends: monthlyData
        });

    } catch (error) {
        console.error("Monthly Analytics Error:", error.message);

        handleAnalyticsError(
            res,
            error,
            "Failed to fetch monthly analytics"
        );
    }
});

// 5. STAFF PERFORMANCE ANALYTICS
app.get("/api/analytics/staff-performance", async (req, res) => {
    try {
        console.log("\n========== STAFF PERFORMANCE ANALYTICS ==========");

        // Fetch complaints and staff members simultaneously
        const [complaints, staffMembers] = await Promise.all([
            fetchComplaints(),
            fetchStaff()
        ]);

        console.log("[Analytics] Both services returned successfully.");

        const staffPerformance = staffMembers.map((staff) => {
            // Find complaints assigned to this staff member
            const assignedComplaints = complaints.filter(
                (complaint) =>
                    complaint.assignedStaffId === staff.authUserId
            );

            const inProgress = assignedComplaints.filter(
                (complaint) => complaint.status === "IN_PROGRESS"
            ).length;

            const resolved = assignedComplaints.filter(
                (complaint) => complaint.status === "RESOLVED"
            ).length;

            const closed = assignedComplaints.filter(
                (complaint) => complaint.status === "CLOSED"
            ).length;

            const completed = resolved + closed;

            const totalAssigned = assignedComplaints.length;

            const completionRate = totalAssigned === 0
                ? 0
                : Number(
                    ((completed / totalAssigned) * 100).toFixed(2)
                );

            return {
                staffId: staff.authUserId,
                name: staff.name,
                department: staff.department || "Not specified",
                totalAssignedComplaints: totalAssigned,
                inProgressComplaints: inProgress,
                resolvedComplaints: resolved,
                closedComplaints: closed,
                completedComplaints: completed,
                completionRate
            };
        });

        // Sort by completed complaints, highest first
        staffPerformance.sort(
            (a, b) =>
                b.completedComplaints - a.completedComplaints
        );

        res.status(200).json({
            success: true,
            message: "Staff performance analytics fetched successfully",
            totalStaff: staffPerformance.length,
            staffPerformance
        });

    } catch (error) {
        console.error(
            "[Analytics] Staff Performance Error:",
            error.message
        );

        handleAnalyticsError(
            res,
            error,
            "Failed to fetch staff performance analytics"
        );
    }
});

// Start server
const PORT = process.env.PORT || 5007;

app.listen(PORT, () => {
    console.log(`Analytics Service running on port ${PORT}`);
});
