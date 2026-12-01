# ICONIC HUB WorkPulse CRM

Enterprise Employee & Intern Management CRM built for **ICONIC HUB** with an Aqua + Dark Teal + Transparent White Glassmorphism UI.

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, `@stomp/stompjs`, `sockjs-client`
- **Backend**: Java 21, Spring Boot 3.4, Spring Security (JWT + BCrypt), Spring Data JPA, Hibernate, Spring WebSocket (STOMP + SockJS), Spring Scheduling, Flyway
- **Database**: MySQL 8 (`workpulse_crm`)

---

## Project Structure

```text
workpulse-crm/
├── .env.example
├── README.md
├── backend/                  # Spring Boot 3 (Java 21, Maven)
│   └── src/main/resources/
│       ├── application.yml
│       └── db/migration/     # Flyway V1 & V2 SQL migrations
└── frontend/                 # React + Vite + Tailwind CSS
    ├── public/assets/        # ICONIC HUB logo placeholder SVG
    └── src/
```

---

## 1. Database Setup (MySQL 8)

1. Ensure MySQL Server 8 is running and database `workpulse_crm` exists:
   ```sql
   CREATE DATABASE IF NOT EXISTS workpulse_crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Flyway automatically applies `V1__init_schema.sql` (16 tables) and `V2__seed_defaults.sql` on backend startup.
3. **Never hardcode credentials.** Configure environment variables using `.env.example`:
   - `DB_HOST` (default `localhost`)
   - `DB_PORT` (default `3306`)
   - `DB_NAME` (default `workpulse_crm`)
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `JWT_SECRET` (strong 256-bit+ secret)
   - `ADMIN_FULL_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (bootstraps the initial Admin account on first run if no Admin exists)
   - `APP_STORAGE_DIR` (private directory for resumes and chat images, default `./storage`)

---

## 2. Local Development Run Instructions

### Backend (Spring Boot)
```powershell
cd workpulse-crm/backend
$env:DB_USERNAME="your_mysql_user"
$env:DB_PASSWORD="your_mysql_password"
$env:ADMIN_EMAIL="admin@iconichub.local"
$env:ADMIN_PASSWORD="YourStrongAdminPassword!"
$env:JWT_SECRET="YourStrongAtLeast32ByteJwtSecretKeyHere!"
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`.

### Frontend (React + Vite)
```powershell
cd workpulse-crm/frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` (proxies `/api` and `/ws` to `http://localhost:8080`).

---

## 3. Running Automated Tests

### Backend Integration Tests (H2 MySQL-mode + Flyway + MockMvc)
```powershell
cd workpulse-crm/backend
mvn test
```

### Frontend Production Build
```powershell
cd workpulse-crm/frontend
npm run build
```

---

## 4. API Overview

| Module | Endpoints | Access |
|---|---|---|
| Auth | `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/change-password`, `POST /api/auth/forgot-password` | Public (`login`, `forgot-password`) / Authenticated |
| Registration | `POST /api/registration-requests`, `GET /api/registration-requests`, `POST /api/registration-requests/{id}/approve`, `POST /api/registration-requests/{id}/reject` | Public (`POST`) / `ADMIN` |
| Users (Admin) | `GET/POST /api/admin/users`, `PUT/DELETE /api/admin/users/{id}`, `POST /api/admin/users/{id}/temporary-password` | `ADMIN` |
| Candidate & Resume | `GET/PUT /api/candidates/me`, `GET /api/candidates/{userId}`, `POST/DELETE /api/resumes/me`, `GET /api/resumes/me/download`, `GET /api/resumes/{userId}/download` | Owner / `ADMIN` |
| SOD | `GET /api/sod/today`, `POST/PUT/DELETE /api/sod/tasks`, `PUT /api/sod/tasks/reorder`, `POST /api/sod/submit`, `GET /api/sod/history`, `GET /api/sod/user/{userId}`, `PUT /api/sod/admin/{reportId}/correct` | Owner / `ADMIN` |
| EOD | `GET /api/eod/today`, `POST /api/eod/submit`, `GET /api/eod/history`, `GET /api/eod/user/{userId}` | Owner / `ADMIN` |
| Dashboards | `GET /api/dashboard/user`, `GET /api/admin/dashboard`, `GET /api/admin/employees/{userId}/overview`, `GET /api/admin/audit-logs` | `USER` / `ADMIN` |
| Group Chat | `GET /api/chat/groups`, `POST /api/admin/chat/groups`, `PUT /api/admin/chat/groups/{id}/members`, `GET /api/chat/groups/{id}/members`, `GET/POST /api/chat/groups/{id}/messages`, `GET /api/chat/attachments/{id}`, WebSocket `/ws` | Group Members / `ADMIN` |
| Notifications | `GET /api/notifications`, `GET /api/notifications/unread-count`, `POST /api/notifications/{id}/read`, `POST /api/notifications/read-all`, `POST /api/admin/announcements` | Owner / `ADMIN` |
| Settings | `GET /api/settings`, `PUT /api/settings` | Authenticated (`GET`) / `ADMIN` (`PUT`) |

---

## 5. Deployment Guide

1. Provision MySQL 8 and create `workpulse_crm`.
2. Build backend JAR: `mvn clean package -DskipTests` -> deploy `target/workpulse-backend-1.0.0.jar` with environment variables set (`DB_*`, `JWT_SECRET`, `ADMIN_*`, `CORS_ALLOWED_ORIGINS`, `APP_STORAGE_DIR`).
3. Build frontend static bundle: `npm run build` -> serve `dist/` behind Nginx/Caddy with `/api` and `/ws` proxied to the Spring Boot service over HTTPS/WSS.
4. Mount `APP_STORAGE_DIR` on persistent private disk storage outside any web root.
