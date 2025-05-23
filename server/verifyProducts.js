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

// Function to verify products
const verifyProducts = async () => {
  try {
    // Find all products that match the IDs we added
    const products = await Product.find({
      productId: { $in: ["SLP1001", "SLP1002", "SLP1003", "SLP1004", "SLP1005"] }
    });
    
    console.log(`Found ${products.length} products with the specified IDs`);
    
    // Display product details
    products.forEach(product => {
      console.log(`- ${product.productId}: ${product.name} (${product.category}) - ${product.price} LKR, Stock: ${product.quantity} ${product.unit}`);
    });
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Run the verification function
verifyProducts(); 