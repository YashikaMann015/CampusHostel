const { spawn } = require("node:child_process");
const path = require("node:path");

const root = __dirname;
const services = [
    { name: "auth-service", directory: "services/auth-service", port: 5001 },
    { name: "user-service", directory: "services/user-service", port: 5002 },
    { name: "hostel-service", directory: "services/hostel-service", port: 5003 },
    { name: "complaint-service", directory: "services/complaint-service", port: 5004 },
    { name: "assignment-service", directory: "services/assignment-service", port: 5005 },
    { name: "notification-service", directory: "services/notification-service", port: 5006 },
    { name: "analytics-service", directory: "services/analytics-service", port: 5007 },
    { name: "api-gateway", directory: "api-gateway", port: Number(process.env.PORT) || 5000 }
];

const children = [];
let stopping = false;

function stopAll(exitCode = 0) {
    if (stopping) return;
    stopping = true;
    console.error(`[launcher] Stopping all services (exit ${exitCode})...`);
    for (const child of children) {
        if (child.exitCode === null && !child.killed) child.kill("SIGTERM");
    }
    const forceExit = setTimeout(() => {
        for (const child of children) {
            if (child.exitCode === null) child.kill("SIGKILL");
        }
        process.exit(exitCode);
    }, 8000);
    forceExit.unref();
}

for (const service of services) {
    const child = spawn(process.execPath, ["src/server.js"], {
        cwd: path.join(root, service.directory),
        env: { ...process.env, PORT: String(service.port) },
        stdio: "inherit"
    });
    children.push(child);
    console.log(`[launcher] Started ${service.name} (port ${service.port})`);

    child.on("error", (error) => {
        console.error(`[launcher] ${service.name} failed:`, error.message);
        stopAll(1);
    });
    child.on("exit", (code, signal) => {
        if (!stopping) {
            console.error(`[launcher] ${service.name} exited (code=${code}, signal=${signal})`);
            stopAll(code || 1);
        }
    });
}

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
