const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes in this file
router.use(authMiddleware.authenticate);

// GET /api/notifications
router.get('/', notificationController.getNotificationLogs);

module.exports = router;