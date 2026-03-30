// worker/notificationWorker.js
const mongoose = require('mongoose');
const Reminder = require('../src/models/Reminder');
const User = require('../src/models/User');
const DeviceToken = require('../src/models/DeviceToken');
const NotificationLog = require('../src/models/NotificationLog');

// Load environment variables
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/revision_app', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB for worker');
  startWorker();
});

// Simulate sending a push notification
async function sendPushNotification(userId, deviceTokens, payload) {
  // In a real implementation, you would use a service like FCM or Web Push
  console.log(`Sending push notification to user ${userId}:`, payload);
  
  // Simulate success/failure
  const success = Math.random() > 0.2; // 80% success rate
  
  return {
    success,
    messageId: success ? `msg_${Date.now()}` : null
  };
}

// Simulate sending an email
async function sendEmailNotification(userId, user, payload) {
  // In a real implementation, you would use a service like SendGrid or Nodemailer
  console.log(`Sending email notification to user ${userId} (${user.email}):`, payload);
  
  // Simulate success/failure
  const success = Math.random() > 0.1; // 90% success rate
  
  return {
    success
  };
}

async function processDueReminders() {
  try {
    console.log('Checking for due reminders...');
    
    // Find reminders that are due (reminderAt <= now) and not yet notified
    const now = new Date();
    const dueReminders = await Reminder.find({
      reminderAt: { $lte: now },
      status: 'pending',
      notifiedAt: null
    }).populate('userId');
    
    console.log(`Found ${dueReminders.length} due reminders`);
    
    for (const reminder of dueReminders) {
      try {
        console.log(`Processing reminder: ${reminder._id} for user: ${reminder.userId._id}`);
        
        // Get user details
        const user = reminder.userId;
        if (!user) {
          console.error(`User not found for reminder: ${reminder._id}`);
          continue;
        }
        
        // Create notification payload
        const payload = {
          title: reminder.topic,
          body: reminder.subject || 'Time for your revision!',
          url: `/reminders/${reminder._id}`
        };
        
        // Get user's active device tokens
        const deviceTokens = await DeviceToken.find({
          userId: user._id,
          isActive: true
        });
        
        // Send push notifications
        if (user.preferences.notifyByPush && deviceTokens.length > 0) {
          console.log(`Sending push notifications to ${deviceTokens.length} devices`);
          
          for (const deviceToken of deviceTokens) {
            try {
              const result = await sendPushNotification(user._id, [deviceToken.token], payload);
              
              // Log the notification
              await NotificationLog.create({
                reminderId: reminder._id,
                userId: user._id,
                channel: 'push',
                status: result.success ? 'sent' : 'failed',
                payload,
                error: result.success ? null : 'Failed to send push notification'
              });
              
              // If push failed, mark device as inactive after repeated failures
              if (!result.success) {
                console.error(`Failed to send push to device: ${deviceToken._id}`);
                // In a real implementation, you would track failure counts
                // and mark device as inactive after repeated failures
              }
            } catch (error) {
              console.error(`Error sending push to device ${deviceToken._id}:`, error);
              
              // Log the failure
              await NotificationLog.create({
                reminderId: reminder._id,
                userId: user._id,
                channel: 'push',
                status: 'failed',
                payload,
                error: error.message
              });
            }
          }
        }
        
        // Send email notification
        if (user.preferences.notifyByEmail) {
          try {
            const result = await sendEmailNotification(user._id, user, payload);
            
            // Log the notification
            await NotificationLog.create({
              reminderId: reminder._id,
              userId: user._id,
              channel: 'email',
              status: result.success ? 'sent' : 'failed',
              payload,
              error: result.success ? null : 'Failed to send email'
            });
            
            if (!result.success) {
              console.error(`Failed to send email to user: ${user._id}`);
            }
          } catch (error) {
            console.error(`Error sending email to user ${user._id}:`, error);
            
            // Log the failure
            await NotificationLog.create({
              reminderId: reminder._id,
              userId: user._id,
              channel: 'email',
              status: 'failed',
              payload,
              error: error.message
            });
          }
        }
        
        // Mark reminder as notified
        reminder.status = 'notified';
        reminder.notifiedAt = new Date();
        await reminder.save();
        
        console.log(`Successfully processed reminder: ${reminder._id}`);
      } catch (error) {
        console.error(`Error processing reminder ${reminder._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error in notification worker:', error);
  }
}

function startWorker() {
  console.log('Starting notification worker...');
  
  // Process due reminders immediately
  processDueReminders();
  
  // Schedule to run every minute
  setInterval(processDueReminders, 60 * 1000);
  
  // Also process on SIGTERM for graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('Shutting down notification worker...');
    await mongoose.connection.close();
    process.exit(0);
  });
}

module.exports = { startWorker };