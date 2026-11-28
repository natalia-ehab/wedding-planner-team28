# Team 28 – Wedding Planner

## 1. Project Description

Wedding Planner is a cloud-based web application designed to help users organize and manage their wedding planning activities through a centralized platform.

The application provides functionality for managing wedding tasks, guests, vendors, and budgets.

The project uses a service-based backend architecture with a web frontend, Node.js backend services, a PostgreSQL database hosted on Neon, and AWS serverless components. FLOCI is used to provide a local AWS-compatible environment for deployment and testing.

## 2. Project Architecture

The project is organized into frontend components, backend services, database resources, deployment configurations, and documentation.

### Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js |
| Database | PostgreSQL |
| Database Hosting | Neon |
| Cloud Functions | AWS Lambda |
| API Management | Amazon API Gateway |
| Authentication | JWT |
| Version Control | Git and GitHub |
| API Testing | Postman |
| Local Cloud Environment | FLOCI |
| Containerization | Docker |

### Architecture Overview

- **Frontend:** Provides the user interface for interacting with the wedding planning platform.
- **Backend Services:** Handle authentication, guest management, task management, and vendor and budget management.
- **Database:** Uses Neon PostgreSQL to store application data.
- **AWS Lambda:** Executes backend functions.
- **API Gateway:** Provides HTTP endpoints for accessing backend services.
- **FLOCI:** Provides a local AWS-compatible environment for deploying and testing cloud resources.
- **Docker:** Runs the local FLOCI environment.

## 3. Repository Structure

```text
wedding-planner-team28/
│
├── frontend/
│   ├── common/
│   ├── guests/
│   ├── tasks/
│   └── vendors/
│
├── services/
│   ├── auth/
│   ├── guests/
│   ├── tasks/
│   └── vendor-budget/
│
├── database/
├── deployment/
├── docs/
├── practice/
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── CODEOWNERS
└── README.md
```

### Directory Description

| Directory | Description |
|---|---|
| `frontend/` | Contains the frontend application. |
| `frontend/common/` | Shared frontend components and resources. |
| `frontend/guests/` | Guest management frontend files. |
| `frontend/tasks/` | Task management frontend files. |
| `frontend/vendors/` | Vendor-related frontend files. |
| `services/` | Contains the backend services. |
| `services/auth/` | Authentication-related backend files. |
| `services/guests/` | Guest management backend service. |
| `services/tasks/` | Task management backend service. |
| `services/vendor-budget/` | Vendor and budget management backend service. |
| `database/` | Database-related resources. |
| `deployment/` | Cloud deployment and configuration files. |
| `docs/` | Project documentation and supporting resources. |
| `practice/` | Practice and development-related resources. |

## 4. Backend Services

The backend is divided into services to support modular development and separate application responsibilities.

### Authentication Service

Handles user authentication and related authorization functionality.

### Guest Management Service

Handles wedding guest management and related guest information.

### Task and Timeline Management Service

Handles wedding planning tasks and their related operations.

Implemented functionality includes task creation, retrieval, and updating, together with task management and database integration.

The task service uses Node.js, Neon PostgreSQL, AWS Lambda, and API Gateway.

### Vendor and Budget Management Service

Handles vendor-related information and wedding budget management, including the associated backend operations.

## 5. Database

The project uses PostgreSQL hosted on Neon as its relational database.

The backend services connect to the database to store and retrieve application information.

Database credentials and other sensitive configuration values are managed through environment variables.

The `.env.example` file provides an example of the required environment configuration. Actual credentials must be kept private and must not be committed to GitHub.

## 6. How to Run Locally

### Prerequisites

Before running the project locally, install:

- Node.js and npm
- Git
- Docker
- A Neon PostgreSQL database
- Postman (for API testing)

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/natalia-ehab/wedding-planner-team28.git
   ```

2. Navigate to the project directory:

   ```bash
   cd wedding-planner-team28
   ```

3. Install the frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

4. Start the frontend:

   ```bash
   npm start
   ```

5. Open the frontend in your browser:

   ```text
   http://localhost:8080
   ```

6. Configure the required environment variables using `.env