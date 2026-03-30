const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication middleware
router.use(authMiddleware.authenticate);

// POST /api/uploads/:id - Upload files to a reminder
router.post(
  '/:id',
  uploadController.upload.array('files', 5), // Max 5 files at once
  uploadController.uploadFiles
);

// DELETE /api/uploads/:id/:attachmentId - Delete an attachment
router.delete('/:id/:attachmentId', uploadController.deleteAttachment);

module.exports = router;