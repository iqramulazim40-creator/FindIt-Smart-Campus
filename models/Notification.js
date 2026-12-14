
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: [
                "new_report",
                "match",
                "match_suggestion",
                "match_confirmed",
                "status_update",
                "handover",
                "recovered",
                "general"
            ],
            default: "general"
        },

        reportId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Report",
            default: null
        },

        // Both reports involved in a possible or confirmed match
        relatedReportIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Report"
        }],

        // Smart Matches percentage
        matchPercentage: {
            type: Number,
            min: 0,
            max: 100,
            default: null
        },

        // Whether Admin needs to review this notification
        actionRequired: {
            type: Boolean,
            default: false
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Notification", notificationSchema);
