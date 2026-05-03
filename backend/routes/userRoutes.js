const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Sequence = require('../models/Sequence');

// Helper to get next code
async function getNextCode(prefix) {
  const sequence = await Sequence.findOneAndUpdate(
    { id: prefix },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${prefix}_${sequence.seq.toString().padStart(3, '0')}`;
}

// Create User (Admin)
router.post('/', async (req, res) => {
  try {
    const { name, email, password, role, batch, permissions, dateOfBirth, phone, address } = req.body;
    
    // Check if email exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    let code = '';
    if (role === 'student') {
      if (!batch) return res.status(400).json({ message: 'Batch is required for students' });
      code = await getNextCode(batch);
    } else if (role === 'instructor') {
      code = await getNextCode('INS');
    }

    const user = new User({
      name, email, password, role, batch, code, permissions,
      dateOfBirth, phone, address,
      isActive: true
    });

    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update User (Admin)
router.put('/:id', async (req, res) => {
  try {
    const { name, password, permissions, isActive, dateOfBirth, phone, address } = req.body;
    
    const updateData = { name, permissions, isActive, dateOfBirth, phone, address };
    if (password) updateData.password = password;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get a single user (Admin)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users (Admin/Filtered)
router.get('/', async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mock Login logic
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.password !== password) return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle User Status (Admin)
router.put('/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.isActive = !user.isActive;
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete User (Admin)
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
