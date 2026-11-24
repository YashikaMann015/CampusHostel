const Hostel = require("../models/Hostel");

// Create a new hostel
const createHostel = async (req, res) => {
    try {
        const {
            hostelId,
            name,
            hostelType,
            totalRooms,
            totalCapacity,
            address
        } = req.body;

        // Check required fields
        if (
            !hostelId ||
            !name ||
            !hostelType ||
            totalRooms === undefined ||
            totalCapacity === undefined ||
            !address
        ) {
            return res.status(400).json({
                message: "Please provide all required hostel details"
            });
        }

        // Check whether hostel already exists
        const existingHostel = await Hostel.findOne({ hostelId });

        if (existingHostel) {
            return res.status(409).json({
                message: "Hostel already exists"
            });
        }

        // Save hostel in MongoDB
        const hostel = await Hostel.create({
            hostelId,
            name,
            hostelType,
            totalRooms,
            totalCapacity,
            address
        });

        res.status(201).json({
            message: "Hostel created successfully",
            hostel
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// Get all hostels
const getAllHostels = async (req, res) => {
    try {
        const hostels = await Hostel.find();

        res.status(200).json({
            count: hostels.length,
            hostels
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// Get hostel by hostelId
const getHostelById = async (req, res) => {
    try {
        const hostel = await Hostel.findOne({
            hostelId: req.params.hostelId
        });

        if (!hostel) {
            return res.status(404).json({
                message: "Hostel not found"
            });
        }

        res.status(200).json({
            hostel
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// Update hostel details
const updateHostel = async (req, res) => {
    try {
        const { hostelId } = req.params;

        const {
            name,
            hostelType,
            totalRooms,
            totalCapacity,
            address,
            status
        } = req.body;

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (hostelType !== undefined) updates.hostelType = hostelType;
        if (totalRooms !== undefined) updates.totalRooms = totalRooms;
        if (totalCapacity !== undefined) updates.totalCapacity = totalCapacity;
        if (address !== undefined) updates.address = address;
        if (status !== undefined) updates.status = status;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        const hostel = await Hostel.findOneAndUpdate(
            { hostelId },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!hostel) {
            return res.status(404).json({
                message: "Hostel not found"
            });
        }

        res.status(200).json({
            message: "Hostel updated successfully",
            hostel
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// Delete hostel
const deleteHostel = async (req, res) => {
    try {
        const { hostelId } = req.params;

        const hostel = await Hostel.findOneAndDelete({ hostelId });

        if (!hostel) {
            return res.status(404).json({
                message: "Hostel not found"
            });
        }

        res.status(200).json({
            message: "Hostel deleted successfully",
            deletedHostelId: hostel.hostelId
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    createHostel,
    getAllHostels,
    getHostelById,
    updateHostel,
    deleteHostel
};