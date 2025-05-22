const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/db');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Admin and owner user data
const users = [
  {
    name: 'Admin User',
    email: 'admin@warehouse.com',
    password: 'admin123456',
    role: 'admin'
  },
  {
    name: 'Owner One',
    email: 'owner1@warehouse.com',
    password: 'owner123456',
    role: 'owner'
  },
  {
    name: 'Owner Two',
    email: 'owner2@warehouse.com',
    password: 'owner123456',
    role: 'owner'
  }
];

// Seed the database
const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    
    console.log('Existing users cleared');
    
    // Create new users
    const createdUsers = await User.create(users);
    
    console.log('Database seeded!');
    console.log('Created users:');
    createdUsers.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - ${user.role}`);
    });
    
    console.log('\nCredentials for login:');
    console.log('------------------------');
    users.forEach(user => {
      console.log(`${user.role.toUpperCase()}: ${user.email} / ${user.password}`);
    });
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Run the seed function
seedUsers(); 