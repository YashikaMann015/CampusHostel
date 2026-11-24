const Assignment = require("../models/Assignment");

// ==========================================
// 1. CREATE ASSIGNMENT
// ==========================================

const createAssignment = async (req, res) => {
    try {
        const { complaintId, staffId } = req.body;

        // Step 1: Validate input
        if (!complaintId || !staffId) {
            return res.status(400).json({
                message: "Complaint ID and Staff ID are required"
            });
        }

        // Step 2: Verify staff through User Service
        let staffResponse;

        try {
            staffResponse = await fetch(
                `${process.env.USER_SERVICE_URL}/api/users/internal/${staffId}`,
                {
                    method: "GET",
                    headers: {
                        "x-internal-service-secret":
                            process.env.INTERNAL_SERVICE_SECRET
                    },
                    signal: AbortSignal.timeout(5000)
                }
            );
        } catch (error) {
            return res.status(503).json({
                message: "User Service is unavailable"
            });
        }

        const staffData = await staffResponse.json();

        if (!staffResponse.ok || staffData.user?.role !== "STAFF") {
            return res.status(400).json({
                message: "Invalid staff ID. Only registered staff can be assigned."
            });
        }

        // Step 3: Prevent duplicate active assignments
        const existingAssignment = await Assignment.findOne({
            complaintId,
            status: {
                $in: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS"]
            }
        });

        if (existingAssignment) {
            return res.status(409).json({
                success: false,
                message: "This complaint already has an active assignment",
                existingAssignment: {
                    assignmentId: existingAssignment._id,
                    staffId: existingAssignment.staffId,
                    status: existingAssignment.status
                }
            });
        }

        // Step 4: Update Complaint Service
        let complaintResponse;

        try {
            complaintResponse = await fetch(
                `${process.env.COMPLAINT_SERVICE_URL}/api/complaints/internal/${complaintId}/assignment`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "x-internal-service-secret":
                            process.env.INTERNAL_SERVICE_SECRET
                    },
                    body: JSON.stringify({ staffId }),
                    signal: AbortSignal.timeout(5000)
                }
            );
        } catch (error) {
            return res.status(503).json({
                message: "Complaint Service is unavailable"
            });
        }

        const complaintData = await complaintResponse.json();

        if (!complaintResponse.ok) {
            return res.status(complaintResponse.status).json({
                message: complaintData.message ||
                    "Complaint assignment update failed"
            });
        }

        // Step 5: Save assignment
        const assignment = await Assignment.create({
            complaintId,
            staffId,
            assignedBy: req.user.userId
        });

        return res.status(201).json({
            message: "Assignment created successfully",
            assignment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================================
// 2. STAFF ACCEPTS ASSIGNMENT
// ==========================================

const acceptAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        // Step 1: Find assignment
        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        // Step 2: Verify assignment belongs to logged-in staff
        if (assignment.staffId !== req.user.userId) {
            return res.status(403).json({
                message: "You can only accept your own assignments"
            });
        }

        // Step 3: Check assignment status
        if (assignment.status !== "ASSIGNED") {
            return res.status(400).json({
                message: `Cannot accept assignment with status ${assignment.status}`
            });
        }

        // Step 4: Update status
        assignment.status = "ACCEPTED";

        await assignment.save();

        // Step 5: Send response
        return res.status(200).json({
            message: "Assignment accepted successfully",
            assignment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to accept assignment",
            error: error.message
        });
    }
};

const startAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        // Step 1: Find assignment
        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        // Step 2: Verify that this assignment belongs to the logged-in staff
        if (assignment.staffId !== req.user.userId) {
            return res.status(403).json({
                message: "You are not authorized to start this assignment"
            });
        }

        // Step 3: Assignment must first be accepted
        if (assignment.status !== "ACCEPTED") {
            return res.status(400).json({
                message: "You must accept the assignment before starting work"
            });
        }

        // Step 4: Update complaint status in Complaint Service
        let complaintResponse;

        try {
            complaintResponse = await fetch(
                `${process.env.COMPLAINT_SERVICE_URL}/api/complaints/internal/${assignment.complaintId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "x-internal-service-secret":
                            process.env.INTERNAL_SERVICE_SECRET
                    },
                    body: JSON.stringify({
                        status: "IN_PROGRESS",
                        staffId: req.user.userId
                    }),
                    signal: AbortSignal.timeout(5000)
                }
            );
        } catch (error) {
            return res.status(503).json({
                message: "Unable to connect to Complaint Service",
                error: error.message
            });
        }

        const complaintData = await complaintResponse.json();

        if (!complaintResponse.ok) {
            return res.status(complaintResponse.status).json({
                message: complaintData.message ||
                    "Failed to update complaint status"
            });
        }

        // Step 5: Update assignment status
        assignment.status = "IN_PROGRESS";
        await assignment.save();

        // Step 6: Send response
        return res.status(200).json({
            message: "Work started successfully",
            assignment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error starting assignment",
            error: error.message
        });
    }
};

const completeAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        // Step 1: Find assignment
        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        // Step 2: Verify assigned staff
        if (assignment.staffId !== req.user.userId) {
            return res.status(403).json({
                message: "You are not authorized to complete this assignment"
            });
        }

        // Step 3: Work must already be in progress
        if (assignment.status !== "IN_PROGRESS") {
            return res.status(400).json({
                message: "Assignment must be IN_PROGRESS before completion"
            });
        }

        // Step 4: Update complaint in Complaint Service
        let complaintResponse;

        try {
            complaintResponse = await fetch(
                `${process.env.COMPLAINT_SERVICE_URL}/api/complaints/internal/${assignment.complaintId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "x-internal-service-secret":
                            process.env.INTERNAL_SERVICE_SECRET
                    },
                    body: JSON.stringify({
                        status: "RESOLVED",
                        staffId: req.user.userId
                    }),
                    signal: AbortSignal.timeout(5000)
                }
            );
        } catch (error) {
            return res.status(503).json({
                message: "Unable to connect to Complaint Service",
                error: error.message
            });
        }

        const complaintData = await complaintResponse.json();

        if (!complaintResponse.ok) {
            return res.status(complaintResponse.status).json({
                message: complaintData.message ||
                    "Failed to resolve complaint"
            });
        }

        // Step 5: Update assignment
        assignment.status = "COMPLETED";
        assignment.completedAt = new Date();

        await assignment.save();

        // Step 6: Send response
        return res.status(200).json({
            message: "Assignment completed successfully",
            assignment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error completing assignment",
            error: error.message
        });
    }
};

// ==========================================
// 5. GET ASSIGNMENTS FOR LOGGED-IN STAFF
// ==========================================

const getMyAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find({
            staffId: req.user.userId
        }).sort({ createdAt: -1 }).lean();

        return res.status(200).json({
            success: true,
            count: assignments.length,
            assignments
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch your assignments",
            error: error.message
        });
    }
};


module.exports = {
    createAssignment,
    getMyAssignments,
    acceptAssignment,
    startAssignment,
    completeAssignment
};
