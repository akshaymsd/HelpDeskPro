
const users = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register Employee
exports.register = (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Name, email and password are required"
        });
    }

    if (String(password).length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters"
        });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();

    users.findByEmail(cleanEmail, async (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (rows.length) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        try {
            const hash = await bcrypt.hash(password, 10);

            users.create({
                name: cleanName,
                email: cleanEmail,
                password: hash,
                role: "Employee"
            }, (error, result) => {
                if (error) {
                    console.error(error);
                    return res.status(500).json({
                        success: false,
                        message: "Registration failed"
                    });
                }

                res.status(201).json({
                    success: true,
                    message: "Account created",
                    userId: result.insertId
                });
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Registration failed"
            });
        }
    });
};

// Login
exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    users.findByEmail(cleanEmail, async (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (!rows.length) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = rows[0];

        try {
            const validPassword = await bcrypt.compare(
                password,
                user.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            if (!process.env.JWT_SECRET) {
                throw new Error("JWT_SECRET is missing in .env");
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    name: user.name,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.json({
                success: true,
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Login failed"
            });
        }
    });
};

// Get Logged-in User
exports.me = (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
};
