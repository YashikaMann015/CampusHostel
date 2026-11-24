require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createWarden = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "warden@campushostel.local";
        const password = "Warden@CampusHostel2026!";

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("Warden account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name: "Hostel Warden",
            email,
            password: hashedPassword,
            role: "WARDEN"
        });

        console.log("WARDEN account created successfully!");
        console.log("Email:", email);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createWarden();
