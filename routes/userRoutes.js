const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
    getProfile,
    updateProfile,
    getUsers,
    deleteUser,
    updateProfileValidation,
} = require('../controllers/userController');

router.get('/', protect, requireAdmin, getUsers);
router.get('/:id', getProfile);
router.put('/profile', protect, updateProfileValidation, validate, updateProfile);
router.delete('/:id', protect, requireAdmin, deleteUser);

module.exports = router;
