
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const email = "admin@findit.com";
        const password = "Admin@12345";

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            existingAdmin.role = "admin";
            existingAdmin.password = await bcrypt.hash(password, 12);
            await existingAdmin.save();

            console.log("Admin account updated successfully!");
        } else {
            const hashedPassword = await bcrypt.hash(password, 12);

            await User.create({
                name: "FindIt Administrator",
                email: email,
                password: hashedPassword,
                role: "admin"
            });

            console.log("Admin account created successfully!");
        }

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
