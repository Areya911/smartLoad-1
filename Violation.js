const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema({
  truck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck', required: true },
  truckId: { type: String, required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  driverName: { type: String },
  attemptedLoad: { type: Number, required: true },
  maxCapacity: { type: Number, required: true },
  excess: { type: Number, required: true },
  source: { type: String, enum: ['booking', 'trip_start', 'load_update'], default: 'booking' },
  actionTaken: { type: String, default: 'Automatically Blocked' },
  blockedBy: { type: String, default: 'system' },
}, { timestamps: true });

violationSchema.virtual('excessKg').get(function() {
  return this.attemptedLoad - this.maxCapacity;
});

module.exports = mongoose.model('Violation', violationSchema);
