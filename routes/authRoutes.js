
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../models/User");
const Report = require("../models/Report");
const Notification = require("../models/Notification");

const {
    authenticateToken
} = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// USER SIGNUP
// ==========================================

router.post("/signup", async (req, res) => {
    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (
            !cleanName ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name and email."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered. Please Login."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword,
            role: "user"
        });

        return res.status(201).json({
            success: true,
            message: "Account created successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {

        console.error("Signup Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Signup failed. Please try again."
        });
    }
});


// ==========================================
// USER / ADMIN LOGIN
// ==========================================

router.post("/login", async (req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});


// ==========================================
// DELETE OWN ACCOUNT
// DELETE USER + OWN REPORTS + RELATED NOTIFICATIONS
// ==========================================

router.delete(
    "/delete-account",
    authenticateToken,
    async (req, res) => {

        const session = await mongoose.startSession();

        try {

            const userId = req.user.id;

            const { password } = req.body;

            // PASSWORD REQUIRED FOR SECURITY

            if (!password) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter your password to confirm account deletion."
                });
            }

            // FIND AUTHENTICATED USER

            const user = await User.findById(userId)
                .select("+password");

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User account not found."
                });
            }

            // ADMIN ACCOUNT PROTECTION

            if (user.role === "admin") {
                return res.status(403).json({
                    success: false,
                    message: "Admin account cannot be deleted through this feature."
                });
            }

            // VERIFY CURRENT PASSWORD

            const passwordMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Incorrect password. Account was not deleted."
                });
            }

            // START DATABASE TRANSACTION

            await session.withTransaction(async () => {

                // FIND ONLY THIS USER'S REPORTS

                const userReports = await Report.find({
                    userId: user._id
                })
                    .select("_id")
                    .session(session);

                const reportIds = userReports.map(
                    report => report._id
                );

                // DELETE THIS USER'S NOTIFICATIONS
                // ALSO DELETE NOTIFICATIONS RELATED TO THEIR REPORTS

                const notificationConditions = [
                    {
                        userId: user._id
                    }
                ];

                if (reportIds.length > 0) {

                    notificationConditions.push(
                        {
                            reportId: {
                                $in: reportIds
                            }
                        },
                        {
                            relatedReportIds: {
                                $in: reportIds
                            }
                        }
                    );
                }

                const notificationResult =
                    await Notification.deleteMany({
                        $or: notificationConditions
                    }).session(session);

                // DELETE ONLY THIS USER'S REPORTS

                const reportResult = await Report.deleteMany({
                    userId: user._id
                }).session(session);

                // CLEAR MATCH REFERENCES FROM OTHER USERS' REPORTS
                // THEIR REPORTS ARE NOT DELETED

                if (reportIds.length > 0) {

                    await Report.updateMany(
                        {
                            matchedReportId: {
                                $in: reportIds
                            }
                        },
                        {
                            $set: {
                                matchedReportId: null,
                                status: "approved"
                            }
                        },
                        {
                            session
                        }
                    );
                }

                // DELETE ONLY AUTHENTICATED USER ACCOUNT

                await User.deleteOne({
                    _id: user._id
                }).session(session);

                // SAVE COUNTS FOR RESPONSE

                req.deletedData = {
                    reports: reportResult.deletedCount,
                    notifications: notificationResult.deletedCount
                };

            });

            return res.status(200).json({
                success: true,
                message: "Your account, reports and related notifications have been permanently deleted.",
                deleted: {
                    account: true,
                    reports: req.deletedData.reports,
                    notifications: req.deletedData.notifications
                }
            });

        } catch (error) {

            console.error("Delete Account Error:", error);

            return res.status(500).json({
                success: false,
                message: "Account deletion failed. No changes were committed. Please try again."
            });

        } finally {

            await session.endSession();
        }
    }
);


module.exports = router;
