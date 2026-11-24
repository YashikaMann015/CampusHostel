const User = require("../models/User");

// Get user profile
const getProfile = async (req, res) => {
    try {
        const user = await User.findOne({
            authUserId: req.user.userId
        });

        if (!user) {
            return res.status(404).json({
                message: "User profile not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// Create user profile
const createProfile = async (req, res) => {
    try {
        const {
            name,
            email,
            role,
            hostelId,
            roomNo,
            department,
            phone
        } = req.body;

        if (!name || !email || !req.user.role) {
            return res.status(400).json({
                message: "Name, email and role are required"
            });
        }

        const existingUser = await User.findOne({
            authUserId: req.user.userId
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Profile already exists"
            });
        }

        const user = await User.create({
            authUserId: req.user.userId,
            name,
            email,
            role: req.user.role,
            hostelId,
            roomNo,
            department,
            phone
        });

        res.status(201).json({
            message: "Profile created successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

// Update user profile
const updateProfile = async (req, res) => {
    try {
        const {
            name,
            hostelId,
            roomNo,
            department,
            phone
        } = req.body;

        // Only allow these profile fields to be updated
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (hostelId !== undefined) updates.hostelId = hostelId;
        if (roomNo !== undefined) updates.roomNo = roomNo;
        if (department !== undefined) updates.department = department;
        if (phone !== undefined) updates.phone = phone;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        const user = await User.findOneAndUpdate(
            { authUserId: req.user.userId },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                message: "User profile not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// Delete user profile (Warden/Admin only)
const deleteProfile = async (req, res) => {
    try {
        const { profileId } = req.params;

        const user = await User.findByIdAndDelete(profileId);

        if (!user) {
            return res.status(404).json({
                message: "User profile not found"
            });
        }

        res.status(200).json({
            message: "User profile deleted successfully",
            deletedUserId: user._id
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const verifyStaff = async (req, res) => {
    try {
        const { authUserId } = req.params;

        const user = await User.findOne({ authUserId });

        if (!user) {
            return res.status(404).json({
                message: "User profile not found"
            });
        }

        if (user.role !== "STAFF") {
            return res.status(403).json({
                message: "This user is not a staff member"
            });
        }

        return res.status(200).json({
            message: "Staff verified successfully",
            user: {
                authUserId: user.authUserId,
                role: user.role,
                name: user.name
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Staff verification failed",
            error: error.message
        });
    }
};

// Get all staff members (Internal Service)
const getAllStaff = async (req, res) => {
    try {
        const staffMembers = await User.find(
            { role: "STAFF" },
            {
                authUserId: 1,
                name: 1,
                role: 1,
                department: 1
            }
        ).sort({ name: 1 });

        res.status(200).json({
            success: true,
            message: "Staff members fetched successfully",
            count: staffMembers.length,
            staffMembers
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch staff members",
            error: error.message
        });
    }
};

module.exports = {
    getProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    verifyStaff,
    getAllStaff
};
