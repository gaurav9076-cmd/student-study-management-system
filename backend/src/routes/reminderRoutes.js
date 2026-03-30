const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes in this file
router.use(authMiddleware.authenticate);

// POST /api/reminders
router.post('/', reminderController.createReminder);

// GET /api/reminders
router.get('/', reminderController.getRemindersInRange);

// GET /api/reminders/:id
router.get('/:id', reminderController.getReminderById);

// PUT /api/reminders/:id
router.put('/:id', reminderController.updateReminder);

// DELETE /api/reminders/:id
router.delete('/:id', reminderController.deleteReminder);

// POST /api/reminders/:id/mark-done
router.post('/:id/mark-done', reminderController.markReminderDone);

// POST /api/reminders/:id/snooze
router.post('/:id/snooze', reminderController.snoozeReminder);

module.exports = router;