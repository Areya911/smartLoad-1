/**
 * SmartLoad Database Seed Script
 * Run: node scripts/seed.js
 */
const mongoose = require('mongoose');
const User = require('../models/User');
const Truck = require('../models/Truck');
require('dotenv').config({ path: '../.env' });

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartload');
  console.log('Connected to DB');

  await User.deleteMany({});
  await Truck.deleteMany({});

  const admin = await User.create({ name: 'Alex Morgan', email: 'admin@smartload.com', password: 'admin123', role: 'admin' });
  const shipper = await User.create({ name: 'Jordan Blake', email: 'shipper@smartload.com', password: 'ship123', role: 'shipper', company: 'BlakeCargo Ltd.' });
  const driver = await User.create({ name: 'Sam Rivera', email: 'driver@smartload.com', password: 'drive123', role: 'driver' });

  await Truck.create([
    { truckId: 'TRK-001', plate: 'KA-01-AB-1234', maxCapacity: 20000, currentLoad: 16500, driver: driver._id, status: 'active' },
    { truckId: 'TRK-002', plate: 'KA-02-CD-5678', maxCapacity: 15000, currentLoad: 14800, status: 'active' },
    { truckId: 'TRK-003', plate: 'KA-03-EF-9012', maxCapacity: 25000, currentLoad: 8000, status: 'active' },
    { truckId: 'TRK-004', plate: 'KA-04-GH-3456', maxCapacity: 18000, currentLoad: 0, status: 'idle' },
  ]);

  console.log('✅ Seed complete!');
  console.log('Admin: admin@smartload.com / admin123');
  console.log('Shipper: shipper@smartload.com / ship123');
  console.log('Driver: driver@smartload.com / drive123');
  mongoose.disconnect();
};

seed().catch(console.error);
