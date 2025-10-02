
const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender: { type: String, ref: 'User', required: true },
  chat: { type: String, required: true }, // Added chat field
  content: { type: String, required: true },
  replyTo: { type: String, ref: 'Message', default: null }, // Added replyTo field
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Message', MessageSchema);
