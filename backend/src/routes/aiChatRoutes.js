const express = require('express');
const router = express.Router();
const aiChatController = require('../controllers/aiChatController');
const { authenticate } = require('../middleware/authMiddleware');

// All AI chat routes require authentication
router.use(authenticate);

// Send a message to AI tutor
router.post('/chat', aiChatController.sendMessage);

// Clear conversation history
router.delete('/history', aiChatController.clearHistory);

// Get suggested questions
router.get('/suggestions', aiChatController.getSuggestions);

// Quick explain a topic
router.post('/explain', aiChatController.quickExplain);

module.exports = router;
