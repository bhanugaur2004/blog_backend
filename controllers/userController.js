const { body } = require('express-validator');
const User = require('../models/User');
const Post = require('../models/Post');

const updateProfileValidation = [
    body('username')
        .optional()
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be 3-30 characters'),
    body('bio')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Bio cannot exceed 500 characters'),
];

// @desc    Get user profile
// @route   GET /api/users/:id
const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).lean();

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const postCount = await Post.countDocuments({ author: user._id });

        res.json({ user: { ...user, postCount } });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res, next) => {
    try {
        const { username, bio, avatar } = req.body;
        const updates = {};

        if (username !== undefined) {
            const existing = await User.findOne({
                username,
                _id: { $ne: req.user._id },
            });
            if (existing) {
                return res.status(400).json({ message: 'Username already taken' });
            }
            updates.username = username;
        }

        if (bio !== undefined) updates.bio = bio;
        if (avatar !== undefined) updates.avatar = avatar;

        const user = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        });

        res.json({ user });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all users (admin)
// @route   GET /api/users
const getUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
            User.countDocuments(),
        ]);

        res.json({
            users,
            page,
            totalPages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Cannot delete admin user' });
        }

        // Delete user's posts and comments
        await Post.deleteMany({ author: user._id });
        const Comment = require('../models/Comment');
        await Comment.deleteMany({ author: user._id });
        await user.deleteOne();

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProfile,
    updateProfile,
    getUsers,
    deleteUser,
    updateProfileValidation,
};
