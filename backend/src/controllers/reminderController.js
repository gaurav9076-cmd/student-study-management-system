const Reminder = require('../models/Reminder');

// Create a new reminder
exports.createReminder = async (req, res) => {
  try {
    const { topic, subject, reminderAt, notes, youtubeLinks, recurrence } = req.body;
    
    const reminder = new Reminder({
      userId: req.userId,
      topic,
      subject,
      reminderAt: new Date(reminderAt),
      notes,
      youtubeLinks: youtubeLinks || [],
      recurrence: recurrence || null
    });
    
    await reminder.save();
    res.status(201).json(reminder);
  } catch (error) {
    console.error('Create reminder error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get reminders in a date range
exports.getRemindersInRange = async (req, res) => {
  try {
    const { from, to } = req.query;
    
    const query = {
      userId: req.userId
    };
    
    if (from || to) {
      query.reminderAt = {};
      if (from) query.reminderAt.$gte = new Date(from);
      if (to) query.reminderAt.$lte = new Date(to);
    }
    
    const reminders = await Reminder.find(query).sort({ reminderAt: 1 });
    res.status(200).json(reminders);
  } catch (error) {
    console.error('Get reminders error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get a single reminder
exports.getReminderById = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.userId
    });
    
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    
    res.status(200).json(reminder);
  } catch (error) {
    console.error('Get reminder error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update a reminder
exports.updateReminder = async (req, res) => {
  try {
    const { topic, subject, reminderAt, notes, youtubeLinks, recurrence } = req.body;
    
    const updates = {};
    if (topic !== undefined) updates.topic = topic;
    if (subject !== undefined) updates.subject = subject;
    if (reminderAt !== undefined) updates.reminderAt = new Date(reminderAt);
    if (notes !== undefined) updates.notes = notes;
    if (youtubeLinks !== undefined) updates.youtubeLinks = youtubeLinks;
    if (recurrence !== undefined) updates.recurrence = recurrence;
    
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    
    res.status(200).json(reminder);
  } catch (error) {
    console.error('Update reminder error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a reminder
exports.deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: { status: 'cancelled' } },
      { new: true }
    );
    
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    
    res.status(200).json({ message: 'Reminder cancelled successfully' });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Mark reminder as done
exports.markReminderDone = async (req, res) => {
  try {
    const updates = {
      status: 'done'
    };
    
    // Optionally accept doneAt from request body
    if (req.body.doneAt) {
      updates.doneAt = new Date(req.body.doneAt);
    }
    
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updates },
      { new: true }
    );
    
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    
    res.status(200).json(reminder);
  } catch (error) {
    console.error('Mark reminder done error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Snooze a reminder
exports.snoozeReminder = async (req, res) => {
  try {
    const { snoozeUntil } = req.body;
    
    if (!snoozeUntil) {
      return res.status(400).json({ message: 'snoozeUntil is required' });
    }
    
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        $set: {
          snoozeUntil: new Date(snoozeUntil),
          status: 'pending',
          reminderAt: new Date(snoozeUntil)
        }
      },
      { new: true }
    );
    
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    
    res.status(200).json(reminder);
  } catch (error) {
    console.error('Snooze reminder error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};