const mongoose = require('mongoose');
const Product = require('../models/Product');

const MONGODB_URI = 'mongodb://localhost:27017/warehouse_management';

const products = [
  {
    name: 'Kokis',
    description: 'Crunchy deep-fried snack made from rice flour and coconut milk.',
    sku: 'SNK-KOK-001',
    category: 'Food',
    price: 150,
    quantity: 120,
    unit: 'piece',
    reorderPoint: 20,
    supplier: '60f7dbf6f1b1a6b3d8e6a5e0', // Example ObjectId
    location: {
      warehouse: 'Main Warehouse',
      section: 'A',
      shelf: '1'
    },
    images: [
      { url: 'https://example.com/images/kokis.jpg', isMain: true }
    ]
  },
  {
    name: 'Kavum',
    description: 'Oil cake made from rice flour and kithul treacle, popular during Avurudu.',
    sku: 'SNK-KAV-002',
    category: 'Food',
    price: 200,
    quantity: 80,
    unit: 'piece',
    reorderPoint: 15,
    supplier: '60f7dbf6f1b1a6b3d8e6a5e0',
    location: {
      warehouse: 'Main Warehouse',
      section: 'A',
      shelf: '2'
    },
    images: [
      { url: 'https://example.com/images/kavum.jpg', isMain: true }
    ]
  },
  {
    name: 'Mixture',
    description: 'Spicy blend of lentils, peanuts, murukku, and curry leaves.',
    sku: 'SNK-MIX-003',
    category: 'Food',
    price: 250,
    quantity: 150,
    unit: 'box',
    reorderPoint: 30,
    supplier: '60f7dbf6f1b1a6b3d8e6a5e0',
    location: {
      warehouse: 'Main Warehouse',
      section: 'B',
      shelf: '4'
    },
    images: [
      { url: 'https://example.com/images/mixture.jpg', isMain: true }
    ]
  },
  {
    name: 'Fish Patties',
    description: 'Golden-fried pastry with spicy fish filling.',
    sku: 'SNK-PAT-004',
    category: 'Food',
    price: 180,
    quantity: 60,
    unit: 'piece',
    reorderPoint: 10,
    supplier: '60f7dbf6f1b1a6b3d8e6a5e0',
    location: {
      warehouse: 'Main Warehouse',
      section: 'C',
      shelf: '2'
    },
    images: [
      { url: 'https://example.com/images/fish_patties.jpg', isMain: true }
    ]
  }
];

const seedProducts = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB...');

    // Delete existing products
    await Product.deleteMany({});
    console.log('Existing products deleted...');

    // Insert new products
    const insertedProducts = await Product.insertMany(products);
    console.log(`${insertedProducts.length} products inserted successfully!`);

    // Close the connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
};

// Run the seeding function
seedProducts(); 