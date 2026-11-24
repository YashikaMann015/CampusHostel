require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "CampusHostel User Service is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "User Service",
        status: "Healthy"
    });
});

// User routes
app.use("/api/users", userRoutes);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5002;

        app.listen(PORT, () => {
            console.log(`User Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
