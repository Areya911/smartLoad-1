const mongoose = require('mongoose');

const truckSchema = new mongoose.Schema({
  truckId: { type: String, required: true, unique: true, uppercase: true },
  plate: { type: String, required: true, unique: true },
  maxCapacity: { type: Number, required: true, min: 1000, comment: 'in kg' },
  currentLoad: { type: Number, default: 0, min: 0 },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['active', 'idle', 'maintenance', 'blocked'], default: 'idle' },
}, { timestamps: true });

// Virtual: load percentage
truckSchema.virtual('loadPercentage').get(function() {
  return Math.round((this.currentLoad / this.maxCapacity) * 100);
});

// Virtual: safety status
truckSchema.virtual('safetyStatus').get(function() {
  const pct = this.loadPercentage;
  if (pct > 100) return 'OVERLOAD';
  if (pct >= 90) return 'NEAR_LIMIT';
  return 'SAFE';
});

// SERVER-SIDE VALIDATION: Never allow overload
truckSchema.pre('save', function(next) {
  if (this.currentLoad > this.maxCapacity) {
    const err = new Error(
      `OVERLOAD BLOCKED: Load (${this.currentLoad}kg) exceeds max capacity (${this.maxCapacity}kg).`
    );
    err.name = 'OverloadError';
    err.statusCode = 422;
    return next(err);
  }
  next();
});

module.exports = mongoose.model('Truck', truckSchema);
