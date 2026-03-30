const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimetype: String,
  size: Number,
  path: String,
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

const reminderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topic: {
    type: String,
    required: true,
    trim: true
  },
  subject: {
    type: String,
    trim: true
  },
  reminderAt: {
    type: Date,
    required: true
  },
  notes: {
    type: String
  },
  youtubeLinks: [{
    type: String,
    validate: {
      validator: function(v) {
        // Simple validation for YouTube URLs
        return /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|\?v=)([^#\&\?]*).*/.test(v);
      },
      message: props => `${props.value} is not a valid YouTube URL!`
    }
  }],
  attachments: [attachmentSchema],
  recurrence: {
    type: Object, // Can be expanded for custom recurrence rules
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'notified', 'done', 'cancelled'],
    default: 'pending'
  },
  snoozeUntil: {
    type: Date
  },
  notifiedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for performance
reminderSchema.index({ userId: 1 });
reminderSchema.index({ reminderAt: 1, status: 1 });
reminderSchema.index({ userId: 1, reminderAt: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);