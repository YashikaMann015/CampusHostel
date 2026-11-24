require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const hostelRoutes = require("./routes/hostelRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "CampusHostel Hostel Service is running"
    });
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "Hostel Service",
        status: "Healthy"
    });
});

// Hostel routes
app.use("/api/hostels", hostelRoutes);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5003;

        app.listen(PORT, () => {
            console.log(`Hostel Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
