
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const { connectKafka } = require("./config/kafka");
const { connectRedis } = require("./config/redis");

const startComplaintConsumer = require("./consumers/complaintConsumer");

const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "CampusHostel Notification Service is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "Notification Service",
        status: "Healthy"
    });
});

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Start server
const startServer = async () => {
    try {
        // Step 1: Connect MongoDB
        await connectDB();

        // Step 2: Connect Redis
        await connectRedis();

        // Step 3: Connect Kafka producer and consumer
        await connectKafka();

        // Step 4: Start listening for complaint events
        await startComplaintConsumer();

        // Step 5: Start Express server
        const PORT = process.env.PORT || 5006;

        app.listen(PORT, () => {
            console.log(`Notification Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error(
            "Notification Service Startup Failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
