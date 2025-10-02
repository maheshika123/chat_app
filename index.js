require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const messageRoutes = require('./routes/messages'); // Add this line
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes); // Add this line

io.on('connection', (socket) => {
  console.log('a user connected', socket.id);

  socket.on('joinRoom', (chatId) => { // Changed userId to chatId
    socket.join(chatId);
    console.log(`User ${socket.id} joined room ${chatId}`); // Changed userId to chatId
  });

  socket.on('sendMessage', async ({ sender, chat, content, replyTo }) => {
    const message = new Message({ sender, chat, content, replyTo });
    await message.save();

    // Populate sender and replyTo for the emitted message
    await message.populate('sender', 'username');
    await message.populate('replyTo');

    io.to(chat).emit('receiveMessage', message); // Emit to the chat room
  });

  socket.on('call-user', ({ userToCall, signalData, from }) => {
    io.to(userToCall).emit('call-user', { signal: signalData, from });
  });

  socket.on('accept-call', (data) => {
    io.to(data.to).emit('call-accepted', data.signal);
  });

  socket.on('end-call', (data) => {
    io.to(data.to).emit('call-ended');
  });

  socket.on('disconnect', () => {
    console.log('user disconnected', socket.id);
  });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    server.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB', err);
  });