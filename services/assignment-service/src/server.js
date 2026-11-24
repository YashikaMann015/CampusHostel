require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const assignmentRoutes = require("./routes/assignmentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/assignments", assignmentRoutes);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "CampusHostel Assignment Service is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "Assignment Service",
        status: "Healthy"
    });
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5005;

        app.listen(PORT, () => {
            console.log(`Assignment Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
