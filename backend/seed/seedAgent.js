require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

async function seedAgent() {
  try {
    await connectDB();

    const agentEmail = 'agent@swiftparcel.com';
    const hashedPassword = await bcrypt.hash('Agent@123', 10);

    await Customer.findOneAndUpdate(
      { email: agentEmail },
      {
        name: 'SwiftParcel Operations Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Agent seed complete: agent@swiftparcel.com / Agent@123');
  } catch (error) {
    console.error('Failed to seed agent:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAgent();
