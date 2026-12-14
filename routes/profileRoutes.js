
const express = require("express");
const User = require("../models/User");

const {
    authenticateToken
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// PROFILE RESPONSE
// ==========================================

function getProfileData(user) {
    return {
        id: user._id.toString(),
        name: user.name || "",
        email: user.email || "",
        role: user.role || "user",
        phone: user.phone || "",
        studentId: user.studentId || "",
        about: user.about || "",
        profileImage: user.profileImage || ""
    };
}

// ==========================================
// IMAGE VALIDATION
// ==========================================

function validateImage(imageData) {

    const match = imageData.match(
        /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/
    );

    if (!match) {
        return false;
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const buffer = Buffer.from(base64Data, "base64");

    // Validate Base64 data
    if (
        buffer.length === 0 ||
        buffer.toString("base64") !== base64Data
    ) {
        return false;
    }

    // Maximum image size: 1 MB
    if (buffer.length > 1024 * 1024) {
        return false;
    }

    // Check actual image signature
    let validSignature = false;

    if (mimeType === "image/png") {
        validSignature =
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
            );
    }

    if (mimeType === "image/jpeg") {
        validSignature =
            buffer.length >= 3 &&
            buffer[0] === 255 &&
            buffer[1] === 216 &&
            buffer[2] === 255;
    }

    if (mimeType === "image/gif") {
        const signature = buffer.subarray(0, 6).toString();

        validSignature =
            signature === "GIF87a" ||
            signature === "GIF89a";
    }

    if (mimeType === "image/webp") {
        validSignature =
            buffer.length >= 12 &&
            buffer.subarray(0, 4).toString() === "RIFF" &&
            buffer.subarray(8, 12).toString() === "WEBP";
    }

    return validSignature;
}

// ==========================================
// GET LOGGED-IN USER PROFILE
// ==========================================

router.get("/", authenticateToken, async (req, res) => {

    try {

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile loaded successfully.",
            profile: getProfileData(user)
        });

    } catch (error) {

        console.error("Get Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load profile."
        });
    }
});

// ==========================================
// UPDATE LOGGED-IN USER PROFILE
// ==========================================

router.put("/", authenticateToken, async (req, res) => {

    try {

        const {
            name,
            phone,
            studentId,
            about,
            profileImage
        } = req.body;

        // ======================================
        // NAME VALIDATION
        // ======================================

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name (maximum 100 characters)."
            });
        }

        // ======================================
        // TEXT VALIDATION
        // ======================================

        if (
            (phone !== undefined && typeof phone !== "string") ||
            (studentId !== undefined && typeof studentId !== "string") ||
            (about !== undefined && typeof about !== "string")
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile information."
            });
        }

        const cleanPhone = (phone || "").trim();
        const cleanStudentId = (studentId || "").trim();
        const cleanAbout = (about || "").trim();

        if (cleanPhone.length > 30) {
            return res.status(400).json({
                success: false,
                message: "Phone number is too long."
            });
        }

        if (cleanStudentId.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Student ID is too long."
            });
        }

        if (cleanAbout.length > 500) {
            return res.status(400).json({
                success: false,
                message: "About cannot exceed 500 characters."
            });
        }

        // ======================================
        // PROFILE IMAGE VALIDATION
        // ======================================

        if (
            profileImage !== undefined &&
            typeof profileImage !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile image."
            });
        }

        if (
            profileImage &&
            !validateImage(profileImage)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid image. Select a valid JPG, PNG, WEBP or GIF image up to 1 MB."
            });
        }

        // ======================================
        // UPDATE DATA
        // ======================================

        const updateData = {
            name: name.trim(),
            phone: cleanPhone,
            studentId: cleanStudentId,
            about: cleanAbout
        };

        // Keep existing image if no new image was sent.
        // Empty string removes the saved image.
        if (profileImage !== undefined) {
            updateData.profileImage = profileImage;
        }

        // ======================================
        // SAVE TO MONGODB
        // ======================================

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile and picture saved successfully in MongoDB!",
            profile: getProfileData(updatedUser)
        });

    } catch (error) {

        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save profile. Please try again."
        });
    }
});

module.exports = router;
