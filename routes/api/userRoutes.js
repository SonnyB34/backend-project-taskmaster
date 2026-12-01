import express from 'express';
import User from '../../models/User.js';
import { signToken } from '../../utils/auth.js';

const router = express.Router();

// REGISTER: POST /api/users/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Already have that email
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Create the user. The pre-save hook scrambles the password automatically.
    const user = await User.create({ username, email, password });

    // Send back the user, but NEVER the password
    res
      .status(201)
      .json({ _id: user._id, username: user.username, email: user.email });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// LOGIN: POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    // checks whether the email OR password is wrong,
    // so a sneaky person can't learn which emails exist.
    if (!user || !(await user.isCorrectPassword(password))) {
      return res.status(400).json({ message: 'Incorrect email or password' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: { _id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
