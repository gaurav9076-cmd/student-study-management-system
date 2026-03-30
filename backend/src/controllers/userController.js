const User = require('../models/User');

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update user preferences
exports.updateUserProfile = async (req, res) => {
  try {
    const { timezone, notifyByPush, notifyByEmail, defaultReminderTime } = req.body;
    
    const updates = {};
    
    if (timezone !== undefined) updates['timezone'] = timezone;
    if (notifyByPush !== undefined) updates['preferences.notifyByPush'] = notifyByPush;
    if (notifyByEmail !== undefined) updates['preferences.notifyByEmail'] = notifyByEmail;
    if (defaultReminderTime !== undefined) updates['preferences.defaultReminderTime'] = defaultReminderTime;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};