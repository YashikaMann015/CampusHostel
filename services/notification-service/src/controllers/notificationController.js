
const Notification = require("../models/Notification");
const { redisClient } = require("../config/redis");

// Cache duration: 5 minutes
const CACHE_EXPIRY = 300;

// Create a notification
const createNotification = async (req, res) => {
    try {
        const {
            recipientId,
            recipientRole,
            title,
            message,
            type,
            complaintId
        } = req.body;

        if (
            !recipientId ||
            !recipientRole ||
            !title ||
            !message ||
            !type
        ) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        const notification = await Notification.create({
            recipientId,
            recipientRole,
            title,
            message,
            type,
            complaintId: complaintId || null
        });

        // Invalidate recipient's cached notifications
        try {
            await redisClient.del(
                `notifications:${recipientId}`
            );
        } catch (cacheError) {
            console.error("Redis Cache Invalidation Error:", cacheError.message);
        }

        res.status(201).json({
            message: "Notification created successfully",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create notification",
            error: error.message
        });
    }
};


// Get logged-in user's notifications
const getMyNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const cacheKey = `notifications:${userId}`;

        // Step 1: Check Redis cache
        try {
            const cachedNotifications = await redisClient.get(cacheKey);

            if (cachedNotifications) {
                console.log("Redis Cache HIT:", cacheKey);

                const notifications = JSON.parse(cachedNotifications);

                return res.status(200).json({
                    count: notifications.length,
                    notifications,
                    source: "Redis Cache"
                });
            }
        } catch (cacheError) {
            console.error("Redis Cache Read Error:", cacheError.message);
        }

        // Step 2: Cache miss - fetch from MongoDB
        console.log("Redis Cache MISS:", cacheKey);

        const notifications = await Notification.find({
            recipientId: userId
        }).sort({ createdAt: -1 }).lean();

        // Step 3: Save result in Redis
        try {
            await redisClient.setEx(
                cacheKey,
                CACHE_EXPIRY,
                JSON.stringify(notifications)
            );

            console.log("Notifications Cached in Redis:", cacheKey);
        } catch (cacheError) {
            console.error("Redis Cache Write Error:", cacheError.message);
        }

        res.status(200).json({
            count: notifications.length,
            notifications,
            source: "MongoDB"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notifications",
            error: error.message
        });
    }
};


// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;

        const notification = await Notification.findOne({
            _id: notificationId,
            recipientId: req.user.userId
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        notification.isRead = true;

        await notification.save();

        // Invalidate cache after updating notification
        try {
            await redisClient.del(
                `notifications:${req.user.userId}`
            );
        } catch (cacheError) {
            console.error("Redis Cache Invalidation Error:", cacheError.message);
        }

        res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update notification",
            error: error.message
        });
    }
};


module.exports = {
    createNotification,
    getMyNotifications,
    markAsRead
};
