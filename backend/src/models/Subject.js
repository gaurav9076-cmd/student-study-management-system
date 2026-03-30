const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional - if user-specific
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  color: {
    type: String, // UI color for display
    default: '#007bff' // Default blue color
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Subject', subjectSchema);