require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const protect = require("./middleware/authMiddleware");
const authorizeRoles = require("./middleware/authorizeRoles");

const app = express();

// General middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "CampusHostel Auth Service is running"
    });
});

// Register and Login routes
app.use("/api/auth", authRoutes);

// Protected profile route: All authenticated users
app.get("/api/auth/profile", protect, (req, res) => {
    res.status(200).json({
        message: "You are authenticated!",
        user: req.user
    });
});

// Student-only test route
app.get(
    "/api/test/student",
    protect,
    authorizeRoles("STUDENT"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome Student! Access granted."
        });
    }
);

// Staff-only test route
app.get(
    "/api/test/staff",
    protect,
    authorizeRoles("STAFF"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome Staff! Access granted."
        });
    }
);

// Warden-only test route
app.get(
    "/api/test/warden",
    protect,
    authorizeRoles("WARDEN"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome Warden! Access granted."
        });
    }
);

// Admin-only test route
app.get(
    "/api/test/admin",
    protect,
    authorizeRoles("ADMIN"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome Admin! Access granted."
        });
    }
);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5001;

        app.listen(PORT, () => {
            console.log(`Auth Service running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
