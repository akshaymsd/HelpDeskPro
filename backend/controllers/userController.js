
const users = require("../models/userModel");

// Get all users (Admin only)
exports.list = (req, res) => {
    users.listAll((err, rows) => {
        if (err) {
            console.error("Get users error:", err.message);
            return res.status(500).json({
                success: false,
                message: "Failed to load users"
            });
        }

        res.json({
            success: true,
            users: rows
        });
    });
};

// Change user role (Admin only)
exports.updateRole = (req, res) => {
    const userId = Number(req.params.id);
    const { role } = req.body;

    if (!Number.isInteger(userId) || userId < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }

    if (!["Employee", "Technician"].includes(role)) {
        return res.status(400).json({
            success: false,
            message: "Invalid role"
        });
    }

    // Prevent changing the currently logged-in admin
    if (userId === Number(req.user.id)) {
        return res.status(400).json({
            success: false,
            message: "You cannot change your own role"
        });
    }

    users.findById(userId, (err, rows) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to find user"
            });
        }

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        users.updateRole(userId, role, (updateError) => {
            if (updateError) {
                console.error("Update role error:", updateError.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to update user role"
                });
            }

            res.json({
                success: true,
                message: `User role changed to ${role}`
            });
        });
    });
};
