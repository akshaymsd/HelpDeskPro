
const db = require("../config/db");

// Find User by Email
exports.findByEmail = (email, cb) => {
    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        cb
    );
};

// Create New User
exports.create = (data, cb) => {
    db.query(
        `INSERT INTO users (name, email, password, role)
         VALUES (?, ?, ?, ?)`,
        [
            data.name,
            data.email,
            data.password,
            data.role || "Employee"
        ],
        cb
    );
};

// Find User by ID
exports.findById = (id, cb) => {
    db.query(
        `SELECT id, name, email, role
         FROM users
         WHERE id = ?`,
        [id],
        cb
    );
};

// Get All Technicians
exports.listTechnicians = (cb) => {
    db.query(
        `SELECT id, name, email
         FROM users
         WHERE role = 'Technician'
         ORDER BY name`,
        cb
    );
};

// Get All Employees and Technicians
exports.listAll = (cb) => {
    db.query(
        `SELECT id, name, email, role
         FROM users
         ORDER BY id DESC`,
        cb
    );
};

// Update User Role
exports.updateRole = (id, role, cb) => {
    db.query(
        `UPDATE users
         SET role = ?
         WHERE id = ?`,
        [role, id],
        cb
    );
};
