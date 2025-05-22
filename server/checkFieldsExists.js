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

const checkProducts = async () => {
  try {
    const products = await Product.find();
    
    console.log(`Total products in database: ${products.length}`);
    
    if (products.length > 0) {
      // Display the first product with all fields
      console.log('\nSample product with all fields:');
      const sampleProduct = products[0];
      console.log(JSON.stringify(sampleProduct, null, 2));

      // Check if products have the required fields
      const missingFields = [];
      
      products.forEach(product => {
        // Check for critical fields
        if (product.quantity === undefined) missingFields.push(`Product ${product.productId} is missing 'quantity' field`);
        if (product.reorderLevel === undefined) missingFields.push(`Product ${product.productId} is missing 'reorderLevel' field`);
        if (product.category === undefined) missingFields.push(`Product ${product.productId} is missing 'category' field`);
      });
      
      if (missingFields.length > 0) {
        console.log('\nMissing fields detected:');
        missingFields.forEach(msg => console.log(msg));
      } else {
        console.log('\nAll products have the required fields');
      }
    }
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

checkProducts(); 