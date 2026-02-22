const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipmentId: { type: String, unique: true },
  shipper: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  truck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck', required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  cargoType: { type: String, required: true },
  weight: { type: Number, required: true, min: 1, comment: 'in kg' },
  preferredDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  safetyStatus: { type: String, enum: ['SAFE', 'NEAR_LIMIT', 'OVERLOAD'], default: 'SAFE' },
  blockedAttempt: { type: Boolean, default: false },
}, { timestamps: true });

// Auto-generate shipment ID
shipmentSchema.pre('save', async function(next) {
  if (!this.shipmentId) {
    const count = await mongoose.model('Shipment').countDocuments();
    this.shipmentId = `SHP-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Shipment', shipmentSchema);
