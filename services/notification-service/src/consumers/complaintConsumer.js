
const { consumer, producer } = require("../config/kafka");
const Notification = require("../models/Notification");
const { redisClient } = require("../config/redis");

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

const delay = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

// Invalidate Redis notification cache
const invalidateNotificationCache = async (recipientIds) => {
    for (const recipientId of recipientIds) {
        try {
            await redisClient.del(`notifications:${recipientId}`);
            console.log("Redis Cache Invalidated:", recipientId);
        } catch (error) {
            console.error("Redis Cache Invalidation Error:", error.message);
        }
    }
};

// Save notification only once per event and recipient
const saveNotification = async (event, notificationData) => {
    try {
        const result = await Notification.updateOne(
            {
                eventId: event.eventId,
                recipientId: notificationData.recipientId
            },
            {
                $setOnInsert: {
                    ...notificationData,
                    eventId: event.eventId,
                    complaintId: event.complaintId,
                    isRead: false
                }
            },
            { upsert: true }
        );

        if (result.upsertedCount > 0) {
            console.log(
                "Notification Created:",
                notificationData.recipientId,
                "Event:",
                event.eventId
            );
            return true;
        }

        console.log(
            "Duplicate Event Ignored:",
            event.eventId,
            "Recipient:",
            notificationData.recipientId
        );

        return false;

    } catch (error) {
        if (error.code === 11000) {
            console.log("Duplicate Event Ignored:", event.eventId);
            return false;
        }

        throw error;
    }
};

// Process complaint events
const processComplaintEvent = async (event) => {
    if (!event.eventId) {
        throw new Error("Kafka event is missing eventId");
    }

    console.log("Processing Event:", event.eventType, event.eventId);

    let recipientIds = [];

    if (event.eventType === "COMPLAINT_CREATED") {
        if (!event.studentId) {
            throw new Error("Student ID missing");
        }

        await saveNotification(event, {
            recipientId: event.studentId,
            recipientRole: "STUDENT",
            title: "Complaint Submitted",
            message: `Your complaint "${event.title}" has been submitted successfully.`,
            type: "COMPLAINT_CREATED"
        });

        recipientIds = [event.studentId];

    } else if (event.eventType === "COMPLAINT_ASSIGNED") {
        if (!event.studentId || !event.staffId) {
            throw new Error("Student ID or Staff ID missing");
        }

        await saveNotification(event, {
            recipientId: event.studentId,
            recipientRole: "STUDENT",
            title: "Complaint Assigned",
            message: `Your complaint "${event.title}" has been assigned to a staff member.`,
            type: "COMPLAINT_ASSIGNED"
        });

        await saveNotification(event, {
            recipientId: event.staffId,
            recipientRole: "STAFF",
            title: "New Complaint Assigned",
            message: `A new complaint "${event.title}" has been assigned to you.`,
            type: "COMPLAINT_ASSIGNED"
        });

        recipientIds = [event.studentId, event.staffId];

    } else if (event.eventType === "COMPLAINT_IN_PROGRESS") {
        if (!event.studentId) {
            throw new Error("Student ID missing");
        }

        await saveNotification(event, {
            recipientId: event.studentId,
            recipientRole: "STUDENT",
            title: "Complaint In Progress",
            message: `Work has started on your complaint "${event.title}".`,
            type: "COMPLAINT_IN_PROGRESS"
        });

        recipientIds = [event.studentId];

    } else if (event.eventType === "COMPLAINT_RESOLVED") {
        if (!event.studentId) {
            throw new Error("Student ID missing");
        }

        await saveNotification(event, {
            recipientId: event.studentId,
            recipientRole: "STUDENT",
            title: "Complaint Resolved",
            message: `Your complaint "${event.title}" has been resolved. Please confirm whether the issue is fixed.`,
            type: "COMPLAINT_RESOLVED"
        });

        recipientIds = [event.studentId];

    } else if (event.eventType === "COMPLAINT_CLOSED") {
        if (!event.studentId) {
            throw new Error("Student ID missing");
        }

        await saveNotification(event, {
            recipientId: event.studentId,
            recipientRole: "STUDENT",
            title: "Complaint Closed",
            message: `Your complaint "${event.title}" has been successfully closed. Thank you for confirming the resolution.`,
            type: "COMPLAINT_CLOSED"
        });

        recipientIds = [event.studentId];

    } else {
        console.log("Unknown Kafka Event Ignored:", event.eventType);
        return;
    }

    if (recipientIds.length > 0) {
        await invalidateNotificationCache(recipientIds);
    }
};

// Retry event processing
const processWithRetry = async (event) => {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            console.log(`Processing Attempt ${attempt}/${MAX_RETRIES}:`, event.eventId);

            await processComplaintEvent(event);

            console.log("Kafka Event Processed Successfully:", event.eventId);
            return;

        } catch (error) {
            console.error(`Attempt ${attempt} Failed:`, error.message);

            if (attempt === MAX_RETRIES) {
                throw error;
            }

            const waitTime = RETRY_DELAY * attempt;

            console.log(`Retrying in ${waitTime} ms...`);
            await delay(waitTime);
        }
    }
};

// Publish permanently failed events to DLQ
const sendToDLQ = async (event, error, messageInfo) => {
    const dlqEvent = {
        dlqId: `${event.eventId || "unknown"}:${messageInfo.partition}:${messageInfo.offset}`,
        originalEvent: event,
        failureReason: error.message,
        failedAt: new Date().toISOString(),
        originalTopic: "complaint-events",
        partition: messageInfo.partition,
        offset: messageInfo.offset,
        retryAttempts: MAX_RETRIES
    };

    await producer.send({
        topic: "complaint-events-dlq",
        messages: [
            {
                key: event.eventId || `${messageInfo.partition}-${messageInfo.offset}`,
                value: JSON.stringify(dlqEvent)
            }
        ]
    });

    console.error(
        "Event Successfully Sent to DLQ:",
        dlqEvent.dlqId
    );
};

// Start consumer
const startComplaintConsumer = async () => {
    await consumer.subscribe({
        topic: "complaint-events",
        fromBeginning: false
    });

    console.log("Subscribed to complaint-events topic");

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            let event;

            const messageInfo = {
                topic,
                partition,
                offset: message.offset
            };

            try {
                event = JSON.parse(message.value.toString());

                console.log(
                    "Kafka Event Received:",
                    event.eventType,
                    "Event ID:",
                    event.eventId
                );

                await processWithRetry(event);

            } catch (error) {
                console.error("Event Processing Failed:", error.message);

                try {
                    await sendToDLQ(
                        event || {
                            rawMessage: message.value.toString()
                        },
                        error,
                        messageInfo
                    );

                } catch (dlqError) {
                    console.error(
                        "DLQ Publishing Failed:",
                        dlqError.message
                    );

                    // Throwing prevents successful handling of this message.
                    throw dlqError;
                }
            }
        }
    });
};

module.exports = startComplaintConsumer;
