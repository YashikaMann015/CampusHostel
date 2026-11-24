# CampusHostel
### Hostel Complaint & Maintenance Management System

CampusHostel is a full-stack hostel complaint and maintenance management platform built using a microservices architecture. It helps students submit and track maintenance complaints, enables staff to manage assigned tasks, and gives wardens/admins tools to coordinate operations and monitor performance.

## Key Features

### Student Portal
- Submit hostel maintenance complaints.
- Select hostel, room, category and priority.
- Track complaint progress.
- View notifications and updates.
- Confirm complaint resolution by closing complaints.

### Staff Portal
- View assigned complaints.
- Accept maintenance assignments.
- Update work progress.
- Mark completed work as resolved.
- Receive task-related notifications.

### Warden / Admin Portal
- View and manage complaints.
- Assign complaints to maintenance staff.
- Monitor complaint priorities and statuses.
- View analytics and staff performance.
- Manage hostel maintenance workflows.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Architecture | Microservices, REST APIs |
| Database | MongoDB, Mongoose |
| Message Broker | Apache Kafka |
| Cache | Redis |
| Authentication | JWT |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## Architecture

The application consists of a React frontend, an API Gateway and seven backend microservices.

```text
React Frontend
      |
      v
  API Gateway
      |
      +---- Auth Service
      +---- User Service
      +---- Hostel Service
      +---- Complaint Service
      +---- Assignment Service
      +---- Notification Service
      +---- Analytics Service

Shared Infrastructure:
MongoDB | Redis | Apache Kafka
```

## Services and Ports

| Component | Port |
|---|---:|
| Frontend | 5173 |
| API Gateway | 5000 |
| Auth Service | 5001 |
| User Service | 5002 |
| Hostel Service | 5003 |
| Complaint Service | 5004 |
| Assignment Service | 5005 |
| Notification Service | 5006 |
| Analytics Service | 5007 |
| MongoDB | 27017 |
| Redis | 6379 |
| Kafka | 9092 |

## Project Structure

```text
CampusHostel/
├── frontend/
├── api-gateway/
├── services/
│   ├── auth-service/
│   ├── user-service/
│   ├── hostel-service/
│   ├── complaint-service/
│   ├── assignment-service/
│   ├── notification-service/
│   └── analytics-service/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Local Setup

### 1. Prerequisites
- Node.js and npm
- Docker Desktop
- Git

### 2. Clone the Repository

```bash
git clone <your-repository-url>
cd CampusHostel
```

### 3. Configure Environment Variables

Copy each `.env.example` file to `.env` in its corresponding folder and configure the values.

Example PowerShell commands:

```powershell
Copy-Item .\api-gateway\.env.example .\api-gateway\.env
Copy-Item .\services\auth-service\.env.example .\services\auth-service\.env
Copy-Item .\services\user-service\.env.example .\services\user-service\.env
Copy-Item .\services\hostel-service\.env.example .\services\hostel-service\.env
Copy-Item .\services\complaint-service\.env.example .\services\complaint-service\.env
Copy-Item .\services\assignment-service\.env.example .\services\assignment-service\.env
Copy-Item .\services\notification-service\.env.example .\services\notification-service\.env
Copy-Item .\services\analytics-service\.env.example .\services\analytics-service\.env
```

Use strong, unique secrets for JWT and internal service authentication. Never commit actual `.env` files or credentials.

### 4. Install Dependencies

Open PowerShell in the project root and run:

```powershell
$folders = @(".\frontend", ".\api-gateway") +
    (Get-ChildItem .\services -Directory | ForEach-Object { $_.FullName })

foreach ($folder in $folders) {
    Write-Host "Installing dependencies in $folder"
    Push-Location $folder
    npm install
    Pop-Location
}
```

### 5. Start Infrastructure

Make sure Docker Desktop is running. From the project root, execute:

```powershell
docker compose up -d
```

This starts MongoDB, Redis and Kafka.

### 6. Start Backend Services

Open separate PowerShell terminals for the following services. Run `npm run dev` in each terminal.

| Service | Commands |
|---|---|
| Auth | `cd .\services\auth-service` |
| User | `cd .\services\user-service` |
| Hostel | `cd .\services\hostel-service` |
| Complaint | `cd .\services\complaint-service` |
| Assignment | `cd .\services\assignment-service` |
| Notification | `cd .\services\notification-service` |
| Analytics | `cd .\services\analytics-service` |

After starting the backend services, open another terminal for the API Gateway:

```powershell
cd .\api-gateway
npm run dev
```

### 7. Start Frontend

Open another terminal:

```powershell
cd .\frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## Event-Driven Notifications

Apache Kafka handles complaint-related events consumed by the Notification Service.

- Event-based notification processing.
- MongoDB notification persistence.
- Redis cache invalidation.
- Duplicate event protection.
- Retry handling and Dead Letter Queue (DLQ) processing.

## Analytics

The Analytics Service provides complaint statistics, category and priority breakdowns, and staff performance information.

## Security

- Environment files are excluded from version control.
- Environment templates are provided.
- JWT authentication protects authorized operations.
- Internal service communication uses configured secrets.

## Project Status

CampusHostel is under active development. Deployment and production configuration may require additional setup.

## Author

Developed as a full-stack academic project using React, Node.js, Express.js, MongoDB, Kafka and Redis.
