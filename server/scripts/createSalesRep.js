const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to MongoDB
const createSalesRep = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/warehouse_management');
    
    // Check if sales rep already exists
    const existingUser = await User.findOne({ email: 'salesrep@example.com' });
    if (existingUser) {
      console.log('Sales rep user already exists');
      console.log('Email: salesrep@example.com');
      console.log('Password: password123');
      process.exit(0);
    }

    // Create sales rep user
    const user = await User.create({
      name: 'Sales Rep User',
      email: 'salesrep@example.com',
      password: 'password123',
      role: 'sales_rep'
    });

    console.log('Sales rep user created successfully!');
    console.log('Email: salesrep@example.com');
    console.log('Password: password123');
    console.log('Role: sales_rep');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating sales rep user:', error);
    process.exit(1);
  }
};

createSalesRep(); 