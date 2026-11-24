const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            enum: [
                "ELECTRICAL",
                "PLUMBING",
                "CLEANING",
                "INTERNET",
                "FURNITURE",
                "OTHER"
            ],
            required: true
        },

        priority: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
            default: "MEDIUM"
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "ASSIGNED",
                "IN_PROGRESS",
                "RESOLVED",
                "CLOSED",
                "REJECTED"
            ],
            default: "PENDING"
        },

        studentId: {
            type: String,
            required: true
        },

        hostelId: {
            type: String,
            required: true
        },

        roomNo: {
            type: String,
            required: true
        },

        assignedStaffId: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

const Complaint = mongoose.model("Complaint", complaintSchema);

module.exports = Complaint;