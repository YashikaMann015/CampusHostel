
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createStaff2 = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingUser = await User.findOne({
            email: "staff2@campushostel.local"
        });

        if (existingUser) {
            console.log("Second staff account already exists!");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            "Staff2@CampusHostel2026!",
            10
        );

        await User.create({
            name: "Hostel Staff 2",
            email: "staff2@campushostel.local",
            password: hashedPassword,
            role: "STAFF"
        });

        console.log("Second STAFF account created successfully!");

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createStaff2();
