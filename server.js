
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ==========================================
// TEST ROUTE
// ==========================================

app.get("/", (req, res) => {
    res.send("FindIt Backend is Running!");
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// ==========================================
// PROFILE ROUTES
// ==========================================

const profileRoutes = require("./routes/profileRoutes");
app.use("/api/profile", profileRoutes);

// ==========================================
// REPORT ROUTES
// ==========================================

const reportRoutes = require("./routes/reportRoutes");
app.use("/api/reports", reportRoutes);

// ==========================================
// NOTIFICATION ROUTES
// ==========================================

const notificationRoutes = require("./routes/notificationRoutes");
app.use("/api/notifications", notificationRoutes);

// ==========================================
// MONGODB CONNECTION & SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

console.log("PORT:", PORT);
console.log("MongoDB URI Loaded:", !!process.env.MONGODB_URI);
console.log("JWT Secret Loaded:", !!process.env.JWT_SECRET);

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`FindIt Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error(
            "MongoDB Connection Failed:",
            error.message
        );

        process.exit(1);
    });
