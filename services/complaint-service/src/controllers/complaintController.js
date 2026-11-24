const Complaint = require("../models/Complaint");
const publishEvent = require("../utils/publishEvent");

// ==========================================
// 1. CREATE A NEW COMPLAINT
// ==========================================


const createComplaint = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            priority,
            hostelId,
            roomNo
        } = req.body;

        // Step 1: Validate required fields
        if (
            !title ||
            !description ||
            !category ||
            !hostelId ||
            !roomNo
        ) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        // Step 2: Create complaint in MongoDB
        const complaint = await Complaint.create({
            title,
            description,
            category,
            priority,
            studentId: req.user.userId,
            hostelId,
            roomNo
        });

        // Step 3: Publish event to Kafka using helper
        try {
            await publishEvent({
                eventType: "COMPLAINT_CREATED",
                complaintId: complaint._id.toString(),
                studentId: complaint.studentId,
                title: complaint.title,
                description: complaint.description,
                category: complaint.category,
                priority: complaint.priority,
                hostelId: complaint.hostelId,
                roomNo: complaint.roomNo
            });

        } catch (kafkaError) {
            console.error(
                "Kafka Event Publishing Failed:",
                kafkaError.message
            );
        }

        // Step 4: Send response
        return res.status(201).json({
            message: "Complaint submitted successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};



// ==========================================
// 2. GET STUDENT'S OWN COMPLAINTS
// ==========================================

const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            studentId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: complaints.length,
            complaints
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================================
// 3. GET ALL COMPLAINTS
// ==========================================

const getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: complaints.length,
            complaints
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================================
// 4. UPDATE COMPLAINT STATUS
// ==========================================

const updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { complaintId } = req.params;

        const complaint = await Complaint.findById(complaintId);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        if (
            req.user.role === "STAFF" &&
            complaint.assignedStaffId !== req.user.userId
        ) {
            return res.status(403).json({
                message: "You can only update complaints assigned to you."
            });
        }

        const transitions = {
            STAFF: {
                ASSIGNED: ["IN_PROGRESS"],
                IN_PROGRESS: ["RESOLVED"]
            },
            WARDEN: {
                PENDING: ["REJECTED"],
                ASSIGNED: ["REJECTED"],
                IN_PROGRESS: ["REJECTED"]
            },
            ADMIN: {
                PENDING: ["REJECTED"],
                ASSIGNED: ["REJECTED"],
                IN_PROGRESS: ["REJECTED"]
            }
        };

        const allowedNextStatuses =
            transitions[req.user.role]?.[complaint.status] || [];

        if (!allowedNextStatuses.includes(status)) {
            return res.status(400).json({
                message: `Cannot change status from ${complaint.status} to ${status}`
            });
        }

        complaint.status = status;
        await complaint.save();

        res.status(200).json({
            message: "Complaint status updated successfully",
            complaint
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================================
// 5. ASSIGN COMPLAINT TO STAFF
// ==========================================

const assignComplaint = async (req, res) => {
    try {
        const { staffId } = req.body;
        const { complaintId } = req.params;

        if (!staffId) {
            return res.status(400).json({
                message: "Staff ID is required"
            });
        }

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

        const complaint = await Complaint.findById(complaintId);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        // Only pending complaints can be assigned
        if (complaint.status !== "PENDING") {
            return res.status(409).json({
                success: false,
                message: "Only pending complaints can be assigned. This complaint is already assigned or being processed."
            });
        }

        complaint.assignedStaffId = staffId;
        complaint.status = "ASSIGNED";

        await complaint.save();

        return res.status(200).json({
            message: "Complaint assigned successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================================
// 6. GET COMPLAINTS ASSIGNED TO STAFF
// ==========================================

const getAssignedComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            assignedStaffId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: complaints.length,
            complaints
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================================
// 7. STUDENT CLOSES RESOLVED COMPLAINT
// ==========================================


const closeComplaint = async (req, res) => {
    try {
        const { complaintId } = req.params;

        // Step 1: Find complaint
        const complaint = await Complaint.findById(complaintId);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        // Step 2: Verify complaint ownership
        if (complaint.studentId !== req.user.userId) {
            return res.status(403).json({
                message: "You can only close your own complaints."
            });
        }

        // Step 3: Only resolved complaints can be closed
        if (complaint.status !== "RESOLVED") {
            return res.status(400).json({
                message: "Only resolved complaints can be closed."
            });
        }

        // Step 4: Update complaint status
        complaint.status = "CLOSED";
        await complaint.save();

        // Step 5: Publish Kafka event using helper
        try {
            await publishEvent({
                eventType: "COMPLAINT_CLOSED",
                complaintId: complaint._id.toString(),
                studentId: complaint.studentId,
                staffId: complaint.assignedStaffId,
                title: complaint.title
            });

        } catch (kafkaError) {
            console.error(
                "Kafka Close Event Publishing Failed:",
                kafkaError.message
            );
        }

        // Step 6: Send response
        return res.status(200).json({
            message: "Complaint closed successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// ==========================================
// 8. INTERNAL ASSIGNMENT UPDATE
// ==========================================



const updateAssignmentInternal = async (req, res) => {
    try {
        const { complaintId } = req.params;
        const { staffId } = req.body;

        // Step 1: Validate staff ID
        if (!staffId) {
            return res.status(400).json({
                message: "Staff ID is required"
            });
        }

        // Step 2: Find complaint
        const complaint = await Complaint.findById(complaintId);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        // Step 3: Only pending complaints can be assigned
        if (complaint.status !== "PENDING") {
            return res.status(409).json({
                success: false,
                message: "Only pending complaints can be assigned. This complaint is already assigned or being processed."
            });
        }

        // Step 4: Update assignment
        complaint.assignedStaffId = staffId;
        complaint.status = "ASSIGNED";

        await complaint.save();

        // Step 5: Publish assignment event using helper
        try {
            await publishEvent({
                eventType: "COMPLAINT_ASSIGNED",
                complaintId: complaint._id.toString(),
                studentId: complaint.studentId,
                staffId: complaint.assignedStaffId,
                title: complaint.title
            });

        } catch (kafkaError) {
            console.error(
                "Kafka Assignment Event Publishing Failed:",
                kafkaError.message
            );
        }

        // Step 6: Send response
        return res.status(200).json({
            message: "Complaint assignment updated successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal assignment update failed",
            error: error.message
        });
    }
};




// ==========================================
// 9. INTERNAL COMPLAINT STATUS UPDATE
// ==========================================




const updateComplaintStatusInternal = async (req, res) => {
    try {
        const { complaintId } = req.params;
        const { status, staffId } = req.body;

        // Step 1: Validate required fields
        if (!status || !staffId) {
            return res.status(400).json({
                message: "Status and staffId are required"
            });
        }

        // Step 2: Allow only these internal status updates
        if (!["IN_PROGRESS", "RESOLVED"].includes(status)) {
            return res.status(400).json({
                message: "Invalid internal status update"
            });
        }

        // Step 3: Find complaint
        const complaint = await Complaint.findById(complaintId);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        // Step 4: Verify assigned staff
        if (complaint.assignedStaffId !== staffId) {
            return res.status(403).json({
                message: "This complaint is not assigned to this staff member"
            });
        }

        // Step 5: Validate status transitions
        if (
            status === "IN_PROGRESS" &&
            complaint.status !== "ASSIGNED"
        ) {
            return res.status(400).json({
                message: "Complaint must be ASSIGNED before work starts"
            });
        }

        if (
            status === "RESOLVED" &&
            complaint.status !== "IN_PROGRESS"
        ) {
            return res.status(400).json({
                message: "Complaint must be IN_PROGRESS before it can be resolved"
            });
        }

        // Step 6: Update complaint
        complaint.status = status;
        await complaint.save();

        // Step 7: Determine and publish Kafka event
        try {
            const eventType =
                status === "IN_PROGRESS"
                    ? "COMPLAINT_IN_PROGRESS"
                    : "COMPLAINT_RESOLVED";

            await publishEvent({
                eventType,
                complaintId: complaint._id.toString(),
                studentId: complaint.studentId,
                staffId,
                title: complaint.title
            });

        } catch (kafkaError) {
            console.error(
                `Failed to publish ${status} event:`,
                kafkaError.message
            );
        }

        // Step 8: Send response
        return res.status(200).json({
            message: "Complaint status updated successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal complaint status update failed",
            error: error.message
        });
    }
};




// ==========================================
// EXPORT ALL CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaintStatus,
    assignComplaint,
    getAssignedComplaints,
    closeComplaint,
    updateAssignmentInternal,
    updateComplaintStatusInternal
};
