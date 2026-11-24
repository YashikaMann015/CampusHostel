const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
    {
        complaintId: {
            type: String,
            required: true,
            index: true
        },
        staffId: {
            type: String,
            required: true,
            index: true
        },
        assignedBy: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: [
                "ASSIGNED",
                "ACCEPTED",
                "IN_PROGRESS",
                "REJECTED",
                "COMPLETED"
            ],
            default: "ASSIGNED"
        },
        assignedAt: {
            type: Date,
            default: Date.now
        },
        completedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const Assignment = mongoose.model("Assignment", assignmentSchema);

module.exports = Assignment;
