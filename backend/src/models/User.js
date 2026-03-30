const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  passwordHash: {
    type: String,
    required: false // Not required if using third-party auth
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  preferences: {
    notifyByPush: {
      type: Boolean,
      default: true
    },
    notifyByEmail: {
      type: Boolean,
      default: true
    },
    defaultReminderTime: {
      type: String,
      default: '09:00'
    },
    language: {
      type: String,
      default: 'en'
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);