const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes in this file
router.use(authMiddleware.authenticate);

// POST /api/devices
router.post('/', deviceController.registerDeviceToken);

// DELETE /api/devices/:id
router.delete('/:id', deviceController.unregisterDeviceToken);

module.exports = router;