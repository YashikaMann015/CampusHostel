const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        authUserId: {
            type: String,
            required: true,
            unique: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        role: {
            type: String,
            enum: ["STUDENT", "STAFF", "WARDEN", "ADMIN"],
            required: true
        },

        hostelId: {
            type: String,
            default: null
        },

        roomNo: {
            type: String,
            default: null
        },

        department: {
            type: String,
            default: null
        },

        phone: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema, "userprofiles");

module.exports = User;
