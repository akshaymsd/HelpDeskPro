console.log("AKSHAY TEST: THIS CONTROLLER FILE IS LOADED");
const model = require("../models/ticketModel");
const users = require("../models/userModel");

const validStatuses = ["Open", "In Progress", "Resolved"];
const validPriorities = ["Low", "Medium", "High", "Critical"];

// Handle database errors
const fail = (res, err, msg = "Database error") => {
    if (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: msg
        });
        return true;
    }

    return false;
};

// Check whether the logged-in user can access a ticket
const getAccessible = (req, res, cb) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid ticket ID"
        });
    }

    model.byId(id, (err, rows) => {
        if (fail(res, err, "Could not load ticket")) return;

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        const ticket = rows[0];
        const user = req.user;

        const allowed =
            user.role === "Admin" ||
            (
                user.role === "Employee" &&
                Number(ticket.employee_id) === Number(user.id)
            ) ||
            (
                user.role === "Technician" &&
                Number(ticket.assigned_to) === Number(user.id)
            );

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this ticket"
            });
        }

        cb(ticket);
    });
};

// Create a new ticket
exports.create = (req, res) => {
    const {
        issue,
        priority = "Medium"
    } = req.body;

    if (!issue || !String(issue).trim()) {
        return res.status(400).json({
            success: false,
            message: "Issue description is required"
        });
    }

    if (!validPriorities.includes(priority)) {
        return res.status(400).json({
            success: false,
            message: "Invalid priority"
        });
    }

    model.create({
        employee_id: req.user.id,
        issue: String(issue).trim(),
        priority
    }, (err, result) => {
        if (fail(res, err, "Ticket creation failed")) return;

        model.addActivity(
            result.insertId,
            req.user.id,
            "Created",
            "Ticket created",
            () => {}
        );

        res.status(201).json({
            success: true,
            message: "Ticket created",
            ticketId: result.insertId
        });
    });
};

// Get tickets according to the logged-in user's role
exports.list = (req, res) => {
    model.mine(req.user, (err, rows) => {
        if (fail(res, err, "Could not fetch tickets")) return;

        res.json({
            success: true,
            totalTickets: rows.length,
            data: rows
        });
    });
};

// Get one ticket
exports.getOne = (req, res) => {
  console.log("GET ONE CONTROLLER RUNNING:", __filename);
    const id = Number(req.params.id);

    const sql = `
        SELECT
            t.*,
            (SELECT name FROM users WHERE id = t.employee_id) AS employee_name,
            (SELECT name FROM users WHERE id = t.assigned_to) AS technician_name
        FROM tickets t
        WHERE t.id = ?
    `;

    const db = require("../config/db");

    db.query(sql, [id], (err, rows) => {
        if (err) {
            console.error("Ticket query error:", err);
            return res.status(500).json({
                success: false,
                message: "Could not load ticket"
            });
        }

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        const ticket = rows[0];

        const allowed =
            req.user.role === "Admin" ||
            (req.user.role === "Employee" &&
                Number(ticket.employee_id) === Number(req.user.id)) ||
            (req.user.role === "Technician" &&
                Number(ticket.assigned_to) === Number(req.user.id));

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this ticket"
            });
        }

        res.json({
            success: true,
            data: ticket
        });
    });
};

// Update ticket status
exports.updateStatus = (req, res) => {
    const { status } = req.body;

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid status"
        });
    }

    getAccessible(req, res, ticket => {
        if (req.user.role === "Employee") {
            return res.status(403).json({
                success: false,
                message: "Employees cannot change ticket status"
            });
        }

        model.updateStatus(ticket.id, status, err => {
            if (fail(res, err, "Status update failed")) return;

            model.addActivity(
                ticket.id,
                req.user.id,
                "Status changed",
                `${ticket.status} → ${status}`,
                () => {}
            );

            res.json({
                success: true,
                message: "Ticket status updated"
            });
        });
    });
};

// Assign a ticket to a technician
exports.assign = (req, res) => {
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            success: false,
            message: "Only Admin can assign tickets"
        });
    }

    const technicianId = Number(req.body.technicianId);

    if (!Number.isInteger(technicianId) || technicianId < 1) {
        return res.status(400).json({
            success: false,
            message: "Technician ID is required"
        });
    }

    model.byId(Number(req.params.id), (err, rows) => {
        if (fail(res, err)) return;

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        users.findById(technicianId, (userError, technician) => {
            if (fail(res, userError)) return;

            if (!technician.length || technician[0].role !== "Technician") {
                return res.status(400).json({
                    success: false,
                    message: "Select a valid technician"
                });
            }

            model.assign(
                rows[0].id,
                technicianId,
                assignError => {
                    if (fail(res, assignError, "Assignment failed")) return;

                    model.addActivity(
                        rows[0].id,
                        req.user.id,
                        "Assigned",
                        `Assigned to ${technician[0].name}`,
                        () => {}
                    );

                    res.json({
                        success: true,
                        message: "Ticket assigned"
                    });
                }
            );
        });
    });
};

// Delete a ticket
exports.remove = (req, res) => {
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            success: false,
            message: "Only Admin can delete tickets"
        });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid ticket ID"
        });
    }

    model.byId(id, (err, rows) => {
        if (fail(res, err)) return;

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        model.remove(id, deleteError => {
            if (fail(res, deleteError, "Delete failed")) return;

            res.json({
                success: true,
                message: "Ticket deleted"
            });
        });
    });
};

// Get ticket statistics
exports.stats = (req, res) => {
    model.stats((err, rows) => {
        if (fail(res, err)) return;

        res.json({
            success: true,
            data: rows[0]
        });
    });
};

// Get all technicians
exports.technicians = (req, res) => {
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            success: false,
            message: "Only Admin can view technicians"
        });
    }

    model.technicians((err, rows) => {
        if (fail(res, err)) return;

        res.json({
            success: true,
            data: rows
        });
    });
};

// Get ticket comments
exports.comments = (req, res) => {
    getAccessible(req, res, ticket => {
        model.comments(ticket.id, (err, rows) => {
            if (fail(res, err)) return;

            res.json({
                success: true,
                data: rows
            });
        });
    });
};

// Add a comment
exports.addComment = (req, res) => {
    const comment = String(req.body.comment || "").trim();

    if (!comment) {
        return res.status(400).json({
            success: false,
            message: "Comment is required"
        });
    }

    getAccessible(req, res, ticket => {
        model.addComment(
            ticket.id,
            req.user.id,
            comment,
            (err, result) => {
                if (fail(res, err, "Comment failed")) return;

                model.addActivity(
                    ticket.id,
                    req.user.id,
                    "Comment added",
                    "A comment was added",
                    () => {}
                );

                res.status(201).json({
                    success: true,
                    message: "Comment added",
                    commentId: result.insertId
                });
            }
        );
    });
};

// Delete a comment
exports.deleteComment = (req, res) => {
    getAccessible(req, res, ticket => {
        model.commentById(
            Number(req.params.commentId),
            (err, rows) => {
                if (fail(res, err)) return;

                if (
                    !rows.length ||
                    Number(rows[0].ticket_id) !== Number(ticket.id)
                ) {
                    return res.status(404).json({
                        success: false,
                        message: "Comment not found"
                    });
                }

                if (
                    req.user.role !== "Admin" &&
                    Number(rows[0].user_id) !== Number(req.user.id)
                ) {
                    return res.status(403).json({
                        success: false,
                        message: "Cannot delete another user's comment"
                    });
                }

                model.deleteComment(
                    Number(req.params.commentId),
                    deleteError => {
                        if (fail(res, deleteError)) return;

                        res.json({
                            success: true,
                            message: "Comment deleted"
                        });
                    }
                );
            }
        );
    });
};

// Get ticket activity history
exports.activities = (req, res) => {
    getAccessible(req, res, ticket => {
        model.activities(ticket.id, (err, rows) => {
            if (fail(res, err)) return;

            res.json({
                success: true,
                totalActivities: rows.length,
                data: rows
            });
        });
    });
};
