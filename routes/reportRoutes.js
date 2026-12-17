
const express = require("express");
const mongoose = require("mongoose");

const Report = require("../models/Report");
const User = require("../models/User");
const Notification = require("../models/Notification");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();


// ==================================================
// 1. TEXT NORMALIZATION
// ==================================================

function normalizeMatchText(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}


// ==================================================
// 2. TEXT SIMILARITY
// ==================================================

function calculateTextSimilarity(firstValue, secondValue) {
    const first = normalizeMatchText(firstValue);
    const second = normalizeMatchText(secondValue);

    if (!first || !second) return 0;
    if (first === second) return 1;

    const firstWords = [...new Set(first.split(" "))];
    const secondWords = [...new Set(second.split(" "))];

    const commonWords = firstWords.filter(word =>
        secondWords.includes(word)
    );

    const totalWords = new Set([
        ...firstWords,
        ...secondWords
    ]).size;

    return totalWords > 0
        ? commonWords.length / totalWords
        : 0;
}


// ==================================================
// 3. MATCH PERCENTAGE
// ==================================================

function calculateMatchPercentage(lost, found) {
    let score = 0;

    const nameSimilarity = calculateTextSimilarity(
        lost.itemName,
        found.itemName
    );

    score += nameSimilarity * 40;

    if (
        normalizeMatchText(lost.category) &&
        normalizeMatchText(lost.category) ===
        normalizeMatchText(found.category)
    ) {
        score += 20;
    }

    score += calculateTextSimilarity(
        lost.location,
        found.location
    ) * 20;

    score += calculateTextSimilarity(
        lost.description,
        found.description
    ) * 15;

    const lostDate = new Date(lost.date);
    const foundDate = new Date(found.date);

    if (
        !Number.isNaN(lostDate.getTime()) &&
        !Number.isNaN(foundDate.getTime())
    ) {
        const difference = Math.abs(
            lostDate.getTime() - foundDate.getTime()
        );

        const daysDifference =
            difference / (1000 * 60 * 60 * 24);

        if (daysDifference <= 1) {
            score += 5;
        } else if (daysDifference <= 7) {
            score += 2;
        }
    }

    return {
        score: Math.round(score),
        nameSimilarity
    };
}


// ==================================================
// 4. ADMIN POSSIBLE MATCH NOTIFICATION
// ==================================================

async function notifyAdminsAboutPossibleMatch(report) {
    const oppositeType =
        report.reportType === "Lost" ? "Found" : "Lost";

    const possibleReports = await Report.find({
        reportType: oppositeType,
        status: "approved",
        matchedReportId: null
    });

    const admins = await User.find({
        role: "admin"
    }).select("_id");

    if (!admins.length) return;

    for (const possibleReport of possibleReports) {
        const lostReport =
            report.reportType === "Lost"
                ? report
                : possibleReport;

        const foundReport =
            report.reportType === "Found"
                ? report
                : possibleReport;

        if (
            lostReport.status !== "approved" ||
            foundReport.status !== "approved" ||
            lostReport.matchedReportId ||
            foundReport.matchedReportId
        ) {
            continue;
        }

        const result = calculateMatchPercentage(
            lostReport,
            foundReport
        );

        if (
            result.score < 35 ||
            result.nameSimilarity < 0.25
        ) {
            continue;
        }

        for (const admin of admins) {
            const existing = await Notification.findOne({
                userId: admin._id,
                type: "match_suggestion",
                relatedReportIds: {
                    $all: [
                        lostReport._id,
                        foundReport._id
                    ],
                    $size: 2
                }
            });

            if (existing) continue;

            await Notification.create({
                userId: admin._id,
                title: "Possible Item Match Found!",
                message:
                    lostReport.itemName +
                    " Lost and Found reports have a " +
                    result.score +
                    "% possible match. Please review both reports.",
                type: "match_suggestion",
                reportId: lostReport._id,
                relatedReportIds: [
                    lostReport._id,
                    foundReport._id
                ],
                matchPercentage: result.score,
                actionRequired: true,
                isRead: false
            });
        }
    }
}


// ==================================================
// 5. PUBLIC REPORT DATA HELPER
// REMOVE PRIVATE INFORMATION
// ==================================================

function getPublicReportData(report) {
    if (!report) return null;

    const {
        email,
        phone,
        userId,
        handoverReceivedBy,
        ...safeReport
    } = report;

    return safeReport;
}


// ==================================================
// 6. SUBMIT NEW REPORT
// STUDENT ONLY
// ==================================================

router.post(
    "/",
    authenticateToken,
    async (req, res) => {
        try {
            // Only students can submit reports.
            if (!["user", "student"].includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Only students can submit reports."
                });
            }

            const {
                reportType,
                itemName,
                category,
                date,
                location,
                description,
                phone,
                imageName,
                image
            } = req.body;

            if (
                !reportType ||
                !itemName ||
                !category ||
                !date ||
                !location ||
                !description ||
                !phone
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please complete all required report fields."
                });
            }

            if (!["Lost", "Found"].includes(reportType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report type."
                });
            }

            const newReport = await Report.create({
                reportType,
                itemName,
                category,
                date,
                location,
                description,
                studentName: req.user.name,
                email: req.user.email,
                phone,
                imageName: imageName || "",
                image: image || "",
                userId: req.user.id,
                status: "pending"
            });

            const admins = await User.find({
                role: "admin"
            }).select("_id");

            if (admins.length) {
                try {
                    await Notification.insertMany(
                        admins.map(admin => ({
                            userId: admin._id,
                            title: "New " + reportType + " Report",
                            message:
                                req.user.name +
                                " submitted a " +
                                reportType.toLowerCase() +
                                " report for " +
                                itemName +
                                ". Please review it.",
                            type: "new_report",
                            reportId: newReport._id,
                            isRead: false
                        }))
                    );
                } catch (error) {
                    console.error("Admin Notification Error:", error);
                }
            }

            return res.status(201).json({
                success: true,
                message: "Report submitted successfully!",
                report: newReport
            });

        } catch (error) {
            console.error("Report Submission Error:", error);

            return res.status(500).json({
                success: false,
                message: "Report could not be submitted."
            });
        }
    }
);


// ==================================================
// 7. GET REPORTS
// ADMIN: ALL REPORTS
// STUDENT: OWN REPORTS
// ==================================================

router.get(
    "/",
    authenticateToken,
    async (req, res) => {
        try {
            let reports;

            if (req.user.role === "admin") {
                reports = await Report.find()
                    .sort({ createdAt: -1 });
            } else {
                reports = await Report.find({
                    userId: req.user.id
                }).sort({ createdAt: -1 });
            }

            return res.status(200).json({
                success: true,
                count: reports.length,
                reports
            });

        } catch (error) {
            console.error("Fetch Reports Error:", error);

            return res.status(500).json({
                success: false,
                message: "Reports could not be loaded."
            });
        }
    }
);


// ==================================================
// 8. PUBLIC BROWSE REPORTS
// GUEST + STUDENT + ADMIN
// ONLY APPROVED AND MATCHED
// ==================================================

router.get(
    "/public",
    async (req, res) => {
        try {
            const reports = await Report.find({
                status: {
                    $in: ["approved", "matched"]
                }
            })
                .select(
                    "_id reportType itemName category date location description image imageName status createdAt"
                )
                .sort({ createdAt: -1 })
                .lean();

            return res.status(200).json({
                success: true,
                count: reports.length,
                reports
            });

        } catch (error) {
            console.error("Public Browse Reports Error:", error);

            return res.status(500).json({
                success: false,
                message: "Browse reports could not be loaded."
            });
        }
    }
);


// ==================================================
// 9. PUBLIC SINGLE REPORT DETAILS
// GUEST + STUDENT + ADMIN
// ONLY APPROVED AND MATCHED REPORTS
// ==================================================

router.get(
    "/public/:id",
    async (req, res) => {
        try {
            const reportId = req.params.id;

            if (!mongoose.isValidObjectId(reportId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report ID."
                });
            }

            const report = await Report.findOne({
                _id: reportId,
                status: {
                    $in: ["approved", "matched"]
                }
            }).lean();

            if (!report) {
                return res.status(404).json({
                    success: false,
                    message: "Public report not found."
                });
            }

            let relatedReports = [];

            // Show connected report only after final Admin match.
            if (
                report.status === "matched" &&
                report.matchedReportId
            ) {
                const matchedReport = await Report.findOne({
                    _id: report.matchedReportId,
                    matchedReportId: report._id,
                    status: "matched"
                }).lean();

                if (matchedReport) {
                    relatedReports = [
                        getPublicReportData(matchedReport)
                    ];
                }
            }

            return res.status(200).json({
                success: true,
                report: getPublicReportData(report),
                relatedReports
            });

        } catch (error) {
            console.error("Public Single Report Error:", error);

            return res.status(500).json({
                success: false,
                message: "Report details could not be loaded."
            });
        }
    }
);


// ==================================================
// 10. ADMIN SMART MATCHES
// ADMIN ONLY
// ==================================================

router.get(
    "/matches",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const approvedReports = await Report.find({
                status: "approved",
                matchedReportId: null
            });

            for (const report of approvedReports) {
                try {
                    await notifyAdminsAboutPossibleMatch(report);
                } catch (error) {
                    console.error(
                        "Possible Match Notification Error:",
                        error
                    );
                }
            }

            const reports = await Report.find({
                status: "approved",
                matchedReportId: null
            })
                .select(
                    "_id reportType itemName category date location description image status"
                )
                .sort({ createdAt: -1 })
                .lean();

            return res.status(200).json({
                success: true,
                count: reports.length,
                reports
            });

        } catch (error) {
            console.error("Smart Matches Fetch Error:", error);

            return res.status(500).json({
                success: false,
                message: "Smart matching reports could not be loaded."
            });
        }
    }
);


// ==================================================
// 11. GET SINGLE REPORT DETAILS
// ADMIN: ANY REPORT
// OWNER: OWN FULL REPORT
// OTHER USERS: APPROVED/MATCHED PUBLIC DETAILS
// ==================================================

router.get(
    "/:id",
    authenticateToken,
    async (req, res) => {
        try {
            const reportId = req.params.id;

            if (!mongoose.isValidObjectId(reportId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report ID."
                });
            }

            const report = await Report.findById(reportId).lean();

            if (!report) {
                return res.status(404).json({
                    success: false,
                    message: "Report not found."
                });
            }

            const isAdmin = req.user.role === "admin";

            const isOwner =
                String(report.userId) === String(req.user.id);

            if (
                !isAdmin &&
                !isOwner &&
                !["approved", "matched"].includes(report.status)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied!"
                });
            }

            let responseReport = report;
            let relatedReports = [];

            if (!isAdmin && !isOwner) {
                responseReport = getPublicReportData(report);
            }

            // Admin can open related reports from notifications.
            if (isAdmin && req.query.relatedIds) {
                const ids = req.query.relatedIds
                    .split(",")
                    .filter(id => mongoose.isValidObjectId(id));

                if (ids.length > 2) {
                    return res.status(400).json({
                        success: false,
                        message: "Too many related report IDs."
                    });
                }

                const otherIds = ids.filter(
                    id => String(id) !== String(report._id)
                );

                if (otherIds.length) {
                    relatedReports = await Report.find({
                        _id: { $in: otherIds }
                    }).lean();
                }
            }

            // Students can see connected report after Admin match.
            if (
                !isAdmin &&
                report.status === "matched" &&
                report.matchedReportId
            ) {
                const matchedReport = await Report.findOne({
                    _id: report.matchedReportId,
                    matchedReportId: report._id,
                    status: "matched"
                }).lean();

                if (matchedReport) {
                    relatedReports = [
                        getPublicReportData(matchedReport)
                    ];
                }
            }

            return res.status(200).json({
                success: true,
                report: responseReport,
                relatedReports
            });

        } catch (error) {
            console.error("Single Report Fetch Error:", error);

            return res.status(500).json({
                success: false,
                message: "Report details could not be loaded."
            });
        }
    }
);


// ==================================================
// 12. UPDATE REPORT STATUS
// ADMIN ONLY
// ==================================================

router.patch(
    "/:id/status",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const { status } = req.body;
            const reportId = req.params.id;

            if (!mongoose.isValidObjectId(reportId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report ID."
                });
            }

            const allowedStatuses = [
                "pending",
                "approved",
                "rejected",
                "recovered"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report status."
                });
            }

            const report = await Report.findById(reportId);

            if (!report) {
                return res.status(404).json({
                    success: false,
                    message: "Report not found."
                });
            }

            if (
                report.status === "matched" &&
                status !== "recovered"
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "A matched report can only be marked as recovered."
                });
            }

            if (
                status === "recovered" &&
                report.status !== "matched" &&
                report.status !== "recovered"
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Only matched reports can be recovered."
                });
            }

            let connectedReport = null;

            if (report.matchedReportId) {
                connectedReport = await Report.findById(
                    report.matchedReportId
                );
            }

            if (status === "recovered") {
                const foundReport =
                    report.reportType === "Found"
                        ? report
                        : connectedReport;

                if (
                    !foundReport ||
                    foundReport.handoverStatus !== "received"
                ) {
                    return res.status(400).json({
                        success: false,
                        message:
                            "First receive and verify the Found item using Mark Item Received."
                    });
                }

                if (
                    report.status === "recovered" &&
                    connectedReport &&
                    connectedReport.status === "recovered"
                ) {
                    return res.status(200).json({
                        success: true,
                        message: "Reports are already recovered.",
                        report,
                        connectedReport
                    });
                }
            }

            const previousStatus = report.status;

            report.status = status;
            await report.save();

            if (status === "recovered" && connectedReport) {
                connectedReport.status = "recovered";
                await connectedReport.save();
            }

            // Notify both students after recovery.
            if (
                status === "recovered" &&
                previousStatus !== "recovered"
            ) {
                try {
                    const reportsToNotify = [
                        report,
                        ...(connectedReport ? [connectedReport] : [])
                    ];

                    for (const itemReport of reportsToNotify) {
                        await Notification.create({
                            userId: itemReport.userId,
                            title: "Item Recovered Successfully!",
                            message:
                                "The item in your " +
                                itemReport.reportType.toLowerCase() +
                                " report for " +
                                itemReport.itemName +
                                " has been handed over successfully. The administrator has marked it as recovered.",
                            type: "recovered",
                            reportId: itemReport._id,
                            relatedReportIds: connectedReport
                                ? [report._id, connectedReport._id]
                                : [report._id],
                            isRead: false
                        });
                    }

                } catch (error) {
                    console.error("Recovery Notification Error:", error);
                }
            }

            // Notify student when report is approved.
            if (
                status === "approved" &&
                previousStatus !== "approved"
            ) {
                try {
                    await Notification.create({
                        userId: report.userId,
                        title: "Report Approved!",
                        message:
                            "Your " +
                            report.reportType.toLowerCase() +
                            " report for " +
                            report.itemName +
                            " has been approved by the administrator.",
                        type: "status_update",
                        reportId: report._id,
                        isRead: false
                    });
                } catch (error) {
                    console.error("Approval Notification Error:", error);
                }
            }

            // Notify student if report rejected.
            if (
                status === "rejected" &&
                previousStatus !== "rejected"
            ) {
                await Notification.create({
                    userId: report.userId,
                    title: "Report Rejected",
                    message:
                        "Your " +
                        report.reportType.toLowerCase() +
                        " report for " +
                        report.itemName +
                        " was rejected by the administrator. Please contact the administration.",
                    type: "status_update",
                    reportId: report._id,
                    isRead: false
                });
            }

            // Check possible matches after approval.
            if (
                status === "approved" &&
                previousStatus !== "approved"
            ) {
                try {
                    await notifyAdminsAboutPossibleMatch(report);
                } catch (error) {
                    console.error("Possible Match Error:", error);
                }
            }

            return res.status(200).json({
                success: true,
                message: "Report status updated successfully.",
                report,
                connectedReport
            });

        } catch (error) {
            console.error("Status Update Error:", error);

            return res.status(500).json({
                success: false,
                message: "Report status could not be updated."
            });
        }
    }
);


// ==================================================
// 13. FINAL MATCH CONFIRMATION
// ADMIN ONLY
// ==================================================

router.patch(
    "/:id/match",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const reportId = req.params.id;

            // Accept both frontend request property names.
            const matchedReportId =
                req.body.matchedReportId ||
                req.body.foundReportId;

            if (
                !mongoose.isValidObjectId(reportId) ||
                !mongoose.isValidObjectId(matchedReportId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report ID."
                });
            }

            if (String(reportId) === String(matchedReportId)) {
                return res.status(400).json({
                    success: false,
                    message: "A report cannot match itself."
                });
            }

            const report = await Report.findById(reportId);

            const matchedReport = await Report.findById(
                matchedReportId
            );

            if (!report || !matchedReport) {
                return res.status(404).json({
                    success: false,
                    message: "One or both reports were not found."
                });
            }

            if (
                report.reportType === matchedReport.reportType
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Please select one Lost report and one Found report."
                });
            }

            if (
                report.status !== "approved" ||
                matchedReport.status !== "approved"
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Both reports must be approved before matching."
                });
            }

            if (
                report.matchedReportId ||
                matchedReport.matchedReportId
            ) {
                return res.status(400).json({
                    success: false,
                    message: "One report is already matched."
                });
            }

            const lostReport =
                report.reportType === "Lost"
                    ? report
                    : matchedReport;

            const foundReport =
                report.reportType === "Found"
                    ? report
                    : matchedReport;

            const result = calculateMatchPercentage(
                lostReport,
                foundReport
            );

            if (
                result.score < 35 ||
                result.nameSimilarity < 0.25
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "These reports do not meet the matching criteria."
                });
            }

            lostReport.status = "matched";
            lostReport.matchedReportId = foundReport._id;

            foundReport.status = "matched";
            foundReport.matchedReportId = lostReport._id;

            foundReport.handoverStatus = "not_received";
            foundReport.handoverReceivedAt = null;
            foundReport.handoverReceivedBy = null;

            await Promise.all([
                lostReport.save(),
                foundReport.save()
            ]);

            try {
                await Notification.create({
                    userId: lostReport.userId,
                    title: "Your Lost Item Has a Verified Match!",
                    message:
                        "The administrator has verified a possible match for your lost item: " +
                        lostReport.itemName +
                        ". Please wait for the administration to receive and verify the found item. You will then receive collection instructions.",
                    type: "match_confirmed",
                    reportId: lostReport._id,
                    relatedReportIds: [
                        lostReport._id,
                        foundReport._id
                    ],
                    matchPercentage: result.score,
                    isRead: false
                });

                await Notification.create({
                    userId: foundReport.userId,
                    title: "Please Hand Over the Found Item",
                    message:
                        "The administrator has verified a possible owner for " +
                        foundReport.itemName +
                        ". Please hand over this item to the administration for verification.",
                    type: "handover",
                    reportId: foundReport._id,
                    relatedReportIds: [
                        lostReport._id,
                        foundReport._id
                    ],
                    matchPercentage: result.score,
                    isRead: false
                });

                await Notification.updateMany({
                    type: "match_suggestion",
                    relatedReportIds: {
                        $all: [
                            lostReport._id,
                            foundReport._id
                        ],
                        $size: 2
                    }
                }, {
                    $set: {
                        actionRequired: false
                    }
                });

            } catch (error) {
                console.error("Match Notification Error:", error);
            }

            return res.status(200).json({
                success: true,
                message:
                    "Reports matched successfully. Both students have been notified.",
                matchPercentage: result.score,
                report: lostReport,
                matchedReport: foundReport
            });

        } catch (error) {
            console.error("Report Matching Error:", error);

            return res.status(500).json({
                success: false,
                message: "Reports could not be matched."
            });
        }
    }
);


// ==================================================
// 14. ITEM HANDOVER RECEIVED BY ADMIN
// ADMIN ONLY
// ==================================================

router.patch(
    "/:id/handover",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const reportId = req.params.id;

            if (!mongoose.isValidObjectId(reportId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report ID."
                });
            }

            const foundReport = await Report.findById(reportId);

            if (!foundReport) {
                return res.status(404).json({
                    success: false,
                    message: "Report not found."
                });
            }

            if (foundReport.reportType !== "Found") {
                return res.status(400).json({
                    success: false,
                    message:
                        "Handover must be recorded on the Found report."
                });
            }

            if (
                foundReport.status !== "matched" ||
                !foundReport.matchedReportId
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "The Found report must be matched first."
                });
            }

            if (foundReport.handoverStatus === "received") {
                return res.status(400).json({
                    success: false,
                    message: "The item has already been received."
                });
            }

            const lostReport = await Report.findById(
                foundReport.matchedReportId
            );

            if (
                !lostReport ||
                lostReport.reportType !== "Lost" ||
                String(lostReport.matchedReportId) !==
                String(foundReport._id)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "The connected Lost report is invalid."
                });
            }

            if (
                lostReport.status !== "matched" ||
                foundReport.status !== "matched"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Both reports must remain matched."
                });
            }

            foundReport.handoverStatus = "received";
            foundReport.handoverReceivedAt = new Date();
            foundReport.handoverReceivedBy = req.user.id;

            await foundReport.save();

            await Notification.create({
                userId: lostReport.userId,
                title: "Your Item Is Ready for Collection!",
                message:
                    "The administration has received and verified your lost item (" +
                    lostReport.itemName +
                    "). Please contact or visit the administration to collect your item. Bring your student identification for verification.",
                type: "handover",
                reportId: lostReport._id,
                relatedReportIds: [
                    lostReport._id,
                    foundReport._id
                ],
                actionRequired: true,
                isRead: false
            });

            await Notification.create({
                userId: foundReport.userId,
                title: "Item Received by Administration",
                message:
                    "The administration has confirmed receiving your found item (" +
                    foundReport.itemName +
                    "). Thank you for helping return the item to its owner.",
                type: "handover",
                reportId: foundReport._id,
                relatedReportIds: [
                    lostReport._id,
                    foundReport._id
                ],
                actionRequired: false,
                isRead: false
            });

            return res.status(200).json({
                success: true,
                message:
                    "Item received successfully. The Lost item owner has been notified.",
                report: foundReport,
                lostReport
            });

        } catch (error) {
            console.error("Item Handover Error:", error);

            return res.status(500).json({
                success: false,
                message: "Item handover could not be recorded."
            });
        }
    }
);


// ==================================================
// 12. DELETE REPORT
// ADMIN: ANY REPORT
// STUDENT: OWN REPORT ONLY
// ==================================================

router.delete("/:id", authenticateToken, async (req, res) => {
    try {
        const reportId = req.params.id;

        if (!mongoose.isValidObjectId(reportId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID."
            });
        }

        const report = await Report.findById(reportId);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found."
            });
        }

        if (
            req.user.role !== "admin" &&
            String(report.userId) !== String(req.user.id)
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Access denied! You can only delete your own reports."
            });
        }

        if (
            req.user.role !== "admin" &&
            ["matched", "recovered"].includes(
                String(report.status || "").toLowerCase()
            )
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "Matched or recovered reports can only be deleted by an administrator."
            });
        }

        if (report.matchedReportId) {
            const linkedReportUpdate =
                String(report.status || "").toLowerCase() === "matched"
                    ? {
                        $set: {
                            status: "approved",
                            matchedReportId: null,
                            handoverStatus: "not_received",
                            handoverReceivedAt: null,
                            handoverReceivedBy: null
                        }
                    }
                    : {
                        $set: {
                            matchedReportId: null
                        }
                    };

            await Report.findByIdAndUpdate(
                report.matchedReportId,
                linkedReportUpdate
            );
        }

        await Notification.deleteMany({
            $or: [
                { reportId: report._id },
                { relatedReportIds: report._id }
            ]
        });

        await Report.findByIdAndDelete(report._id);

        return res.status(200).json({
            success: true,
            message: "Report deleted successfully."
        });

    } catch (error) {
        console.error("Delete Report Error:", error);

        return res.status(500).json({
            success: false,
            message: "Report could not be deleted."
        });
    }
});


module.exports = router;
