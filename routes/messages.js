const express = require('express');
const Message = require('../models/Message');
const auth = require('../middleware/auth');

const router = express.Router();

// Get messages for a specific chat
router.get('/:chatId', auth, async (req, res) => {
  try {
    const { chatId } = req.params;

    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'username') // Populate sender details
      .populate('replyTo') // Populate replied-to message details
      .sort({ timestamp: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Send a new message
router.post('/', auth, async (req, res) => {
  try {
    const { chat, content, replyTo } = req.body;
    const sender = req.userData.userId;

    const newMessage = new Message({
      chat,
      sender,
      content,
      replyTo: replyTo || null,
    });

    await newMessage.save();

    // Populate sender and replyTo for the response
    await newMessage.populate('sender', 'username');
    await newMessage.populate('replyTo');

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;