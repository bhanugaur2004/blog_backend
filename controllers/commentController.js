const { body } = require('express-validator');
const Comment = require('../models/Comment');

const commentValidation = [
    body('text')
        .trim()
        .isLength({ min: 1, max: 1000 })
        .withMessage('Comment must be 1-1000 characters'),
];

// @desc    Get comments for a post
// @route   GET /api/comments/:postId
const getComments = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const [comments, total] = await Promise.all([
            Comment.find({ post: req.params.postId })
                .populate('author', 'username avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Comment.countDocuments({ post: req.params.postId }),
        ]);

        res.json({
            comments,
            page,
            totalPages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create comment
// @route   POST /api/comments/:postId
const createComment = async (req, res, next) => {
    try {
        const comment = await Comment.create({
            text: req.body.text,
            author: req.user._id,
            post: req.params.postId,
        });

        const populated = await comment.populate('author', 'username avatar');

        res.status(201).json({ comment: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
const deleteComment = async (req, res, next) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Only comment author or admin can delete
        if (
            comment.author.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res
                .status(403)
                .json({ message: 'Not authorized to delete this comment' });
        }

        await comment.deleteOne();

        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getComments,
    createComment,
    deleteComment,
    commentValidation,
};
