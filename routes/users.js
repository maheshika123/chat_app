const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.userData.userId }).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Search for users by ID
router.get('/search', auth, async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const currentUser = await User.findOne({ _id: req.userData.userId });
    const friendsAndCurrentUser = [...currentUser.friends, currentUser._id];

    const users = await User.find({
      _id: { $in: [userId], $nin: friendsAndCurrentUser },
    }).select('-password');

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Add a friend
router.post('/add-friend', auth, async (req, res) => {
  try {
    const { friendId } = req.body;
    const currentUser = await User.findOne({ _id: req.userData.userId });
    const friend = await User.findOne({ _id: friendId });

    if (!friend) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (currentUser.friends.includes(friendId)) {
      return res.status(400).json({ message: 'User is already your friend' });
    }

    currentUser.friends.push(friendId);
    friend.friends.push(req.userData.userId);

    await currentUser.save();
    await friend.save();

    res.status(200).json({ message: 'Friend added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Get friends
router.get('/friends', auth, async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.userData.userId }).populate('friends', '-password');
    res.json(user.friends);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;