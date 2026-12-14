
const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
    {
        // User who submitted the report
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Lost or Found
        reportType: {
            type: String,
            enum: ["Lost", "Found"],
            required: true
        },

        // Item information
        itemName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        date: {
            type: Date,
            required: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        // Student information
        studentName: {
            type: String,
            required: true
        },

        email: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        // Image information
        imageName: {
            type: String,
            default: ""
        },

        image: {
            type: String,
            default: ""
        },

        // Report status
        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "matched",
                "recovered",
                "rejected"
            ],
            default: "pending"
        },

        // Connected Lost / Found report ID
        matchedReportId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Report",
            default: null
        },

        // Item handover verification
        handoverStatus: {
            type: String,
            enum: ["not_received", "received"],
            default: "not_received"
        },

        // Date when Admin receives the item
        handoverReceivedAt: {
            type: Date,
            default: null
        },

        // Admin who received the item
        handoverReceivedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Report", reportSchema);
