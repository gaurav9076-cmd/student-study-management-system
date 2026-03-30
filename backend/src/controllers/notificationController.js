const NotificationLog = require('../models/NotificationLog');

// Get notification logs
exports.getNotificationLogs = async (req, res) => {
  try {
    const { userId, from, to } = req.query;
    
    // Build query
    const query = {};
    
    // If admin, allow filtering by userId, otherwise restrict to own logs
    if (req.user && req.user.role === 'admin' && userId) {
      query.userId = userId;
    } else {
      query.userId = req.userId;
    }
    
    // Date range filtering
    if (from || to) {
      query.sentAt = {};
      if (from) query.sentAt.$gte = new Date(from);
      if (to) query.sentAt.$lte = new Date(to);
    }
    
    const logs = await NotificationLog.find(query)
      .sort({ sentAt: -1 })
      .populate('reminderId', 'topic subject')
      .limit(100); // Limit to prevent excessive data
    
    res.status(200).json(logs);
  } catch (error) {
    console.error('Get notification logs error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};