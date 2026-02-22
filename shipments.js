const express = require('express');
const router = express.Router();
const Shipment = require('../models/Shipment');
const Truck = require('../models/Truck');
const Violation = require('../models/Violation');
const { protect, authorize } = require('../middleware/auth');

// GET all shipments
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'shipper') filter.shipper = req.user._id;
    const shipments = await Shipment.find(filter).populate('truck shipper', 'truckId name email').sort('-createdAt');
    res.json({ success: true, count: shipments.length, data: shipments });
  } catch (err) { next(err); }
});

// POST create shipment — STRICT OVERLOAD CHECK
router.post('/', protect, authorize('shipper', 'admin'), async (req, res, next) => {
  try {
    const { truck: truckId, weight, from, to, cargoType, preferredDate } = req.body;

    if (!truckId || !weight || !from || !to || !cargoType || !preferredDate) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const truck = await Truck.findById(truckId).populate('driver', 'name');
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });

    const cargoWeight = Number(weight);

    // ─── MANDATORY SERVER-SIDE OVERLOAD PREVENTION ────────────────────────────
    // This check cannot be bypassed by frontend manipulation
    if (cargoWeight > truck.maxCapacity) {
      const excess = cargoWeight - truck.maxCapacity;

      // Log to violations table
      await Violation.create({
        truck: truck._id, truckId: truck.truckId,
        driver: truck.driver?._id, driverName: truck.driver?.name || 'Unassigned',
        attemptedLoad: cargoWeight, maxCapacity: truck.maxCapacity,
        excess, source: 'booking',
        actionTaken: 'Booking Blocked',
      });

      // Return 422 — booking is BLOCKED, no shipment created
      return res.status(422).json({
        success: false,
        overloadBlocked: true,
        code: 'OVERLOAD_BLOCKED',
        message: `Overloading not permitted. Cargo weight (${cargoWeight}kg) exceeds truck max capacity (${truck.maxCapacity}kg) by ${excess}kg. Please reduce cargo weight.`,
        details: {
          cargoWeight, maxCapacity: truck.maxCapacity, excess,
          truck: truck.truckId,
        },
      });
    }

    // Determine safety status
    const pct = (cargoWeight / truck.maxCapacity) * 100;
    const safetyStatus = pct >= 90 ? 'NEAR_LIMIT' : 'SAFE';

    const shipment = await Shipment.create({
      shipper: req.user._id, truck: truck._id,
      from, to, cargoType, weight: cargoWeight,
      preferredDate, safetyStatus,
    });

    res.status(201).json({ success: true, data: shipment });
  } catch (err) { next(err); }
});

// PUT update shipment status
router.put('/:id/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const shipment = await Shipment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    res.json({ success: true, data: shipment });
  } catch (err) { next(err); }
});

// GET all violations (admin only)
router.get('/violations/all', protect, authorize('admin'), async (req, res, next) => {
  try {
    const violations = await Violation.find().populate('truck driver').sort('-createdAt');
    res.json({ success: true, count: violations.length, data: violations });
  } catch (err) { next(err); }
});

module.exports = router;
