const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
  reminderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reminder',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  channel: {
    type: String,
    enum: ['push', 'email'],
    required: true
  },
  sentAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['sent', 'failed'],
    required: true
  },
  payload: {
    type: mongoose.Schema.Types.Mixed
  },
  error: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes for performance
notificationLogSchema.index({ reminderId: 1 });
notificationLogSchema.index({ userId: 1 });
notificationLogSchema.index({ sentAt: 1 });

module.exports = mongoose.model('NotificationLog', notificationLogSchema);