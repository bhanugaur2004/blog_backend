const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    likePost,
    getAllTags,
    postValidation,
} = require('../controllers/postController');

router.get('/tags/all', getAllTags);
router.get('/', getPosts);
router.get('/:id', getPost);
router.post('/', protect, postValidation, validate, createPost);
router.put('/:id', protect, postValidation, validate, updatePost);
router.delete('/:id', protect, deletePost);
router.put('/:id/like', protect, likePost);

module.exports = router;
