
const mongoose = require("mongoose");

const hostelSchema = new mongoose.Schema(
    {
        hostelId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        hostelType: {
            type: String,
            enum: ["BOYS", "GIRLS", "UNISEX"],
            required: true
        },

        totalRooms: {
            type: Number,
            required: true,
            min: 1
        },

        totalCapacity: {
            type: Number,
            required: true,
            min: 1
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE"
        }
    },
    { timestamps: true }
);

const Hostel = mongoose.model("Hostel", hostelSchema);

module.exports = Hostel;
