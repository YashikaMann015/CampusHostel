
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipientId: {
            type: String,
            required: true
        },

        recipientRole: {
            type: String,
            enum: ["STUDENT", "STAFF", "WARDEN", "ADMIN"],
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: [
                "COMPLAINT_CREATED",
                "COMPLAINT_ASSIGNED",
                "COMPLAINT_IN_PROGRESS",
                "COMPLAINT_RESOLVED",
                "COMPLAINT_CLOSED"
            ],
            required: true
        },

        complaintId: {
            type: String,
            default: null
        },

        // Unique ID of the Kafka event
        eventId: {
            type: String,
            default: null
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

// Quickly find notifications belonging to a user
notificationSchema.index({ recipientId: 1, createdAt: -1 });

// Prevent duplicate notifications for the same event and recipient
notificationSchema.index(
    { eventId: 1, recipientId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            eventId: { $type: "string" }
        }
    }
);

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;
