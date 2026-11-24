require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const { connectKafka } = require("./config/kafka");

const complaintRoutes = require("./routes/complaintRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "CampusHostel Complaint Service is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "Complaint Service",
        status: "Healthy"
    });
});

// Complaint routes
app.use("/api/complaints", complaintRoutes);

// Start server
const startServer = async () => {
    try {
        await connectDB();
        await connectKafka();

        const PORT = process.env.PORT || 5004;

        app.listen(PORT, () => {
            console.log(`Complaint Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Complaint Service Startup Failed:", error.message);
        process.exit(1);
    }
};

startServer();