// const express = require('express');
// const router = express.Router();
// const {
//   createOrder,
//   updateDeliveryPerson,
//   getOrder
// } = require('../controllers/orderController');

// router.post('/', createOrder);
// router.put('/:orderId/delivery', updateDeliveryPerson);
// router.get('/:orderId', getOrder);

// module.exports = router;

const express = require('express');
const router = express.Router();
const {
  createOrder,
  updateDeliveryPerson,
  getOrder
} = require('../controllers/orderController');

// Validation middleware
const validateOrderData = (req, res, next) => {
  const { sessionId, totalAmount } = req.body;

  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required' });
  }

  if (!totalAmount || isNaN(totalAmount) || totalAmount <= 0) {
    return res.status(400).json({ error: 'Valid total amount is required' });
  }

  next();
};

const validateOrderId = (req, res, next) => {
  const orderId = parseInt(req.params.orderId);
  if (isNaN(orderId) || orderId <= 0) {
    return res.status(400).json({ error: 'Valid order ID is required' });
  }
  next();
};

// POST /api/orders - Create new order (Razorpay order creation)
router.post('/', validateOrderData, createOrder);

// PUT /api/orders/:orderId/delivery - Update delivery person
router.put('/:orderId/delivery', validateOrderId, (req, res, next) => {
  const { deliveryPerson } = req.body;

  if (!deliveryPerson || deliveryPerson.trim().length === 0) {
    return res.status(400).json({ error: 'Delivery person name is required' });
  }

  if (deliveryPerson.length > 100) {
    return res.status(400).json({ error: 'Delivery person name too long' });
  }

  next();
}, updateDeliveryPerson);

// GET /api/orders/:orderId - Get order details
router.get('/:orderId', validateOrderId, getOrder);

module.exports = router;

// // backend/routes/orders.js
// const express = require('express');
// const router = express.Router();
// const {
//   createOrder,
//   updateDeliveryPerson,
//   getOrder
// } = require('../controllers/orderController');
// const { 
//   validateOrderData, 
//   validateSessionId 
// } = require('../middleware/validation');

// // POST /api/orders - Create new order
// router.post('/', validateOrderData, createOrder);

// // PUT /api/orders/:orderId/delivery - Update delivery person
// router.put('/:orderId/delivery', (req, res, next) => {
//   const orderId = parseInt(req.params.orderId);
//   const { deliveryPerson } = req.body;
  
//   if (isNaN(orderId) || orderId <= 0) {
//     return res.status(400).json({ error: 'Valid order ID is required' });
//   }
  
//   if (!deliveryPerson || deliveryPerson.trim().length === 0) {
//     return res.status(400).json({ error: 'Delivery person name is required' });
//   }
  
//   if (deliveryPerson.length > 100) {
//     return res.status(400).json({ error: 'Delivery person name too long' });
//   }
  
//   next();
// }, updateDeliveryPerson);

// // GET /api/orders/:orderId - Get order details
// router.get('/:orderId', (req, res, next) => {
//   const orderId = parseInt(req.params.orderId);
  
//   if (isNaN(orderId) || orderId <= 0) {
//     return res.status(400).json({ error: 'Valid order ID is required' });
//   }
  
//   next();
// }, getOrder);

// module.exports = router;

// // backend/routes/orders.js
// const express = require('express');
// const router = express.Router();
// const {
//   createOrder,
//   updateDeliveryPerson,
//   getOrder
// } = require('../controllers/orderController');

// // Validation middleware
// const validateOrderData = (req, res, next) => {
//   const { sessionId, totalAmount } = req.body;
  
//   if (!sessionId) {
//     return res.status(400).json({ error: 'Session ID is required' });
//   }
  
//   if (!totalAmount || totalAmount <= 0) {
//     return res.status(400).json({ error: 'Valid total amount is required' });
//   }
  
//   next();
// };

// // POST /api/orders - Create new order
// router.post('/', validateOrderData, createOrder);

// // PUT /api/orders/:orderId/delivery - Update delivery person
// router.put('/:orderId/delivery', (req, res, next) => {
//   const orderId = parseInt(req.params.orderId);
//   const { deliveryPerson } = req.body;
  
//   if (isNaN(orderId) || orderId <= 0) {
//     return res.status(400).json({ error: 'Valid order ID is required' });
//   }
  
//   if (!deliveryPerson || deliveryPerson.trim().length === 0) {
//     return res.status(400).json({ error: 'Delivery person name is required' });
//   }
  
//   if (deliveryPerson.length > 100) {
//     return res.status(400).json({ error: 'Delivery person name too long' });
//   }
  
//   next();
// }, updateDeliveryPerson);

// // GET /api/orders/:orderId - Get order details
// router.get('/:orderId', (req, res, next) => {
//   const orderId = parseInt(req.params.orderId);
  
//   if (isNaN(orderId) || orderId <= 0) {
//     return res.status(400).json({ error: 'Valid order ID is required' });
//   }
  
//   next();
// }, getOrder);

// module.exports = router;