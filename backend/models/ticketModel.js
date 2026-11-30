
const db = require("../config/db");

// Create a new ticket
exports.create = (data, callback) => {
    const sql = `
        INSERT INTO tickets
        (employee_id, issue, priority, status)
        VALUES (?, ?, ?, 'Open')
    `;

    db.query(
        sql,
        [data.employee_id, data.issue, data.priority],
        callback
    );
};

// Get all tickets
exports.all = callback => {
    const sql = `
        SELECT
            t.*,
            e.name AS employee_name,
            tech.name AS technician_name
        FROM tickets t
        JOIN users e ON e.id = t.employee_id
        LEFT JOIN users tech ON tech.id = t.assigned_to
        ORDER BY t.created_at DESC
    `;

    db.query(sql, callback);
};

// Get a ticket by ID
exports.byId = (id, callback) => {
    const sql = `
        SELECT
            t.*,
            e.name AS employee_name,
            tech.name AS technician_name
        FROM tickets t
        JOIN users e ON e.id = t.employee_id
        LEFT JOIN users tech ON tech.id = t.assigned_to
        WHERE t.id = ?
    `;

    db.query(sql, [id], callback);
};

// Get tickets according to user role
exports.mine = (user, callback) => {

    // Admin can see all tickets
    if (user.role === "Admin") {
        return exports.all(callback);
    }

    let sql;

    if (user.role === "Technician") {
        // Technician sees only assigned tickets
        sql = `
            SELECT
                t.*,
                e.name AS employee_name,
                tech.name AS technician_name
            FROM tickets t
            JOIN users e ON e.id = t.employee_id
            LEFT JOIN users tech ON tech.id = t.assigned_to
            WHERE t.assigned_to = ?
            ORDER BY t.created_at DESC
        `;
    } else {
        // Employee sees only their own tickets
        sql = `
            SELECT
                t.*,
                e.name AS employee_name,
                tech.name AS technician_name
            FROM tickets t
            JOIN users e ON e.id = t.employee_id
            LEFT JOIN users tech ON tech.id = t.assigned_to
            WHERE t.employee_id = ?
            ORDER BY t.created_at DESC
        `;
    }

    db.query(sql, [user.id], callback);
};

// Update ticket status
exports.updateStatus = (id, status, callback) => {
    db.query(
        "UPDATE tickets SET status = ? WHERE id = ?",
        [status, id],
        callback
    );
};

// Assign ticket to technician
exports.assign = (id, technicianId, callback) => {
    db.query(
        "UPDATE tickets SET assigned_to = ? WHERE id = ?",
        [technicianId, id],
        callback
    );
};

// Delete ticket
exports.remove = (id, callback) => {
    db.query(
        "DELETE FROM tickets WHERE id = ?",
        [id],
        callback
    );
};

// Get dashboard statistics
exports.stats = callback => {
    const sql = `
        SELECT
            COUNT(*) AS totalTickets,
            COALESCE(SUM(status = 'Open'), 0) AS openTickets,
            COALESCE(SUM(status = 'In Progress'), 0) AS inProgressTickets,
            COALESCE(SUM(status = 'Resolved'), 0) AS resolvedTickets,
            COALESCE(SUM(priority = 'Critical'), 0) AS criticalTickets,
            COALESCE(SUM(assigned_to IS NULL), 0) AS unassignedTickets
        FROM tickets
    `;

    db.query(sql, callback);
};

// Get ticket comments
exports.comments = (ticketId, callback) => {
    const sql = `
        SELECT
            c.*,
            u.name AS user_name,
            u.role
        FROM comments c
        JOIN users u ON u.id = c.user_id
        WHERE c.ticket_id = ?
        ORDER BY c.created_at ASC
    `;

    db.query(sql, [ticketId], callback);
};

// Add comment
exports.addComment = (ticketId, userId, comment, callback) => {
    db.query(
        `INSERT INTO comments (ticket_id, user_id, comment)
         VALUES (?, ?, ?)`,
        [ticketId, userId, comment],
        callback
    );
};

// Find comment by ID
exports.commentById = (id, callback) => {
    db.query(
        "SELECT * FROM comments WHERE id = ?",
        [id],
        callback
    );
};

// Delete comment
exports.deleteComment = (id, callback) => {
    db.query(
        "DELETE FROM comments WHERE id = ?",
        [id],
        callback
    );
};

// Get ticket activity history
exports.activities = (ticketId, callback) => {
    const sql = `
        SELECT
            a.*,
            u.name AS user_name
        FROM ticket_activities a
        JOIN users u ON u.id = a.user_id
        WHERE a.ticket_id = ?
        ORDER BY a.created_at DESC
    `;

    db.query(sql, [ticketId], callback);
};

// Add activity
exports.addActivity = (
    ticketId,
    userId,
    action,
    details,
    callback
) => {
    db.query(
        `INSERT INTO ticket_activities
         (ticket_id, user_id, action, details)
         VALUES (?, ?, ?, ?)`,
        [ticketId, userId, action, details],
        callback
    );
};

// Get all technician accounts
exports.technicians = callback => {
    const sql = `
        SELECT id, name, email
        FROM users
        WHERE role = 'Technician'
        ORDER BY name
    `;

    db.query(sql, callback);
};
