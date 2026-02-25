const { body } = require('express-validator');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const postValidation = [
    body('title')
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage('Title is required and cannot exceed 200 characters'),
    body('content').notEmpty().withMessage('Content is required'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
];

// @desc    Get all posts (with pagination, search, tag filter)
// @route   GET /api/posts
const getPosts = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = {};

        // Text search
        if (req.query.search) {
            filter.$text = { $search: req.query.search };
        }

        // Tag filter
        if (req.query.tag) {
            filter.tags = req.query.tag.toLowerCase();
        }

        // Author filter
        if (req.query.author) {
            filter.author = req.query.author;
        }

        const [posts, total] = await Promise.all([
            Post.find(filter)
                .populate('author', 'username avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Post.countDocuments(filter),
        ]);

        res.json({
            posts,
            page,
            totalPages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single post
// @route   GET /api/posts/:id
const getPost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username avatar bio')
            .lean();

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        res.json({ post });
    } catch (error) {
        next(error);
    }
};

// @desc    Create post
// @route   POST /api/posts
const createPost = async (req, res, next) => {
    try {
        const { title, content, tags, coverImage } = req.body;

        const post = await Post.create({
            title,
            content,
            tags: tags || [],
            coverImage: coverImage || '',
            author: req.user._id,
        });

        const populated = await post.populate('author', 'username avatar');

        res.status(201).json({ post: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Update post
// @route   PUT /api/posts/:id
const updatePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Only author or admin can update
        if (
            post.author.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res
                .status(403)
                .json({ message: 'Not authorized to update this post' });
        }

        const { title, content, tags, coverImage } = req.body;
        if (title !== undefined) post.title = title;
        if (content !== undefined) post.content = content;
        if (tags !== undefined) post.tags = tags;
        if (coverImage !== undefined) post.coverImage = coverImage;

        await post.save();
        const populated = await post.populate('author', 'username avatar');

        res.json({ post: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Only author or admin can delete
        if (
            post.author.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res
                .status(403)
                .json({ message: 'Not authorized to delete this post' });
        }

        // Delete associated comments
        await Comment.deleteMany({ post: post._id });
        await post.deleteOne();

        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// @desc    Like / Unlike post
// @route   PUT /api/posts/:id/like
const likePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const userId = req.user._id.toString();
        const index = post.likes.findIndex((id) => id.toString() === userId);

        if (index === -1) {
            post.likes.push(req.user._id);
        } else {
            post.likes.splice(index, 1);
        }

        await post.save();

        res.json({ likes: post.likes, likesCount: post.likes.length });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all unique tags
// @route   GET /api/posts/tags/all
const getAllTags = async (req, res, next) => {
    try {
        const tags = await Post.aggregate([
            { $unwind: '$tags' },
            { $group: { _id: '$tags', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 50 },
        ]);

        res.json({ tags: tags.map((t) => ({ name: t._id, count: t.count })) });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    likePost,
    getAllTags,
    postValidation,
};
