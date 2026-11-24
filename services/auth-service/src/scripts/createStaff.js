
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createStaff = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "staff@campushostel.local";
        const password = "Staff@CampusHostel2026!";

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("Staff account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name: "Hostel Staff",
            email,
            password: hashedPassword,
            role: "STAFF"
        });

        console.log("STAFF account created successfully!");
        console.log("Email:", email);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createStaff();
