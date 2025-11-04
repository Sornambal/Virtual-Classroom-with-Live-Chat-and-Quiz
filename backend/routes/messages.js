const express = require('express');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const router = express.Router();

// Get messages for a classroom
router.get('/classroom/:classroomId', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      classroom: req.params.classroomId,
      $or: [
        { isPrivate: false },
        { recipients: req.user.id }
      ]
    })
    .populate('sender', 'name email')
    .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Send message
router.post('/', auth, async (req, res) => {
  try {
    const { classroom, content, messageType, isPrivate, recipients } = req.body;

    const message = await Message.create({
      classroom,
      sender: req.user.id,
      content,
      messageType: messageType || 'text',
      isPrivate: isPrivate || false,
      recipients: recipients || []
    });

    await message.populate('sender', 'name email');
    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete message (only sender or teacher can delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if user can delete this message
    if (message.sender.toString() !== req.user.id && req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }

    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
