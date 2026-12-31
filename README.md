# CampusDrive – Multi-Tenant SaaS File Vault

## About the Project

CampusDrive is a cloud-based, multi-tenant file management system designed for college clubs and departments. It allows multiple teams to securely upload, manage, share and restore files through a centralized platform.

Each tenant gets separate storage, access control and activity tracking to ensure secure file management.

## Problem Statement

College clubs and departments often manage their files through scattered platforms, making it difficult to organize, share and track documents.

CampusDrive provides a centralized cloud-based solution with tenant-based access, storage limits, file sharing and version management.

## Features

- Multi-tenant architecture for clubs and departments
- User registration and login
- Owner and member roles
- Tenant joining through invite codes
- Secure file uploads using Supabase Storage
- 15 MB storage limit per tenant
- Storage usage tracking
- File sharing links that expire after 10 minutes
- File version history (up to 3 versions)
- Restore previous file versions
- Activity logs for file operations
- File deletion and storage quota management
- JWT-based authentication

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Cloud Storage | Supabase Storage |
| Authentication | JWT, bcrypt |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |
| Version Control | Git and GitHub |

## Live Demo

- **Frontend:** https://cloudproject-campusdrive-frontend.vercel.app/
- **Backend:** https://cloud-project-campusdrive.onrender.com/
- **Health Check:** https://cloud-project-campusdrive.onrender.com/health

## System Architecture

![CampusDrive Architecture](docs/CampusDrive_Architecture.png)

[View Architecture Diagram (PDF)](docs/CampusDrive_Architecture.pdf)

## Project Structure

```text
CampusDrive/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── Frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── docs/
│   ├── CampusDrive_Architecture.png
│   └── CampusDrive_Architecture.pdf
│
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user and tenant |
| POST | `/api/auth/login` | User login |
| POST | `/api/tenants/join` | Join a tenant using an invite code |
| GET | `/api/tenants/:id/usage` | Get tenant storage usage |
| GET | `/api/tenants/activity` | Get tenant activity logs |
| POST | `/api/files` | Upload a file |
| GET | `/api/files` | Get uploaded files |
| DELETE | `/api/files/:id` | Delete a file |
| POST | `/api/files/:id/share` | Generate a temporary share link |
| GET | `/api/files/:id/versions` | Get file version history |
| POST | `/api/files/:id/restore` | Restore a previous version |
| GET | `/s/:token` | Access a shared file |
| GET | `/health` | Check backend health |

## Running Locally

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/AdarshSE/Cloud_Project-CampusDrive.git
```

### 2. Setup Backend

```bash
cd Cloud_Project-CampusDrive/Backend
npm install
```

Create a `.env` file inside the Backend folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

`http://localhost:3000`

### 3. Setup Frontend

Open `Frontend/index.html` using VS Code Live Server.

For local development, configure the frontend API URL to:

```javascript
const API = "http://localhost:3000";
```

For the deployed frontend, the API URL points to the Render backend.

## Security

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Tenant-based access control separates user data.
- Sensitive credentials are stored in environment variables.
- Supabase Storage is used for cloud file storage.

## Project Constraints

- Maximum storage per tenant: 15 MB
- Maximum retained file versions: 3
- Share link expiration: 10 minutes
- Supported file formats: PDF, PNG, JPG and DOCX

## Project Status

CampusDrive has been deployed with its frontend hosted on Vercel and backend hosted on Render. MongoDB Atlas is used for database management, and Supabase Storage handles file storage.

Core project functionality and deployment are implemented.

## Author

Developed as a cloud computing project for managing and sharing files across college clubs and departments.