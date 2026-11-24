
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(cors());

// IMPORTANT:
// Do not use express.json() before proxy routes.
// Proxy must receive the original request body.

// Gateway health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CampusHostel API Gateway is running"
    });
});

const services = [
    { route: "/api/auth", target: process.env.AUTH_SERVICE_URL },
    { route: "/api/users", target: process.env.USER_SERVICE_URL },
    { route: "/api/hostels", target: process.env.HOSTEL_SERVICE_URL },
    { route: "/api/complaints", target: process.env.COMPLAINT_SERVICE_URL },
    { route: "/api/assignments", target: process.env.ASSIGNMENT_SERVICE_URL },
    { route: "/api/notifications", target: process.env.NOTIFICATION_SERVICE_URL },
    { route: "/api/analytics", target: process.env.ANALYTICS_SERVICE_URL }
];

services.forEach(({ route, target }) => {
    if (!target) {
        throw new Error(`Missing service URL for ${route}`);
    }

    app.use(
        route,
        createProxyMiddleware({
            target,
            changeOrigin: true,

            pathRewrite: (path) => `${route}${path}`,

            logger: console,

            on: {
                error: (err, req, res) => {
                    console.error(
                        `[Gateway] Proxy error for ${route}:`,
                        err.message
                    );

                    if (!res.headersSent) {
                        res.writeHead(502, {
                            "Content-Type": "application/json"
                        });

                        res.end(JSON.stringify({
                            success: false,
                            message: "Backend service is unavailable"
                        }));
                    }
                }
            }
        })
    );

    console.log(`Gateway route registered: ${route} -> ${target}`);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`CampusHostel API Gateway running on port ${PORT}`);
});
