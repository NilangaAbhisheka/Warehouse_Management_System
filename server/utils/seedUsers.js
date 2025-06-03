const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI);

const createOwnerUser = async () => {
  try {
    // First check if owner already exists
    const existingOwner = await User.findOne({ email: 'owner@example.com' });
    
    if (existingOwner) {
      console.log('Owner user already exists');
      return;
    }

    const owner = await User.create({
      name: 'Owner User',
      email: 'owner@example.com',
      password: 'password123',
      role: 'owner'
    });

    console.log('Owner user created:', owner.name);
  } catch (err) {
    console.error('Error creating owner user:', err.message);
  } finally {
    mongoose.connection.close();
  }
};

createOwnerUser(); 