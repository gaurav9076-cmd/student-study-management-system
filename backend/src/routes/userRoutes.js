const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes in this file
router.use(authMiddleware.authenticate);

// GET /api/user
router.get('/', userController.getUserProfile);

// PUT /api/user
router.put('/', userController.updateUserProfile);

module.exports = router;