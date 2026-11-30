# HelpDesk Pro — IT Support Ticket Management System

A full-stack IT support ticket management project built with Node.js, Express, MySQL, JWT authentication and HTML/CSS/JavaScript.

## Features
- Employee registration and login
- JWT authentication and role-based access (Admin, Technician, Employee)
- Employee ticket creation and personal ticket list
- Admin ticket overview, search, status/priority filters, statistics, technician assignment and deletion
- Technician assigned-ticket view and status updates
- Ticket comments and activity history
- Ticket ownership/access checks on details and comments
- Password hashing with bcrypt

## Requirements
- Node.js 18+
- MySQL 8+
- VS Code (recommended)
- Live Server extension (recommended)

## Setup
1. Extract the ZIP.
2. Open the extracted `HelpDeskPro` folder in VS Code.
3. Create the database by running `database/helpdesk_pro.sql` in MySQL Workbench.
4. Copy `backend/.env.example` to `backend/.env`.
5. Edit `backend/.env` with your MySQL password and a private JWT secret.
6. In the project root terminal run:
   ```bash
   npm install
   npm start
   ```
7. Open `frontend/index.html` with VS Code Live Server. Use `http://127.0.0.1:5500/index.html` (do not open the HTML file directly).

## Create Admin and Technician accounts
1. Register accounts normally through the registration page. Public registration always creates an Employee account.
2. In MySQL Workbench run (replace email values):
   ```sql
   USE helpdesk_pro;
   UPDATE users SET role='Admin' WHERE email='admin@example.com';
   UPDATE users SET role='Technician' WHERE email='tech@example.com';
   ```
3. Log out and log in again so the new role is included in the JWT.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/tickets` (role-scoped: own / assigned / all)
- `POST /api/tickets` (Employee)
- `GET /api/tickets/:id`
- `PUT /api/tickets/:id/status` (Admin / assigned Technician)
- `PUT /api/tickets/:id/assign` (Admin)
- `DELETE /api/tickets/:id` (Admin)
- `GET /api/tickets/stats` (Admin)
- `GET /api/tickets/technicians` (Admin)
- `GET|POST /api/tickets/:id/comments`
- `DELETE /api/tickets/:id/comments/:commentId`
- `GET /api/activities/:id`

## Notes
- Do not upload your real `.env` file or share database credentials.
- For a production deployment, configure a specific CORS origin, HTTPS, stronger validation, rate limiting, audit logging, and secure secret management.
- The included SQL script creates tables. It does not insert demo users; register users and assign roles using the SQL above.
