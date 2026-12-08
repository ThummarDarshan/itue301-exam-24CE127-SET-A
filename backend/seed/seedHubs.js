require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const initialHubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Junction Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hub of initialHubs) {
      await Hub.findOneAndUpdate({ name: hub.name }, hub, {
        upsert: true,
        new: true,
        runValidators: true,
      });
    }

    const totalHubs = await Hub.countDocuments();
    console.log(`Hub seed complete. Total hubs in database: ${totalHubs}`);
  } catch (error) {
    console.error('Failed to seed hubs:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
