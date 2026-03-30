const DeviceToken = require('../models/DeviceToken');

// Register a device token
exports.registerDeviceToken = async (req, res) => {
  try {
    const { token, platform } = req.body;
    
    // Check if token already exists for this user
    let deviceToken = await DeviceToken.findOne({
      userId: req.userId,
      token
    });
    
    if (deviceToken) {
      // Update existing token
      deviceToken.platform = platform;
      deviceToken.isActive = true;
      deviceToken.lastSeenAt = new Date();
      await deviceToken.save();
    } else {
      // Create new device token
      deviceToken = new DeviceToken({
        userId: req.userId,
        token,
        platform
      });
      await deviceToken.save();
    }
    
    res.status(201).json(deviceToken);
  } catch (error) {
    console.error('Register device token error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Unregister a device token
exports.unregisterDeviceToken = async (req, res) => {
  try {
    const deviceToken = await DeviceToken.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });
    
    if (!deviceToken) {
      return res.status(404).json({ message: 'Device token not found' });
    }
    
    res.status(200).json({ message: 'Device unregistered successfully' });
  } catch (error) {
    console.error('Unregister device token error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};