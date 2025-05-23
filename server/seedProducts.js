const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Connected'))
.catch(err => {
  console.error(`Error connecting to MongoDB: ${err.message}`);
  process.exit(1);
});

// Products to be added
const products = [
  {
    productId: "SLP1001",
    name: "Katta Sambol",
    category: "spicy",
    price: 250.00,
    quantity: 120,
    unit: "g",
    batchNumber: "SLKTSB2025",
    expirationDate: new Date("2025-11-15"),
    reorderLevel: 30
  },
  {
    productId: "SLP1002",
    name: "Parippu Curry Pack",
    category: "savory",
    price: 400.00,
    quantity: 60,
    unit: "pcs",
    batchNumber: "SLPCP2025",
    expirationDate: new Date("2026-01-20"),
    reorderLevel: 15
  },
  {
    productId: "SLP1003",
    name: "Pol Toffee",
    category: "sweet",
    price: 150.00,
    quantity: 200,
    unit: "pcs",
    batchNumber: "SLPT2025",
    expirationDate: new Date("2025-12-31"),
    reorderLevel: 50
  },
  {
    productId: "SLP1004",
    name: "Ambul Thiyal Paste",
    category: "sour",
    price: 500.00,
    quantity: 90,
    unit: "g",
    batchNumber: "SLATP2025",
    expirationDate: new Date("2026-03-10"),
    reorderLevel: 25
  },
  {
    productId: "SLP1005",
    name: "Gotukola Kola Kenda Bottle",
    category: "other",
    price: 180.00,
    quantity: 75,
    unit: "ml",
    batchNumber: "SLKKK2025",
    expirationDate: new Date("2025-08-05"),
    reorderLevel: 20
  }
];

// Import products to database
const importProducts = async () => {
  try {
    await Product.deleteMany();
    console.log('Existing products deleted');
    
    await Product.insertMany(products);
    console.log('Products imported successfully');
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Add products without deleting existing ones
const addProducts = async () => {
  try {
    // Check for duplicate product IDs
    const productIds = products.map(product => product.productId);
    const existingProducts = await Product.find({ productId: { $in: productIds } });
    
    if (existingProducts.length > 0) {
      console.log('Warning: The following products already exist in the database:');
      existingProducts.forEach(product => {
        console.log(`- ${product.productId}: ${product.name}`);
      });
      
      // Filter out existing products
      const newProductIds = existingProducts.map(p => p.productId);
      const filteredProducts = products.filter(p => !newProductIds.includes(p.productId));
      
      if (filteredProducts.length > 0) {
        await Product.insertMany(filteredProducts);
        console.log(`${filteredProducts.length} new products added successfully`);
      } else {
        console.log('No new products to add');
      }
    } else {
      await Product.insertMany(products);
      console.log(`${products.length} products added successfully`);
    }
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Export functions for potential use in other files
module.exports = { importProducts, addProducts };

// Run the function to add products without deleting existing ones
addProducts(); 