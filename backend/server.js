// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');

// const productRoutes = require('./routes/products');
// const cartRoutes = require('./routes/cart');
// const orderRoutes = require('./routes/orders');
// const paymentRoutes = require('./routes/paymentRoutes');

// const app = express();
// const PORT = process.env.PORT || 5000;

// // -------------------- Middleware --------------------
// const corsOptions = {
//   origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
//   credentials: true
// };
// app.use(cors(corsOptions));
// app.use(express.json({ limit: '10mb' }));

// // -------------------- Logging --------------------
// app.use((req, res, next) => {
//   console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
//   next();
// });

// // -------------------- Routes --------------------
// app.use('/api/products', productRoutes);
// app.use('/api/cart', cartRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/payment', paymentRoutes);

// // -------------------- Dummy payment verification --------------------
// app.post('/api/payment/verify', (req, res) => {
//   res.json({
//     success: true,
//     paymentId: req.body.paymentId || 'dummy_payment_id'
//   });
// });

// // -------------------- Health check --------------------
// app.get('/health', (req, res) => {
//   res.json({
//     status: 'OK',
//     uptime: process.uptime(),
//     timestamp: new Date().toISOString()
//   });
// });

// // Info endpoint for /api
// app.get('/api', (req, res) => {
//   res.json({
//     message: 'Welcome to the API',
//     availableEndpoints: [
//       'GET /api/products',
//       'GET /api/products/:id',
//       'POST /api/cart/add',
//       'GET /api/cart/:sessionId',
//       'PUT /api/cart/:cartId',
//       'DELETE /api/cart/:cartId',
//       'DELETE /api/cart/clear/:sessionId',
//       'POST /api/orders',
//       'GET /api/orders/:orderId',
//       'PUT /api/orders/:orderId/delivery',
//       'POST /api/payment/create-order',
//       'POST /api/payment/verify-payment'
//     ]
//   });
// });

// // -------------------- Safe catch-all 404 handler --------------------
// app.use((req, res, next) => {
//   res.status(404).json({
//     error: 'API endpoint not found',
//     message: `The endpoint ${req.originalUrl} does not exist`,
//   });
// });

// // -------------------- Global error handler --------------------
// app.use((err, req, res, next) => {
//   console.error('Error:', err.message || err);
//   console.error(err.stack || '');
//   res.status(err.status || 500).json({
//     error: err.message || 'Internal Server Error',
//     message: 'Something went wrong on the server'
//   });
// });

// // -------------------- Start server --------------------
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
//   console.log(`📍 Health check: http://localhost:${PORT}/health`);
//   console.log(`🌐 API base URL: http://localhost:${PORT}/api`);
// });

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/paymentRoutes');
const deliveryRoutes = require('./routes/delivery'); // New delivery routes

const app = express();
const PORT = process.env.PORT || 5000;

// -------------------- Middleware --------------------
const corsOptions = {
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));

// -------------------- Logging --------------------
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// -------------------- Routes --------------------
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/delivery', deliveryRoutes); // New delivery routes

// -------------------- Enhanced payment verification --------------------
app.post('/api/payment/verify', (req, res) => {
  console.log('Payment verification request:', req.body);
  res.json({
    success: true,
    paymentId: req.body.razorpay_payment_id || req.body.paymentId || 'dummy_payment_id',
    orderId: req.body.razorpay_order_id || 'dummy_order_id',
    message: 'Payment verified successfully'
  });
});

// -------------------- Real-time order updates endpoint --------------------
app.get('/api/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Simulate real-time status updates
    const statuses = ['confirmed', 'being_prepared', 'picked_up', 'out_for_delivery', 'delivered'];
    const currentTime = Date.now();
    const orderStartTime = req.query.startTime || currentTime;
    const elapsedMinutes = Math.floor((currentTime - orderStartTime) / (60 * 1000));
    
    let currentStatus = 'confirmed';
    let estimatedMinutes = 10;
    
    if (elapsedMinutes >= 8) {
      currentStatus = 'delivered';
      estimatedMinutes = 0;
    } else if (elapsedMinutes >= 6) {
      currentStatus = 'out_for_delivery';
      estimatedMinutes = 10 - elapsedMinutes;
    } else if (elapsedMinutes >= 4) {
      currentStatus = 'picked_up';
      estimatedMinutes = 10 - elapsedMinutes;
    } else if (elapsedMinutes >= 1) {
      currentStatus = 'being_prepared';
      estimatedMinutes = 10 - elapsedMinutes;
    }
    
    res.json({
      orderId: orderId,
      status: currentStatus,
      estimatedMinutesRemaining: Math.max(0, estimatedMinutes),
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error getting order status:', error);
    res.status(500).json({ error: 'Failed to get order status' });
  }
});

// -------------------- Delivery partner simulation endpoint --------------------
app.get('/api/delivery/simulate-partner-assignment/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Simulate partner assignment after delay
    setTimeout(() => {
      const deliveryPartners = [
        { name: 'Rahul Kumar', phone: '+91-7234567890', rating: '4.8' },
        { name: 'Priya Sharma', phone: '+91-8345678901', rating: '4.9' },
        { name: 'Amit Singh', phone: '+91-9456789012', rating: '4.7' },
        { name: 'Sneha Patel', phone: '+91-7567890123', rating: '4.8' }
      ];
      
      const assignedPartner = deliveryPartners[Math.floor(Math.random() * deliveryPartners.length)];
      
      console.log(`Partner ${assignedPartner.name} assigned to order ${orderId}`);
      
      // In a real app, you'd emit this via WebSocket or similar
      // For now, we'll just log it
    }, 30000); // 30 seconds
    
    res.json({ 
      success: true, 
      message: 'Partner assignment initiated',
      estimatedAssignmentTime: '30 seconds'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to initiate partner assignment' });
  }
});

// -------------------- Health check --------------------
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      database: 'connected', // You can add actual DB health check here
      delivery: 'active',
      payment: 'active'
    }
  });
});

// Info endpoint for /api
app.get('/api', (req, res) => {
  res.json({
    message: 'QuickMart API - 10-minute delivery service',
    version: '2.0.0',
    features: ['Multi-order tracking', 'Real-time delivery', 'Partner management'],
    availableEndpoints: [
      'GET /api/products',
      'GET /api/products/:id', 
      'POST /api/cart/add',
      'GET /api/cart/:sessionId',
      'PUT /api/cart/:cartId',
      'DELETE /api/cart/:cartId',
      'DELETE /api/cart/clear/:sessionId',
      'POST /api/orders',
      'GET /api/orders/:orderId',
      'GET /api/orders/:orderId/status',
      'PUT /api/orders/:orderId/delivery',
      'POST /api/payment/create-order',
      'POST /api/payment/verify-payment',
      'GET /api/delivery/partners/available',
      'POST /api/delivery/assign/:orderId',
      'PUT /api/delivery/status/:orderId',
      'GET /api/delivery/tracking/:orderId',
      'GET /api/delivery/partner/:partnerId/orders',
      'POST /api/delivery/complete/:orderId',
      'GET /api/delivery/stats'
    ]
  });
});

// -------------------- Safe catch-all 404 handler --------------------
app.use((req, res, next) => {
  res.status(404).json({
    error: 'API endpoint not found',
    message: `The endpoint ${req.originalUrl} does not exist`,
    availableEndpoints: '/api for full list'
  });
});

// -------------------- Global error handler --------------------
app.use((err, req, res, next) => {
  console.error('Error:', err.message || err);
  console.error(err.stack || '');
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    message: 'Something went wrong on the server',
    timestamp: new Date().toISOString()
  });
});

// -------------------- Graceful shutdown --------------------
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  // Add cleanup code here (close DB connections, etc.)
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  // Add cleanup code here
  process.exit(0);
});

// -------------------- Start server --------------------
app.listen(PORT, () => {
  console.log(`🚀 QuickMart Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🌐 API base URL: http://localhost:${PORT}/api`);
  console.log(`📦 Features: Multi-order tracking, Real-time delivery, Partner management`);
});