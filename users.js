const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// GET all users (admin only)
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).sort('name');
    res.json({ success: true, count: users.length, data: users });
  } catch (err) { next(err); }
});

// PATCH activate/deactivate user (admin)
router.patch('/:id/status', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or inactive' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

// PUT update own profile
router.put('/me', protect, async (req, res, next) => {
  try {
    const allowedFields = ['name', 'company'];
    const updates = {};
    allowedFields.forEach(f => { if (req.body[f]) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

module.exports = router;
