const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to MongoDB
const defaultUri = 'mongodb://localhost:27017/warehouse-management';
mongoose.connect(process.env.MONGO_URI || defaultUri);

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

const createAdminUser = async () => {
  try {
    const existingAdmin = await User.findOne({ email: 'admin2@warehouse.com' });
    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }
    const admin = await User.create({
      name: 'Admin User 2',
      email: 'admin2@warehouse.com',
      password: 'admin123456',
      role: 'admin'
    });
    console.log('Admin user created:', admin.name);
  } catch (err) {
    console.error('Error creating admin user:', err.message);
  }
};

const runSeed = async () => {
  await createOwnerUser();
  await createAdminUser();
  mongoose.connection.close();
};

runSeed(); 