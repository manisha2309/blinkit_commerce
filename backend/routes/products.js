


// const express = require('express');
// const router = express.Router();
// const { getAllProducts, getProduct } = require('../controllers/productController');

// // GET /api/products - Get all products
// router.get('/', getAllProducts);

// // GET /api/products/:id - Get single product with validation
// router.get('/:id', (req, res, next) => {
//   const productId = parseInt(req.params.id, 10);

//   if (isNaN(productId) || productId <= 0) {
//     return res.status(400).json({ error: 'Valid product ID is required' });
//   }

//   // Attach validated ID to request if you want to reuse
//   req.productId = productId;

//   next();
// }, getProduct);

// module.exports = router;


const express = require('express');
const router = express.Router();
const { getAllProducts, getProduct } = require('../controllers/productController');

// GET /api/products - Get all products
router.get('/', getAllProducts);

// GET /api/products/:id - Safe single product route
router.get('/:id', (req, res, next) => {
  const productId = req.params.id;

  // Only allow numeric IDs
  if (!/^\d+$/.test(productId)) {
    return res.status(400).json({ error: 'Invalid product ID. Must be a number.' });
  }

  // Convert to number and attach to request
  req.productId = parseInt(productId, 10);
  next();
}, getProduct);

module.exports = router;
