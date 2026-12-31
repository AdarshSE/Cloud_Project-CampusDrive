# Cloud_Project-CampusDrive
# CampusDrive – Multi-Tenant SaaS File Vault

## About the Project
CampusDrive is a cloud-based file management system designed for college clubs and departments. It allows multiple teams to securely upload, manage, share, and restore files.

## Features
- Multi-tenant architecture
- User signup and login
- Owner and member roles
- Secure file uploads
- 15 MB storage limit per tenant
- File sharing links that expire after 10 minutes
- File version history
- Restore previous file versions
- Activity logs
- Cloud storage using Supabase

## Technology Stack
**Frontend:** HTML, CSS, JavaScript

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas

**Cloud Storage:** Supabase Storage

**Authentication:** JWT and bcrypt

## Project Structure
- `Backend/` – APIs, authentication, database models and storage integration
- `Frontend/` – User interface and client-side functionality

## Running Locally

### Backend
```bash
cd Backend
npm install
npm run dev
```

Configure your `.env` file using `.env.example`.

### Frontend
Open `Frontend/index.html` using Live Server.

## Health Check
`GET /health`

## Project Status
Core backend and frontend features implemented. Deployment and final documentation are in progress.

## Live Demo

- Frontend: https://cloudproject-campusdrive-frontend.vercel.app/
- Backend: https://cloud-project-campusdrive.onrender.com/
- Health Check: https://cloud-project-campusdrive.onrender.com/health

## System Architecture

![CampusDrive Architecture](docs/CampusDrive_Architecture.png)

Architecture diagram is also available in PDF format:
[Download Architecture PDF](docs/CampusDrive_Architecture.pdf)