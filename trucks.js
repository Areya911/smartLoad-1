const express = require('express');
const router = express.Router();
const Truck = require('../models/Truck');
const Violation = require('../models/Violation');
const { protect, authorize } = require('../middleware/auth');

// GET all trucks
router.get('/', protect, async (req, res, next) => {
  try {
    const trucks = await Truck.find().populate('driver', 'name email');
    res.json({ success: true, count: trucks.length, data: trucks });
  } catch (err) { next(err); }
});

// GET single truck
router.get('/:id', protect, async (req, res, next) => {
  try {
    const truck = await Truck.findById(req.params.id).populate('driver', 'name email');
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    res.json({ success: true, data: truck });
  } catch (err) { next(err); }
});

// POST create truck (admin only)
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const truck = await Truck.create(req.body);
    res.status(201).json({ success: true, data: truck });
  } catch (err) { next(err); }
});

// PUT update truck (admin only)
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const truck = await Truck.findById(req.params.id);
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });

    // ─── STRICT SERVER-SIDE OVERLOAD ENFORCEMENT ──────────────────────────────
    const newLoad = req.body.currentLoad !== undefined ? Number(req.body.currentLoad) : truck.currentLoad;
    const maxCap = req.body.maxCapacity !== undefined ? Number(req.body.maxCapacity) : truck.maxCapacity;

    if (newLoad > maxCap) {
      // Log the violation
      await Violation.create({
        truck: truck._id, truckId: truck.truckId,
        driver: truck.driver, driverName: req.body.driverName || 'Unknown',
        attemptedLoad: newLoad, maxCapacity: maxCap,
        excess: newLoad - maxCap, source: 'load_update',
        actionTaken: 'Load Update Blocked',
      });

      // BLOCK — never allow overload through
      return res.status(422).json({
        success: false,
        overloadBlocked: true,
        code: 'OVERLOAD_BLOCKED',
        message: `Overloading not permitted. Load (${newLoad}kg) exceeds max capacity (${maxCap}kg) by ${newLoad - maxCap}kg.`,
      });
    }

    Object.assign(truck, req.body);
    await truck.save();
    res.json({ success: true, data: truck });
  } catch (err) { next(err); }
});

// DELETE truck (admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const truck = await Truck.findByIdAndDelete(req.params.id);
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    res.json({ success: true, message: 'Truck deleted' });
  } catch (err) { next(err); }
});

// GET truck violations
router.get('/:id/violations', protect, authorize('admin'), async (req, res, next) => {
  try {
    const truck = await Truck.findById(req.params.id);
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    const violations = await Violation.find({ truck: truck._id }).sort('-createdAt');
    res.json({ success: true, count: violations.length, data: violations });
  } catch (err) { next(err); }
});

module.exports = router;
