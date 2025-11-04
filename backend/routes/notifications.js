const express = require('express');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const router = express.Router();

// Get notifications for user
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create notification (internal function)
const createNotification = async (recipient, type, title, message, data = {}) => {
  try {
    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      data
    });

    // Emit socket event for real-time notification
    const io = require('../server').io;
    io.to(recipient.toString()).emit('new-notification', notification);

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

module.exports = { router, createNotification };
