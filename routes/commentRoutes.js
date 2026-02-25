const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
    getComments,
    createComment,
    deleteComment,
    commentValidation,
} = require('../controllers/commentController');

router.get('/:postId', getComments);
router.post('/:postId', protect, commentValidation, validate, createComment);
router.delete('/:id', protect, deleteComment);

module.exports = router;
