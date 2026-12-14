
const express = require("express");
const mongoose = require("mongoose");

const Notification = require("../models/Notification");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// GET MY NOTIFICATIONS
// ==========================================
router.get("/", authenticateToken, async (req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to load notifications."
        });
    }
});

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================
router.patch("/:id/read", authenticateToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.json({
            success: true,
            message: "Notification marked as read.",
            notification
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update notification."
        });
    }
});

// ==========================================
// MARK ALL MY NOTIFICATIONS AS READ
// ==========================================
router.patch("/read-all", authenticateToken, async (req, res) => {
    try {
        await Notification.updateMany(
            { userId: req.user.id },
            { isRead: true }
        );

        res.json({
            success: true,
            message: "All notifications marked as read."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update notifications."
        });
    }
});

// ==========================================
// DELETE ONE MY NOTIFICATION
// ==========================================
router.delete("/:id", authenticateToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.json({
            success: true,
            message: "Notification deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete notification."
        });
    }
});

// ==========================================
// DELETE ALL MY NOTIFICATIONS
// ==========================================
router.delete("/", authenticateToken, async (req, res) => {
    try {
        await Notification.deleteMany({
            userId: req.user.id
        });

        res.json({
            success: true,
            message: "All notifications deleted."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete notifications."
        });
    }
});

module.exports = router;
