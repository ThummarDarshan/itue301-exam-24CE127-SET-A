require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

async function seedAgent() {
  try {
    await connectDB();

    const agentEmail = 'agent@swiftparcel.com';
    const agentPassword = await bcrypt.hash('Agent@123', 10);

    await Customer.findOneAndUpdate(
      { email: agentEmail },
      {
        name: 'SwiftParcel Delivery Agent',
        email: agentEmail,
        password: agentPassword,
        phone: '9876543210',
        role: 'agent',
      },
      { upsert: true, new: true, runValidators: true }
    );

    const adminEmail = 'admin@swiftparcel.com';
    const adminPassword = await bcrypt.hash('Admin@123', 10);

    await Customer.findOneAndUpdate(
      { email: adminEmail },
      {
        name: 'SwiftParcel Admin',
        email: adminEmail,
        password: adminPassword,
        phone: '9876543200',
        role: 'admin',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seed complete:');
    console.log('  Agent -> agent@swiftparcel.com / Agent@123');
    console.log('  Admin -> admin@swiftparcel.com / Admin@123');
  } catch (error) {
    console.error('Failed to seed agent:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAgent();
