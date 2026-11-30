
# HelpDesk Pro – IT Support Ticket Management System

A full-stack IT Support Ticket Management System that helps organizations manage technical support requests, assign technicians, track ticket progress, and maintain communication through comments and activity history.

## Project Overview

HelpDesk Pro provides three different user roles:

- **Admin:** Manage users, view tickets, assign technicians, monitor ticket statistics, and manage support requests.
- **Employee:** Create support tickets and track their progress.
- **Technician:** View assigned tickets, update ticket statuses, and communicate through comments.

## Features

- User authentication with JWT
- Password hashing
- Role-based access control
- Create and manage support tickets
- Assign technicians to tickets
- Ticket priority management
- Ticket status tracking
- Search, filtering, sorting, and pagination
- Comments and activity history
- User role management
- Separate dashboards for Admin, Employee, and Technician
- Responsive modern user interface

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MySQL

**Authentication**
- JSON Web Tokens (JWT)
- bcryptjs

**Development Tools**
- Visual Studio Code
- MySQL Workbench
- Git and GitHub

## Project Structure

```text
HelpDeskPro/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
│
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── employee.html
│   ├── technician.html
│   ├── ticket-details.html
│   ├── style.css
│   └── JavaScript files
│
├── .gitignore
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/akshaymsd/HelpDeskPro.git
```

2. Open the project folder:

```bash
cd HelpDeskPro
```

3. Install dependencies:

```bash
npm install
```

4. Create a MySQL database named:

```sql
CREATE DATABASE helpdesk_pro;
```

5. Configure your backend environment variables using `backend/.env.example`. Add your own database credentials and JWT secret in `backend/.env`.

6. Start the backend:

```bash
npm start
```

7. Open the frontend using VS Code Live Server.

## Ticket Workflow

1. Employee creates a support ticket.
2. Admin reviews the ticket.
3. Admin assigns a technician.
4. Technician works on the issue and updates its status.
5. Employee tracks progress and views comments.
6. Activity history records important ticket actions.

## Project Purpose

This project was developed to gain practical experience in full-stack web development, REST API integration, database management, authentication, and IT support workflow management.

## Author

**Akshay Santhosh**

MCA Graduate | Software Development & IT Support

GitHub: [akshaymsd](https://github.com/akshaymsd)

