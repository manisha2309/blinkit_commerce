const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const SupportController = require('../controllers/supportController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

// All admin routes require admin access
router.use(verifyToken);
router.use(verifyAdmin);

// Dashboard
router.get('/dashboard', AdminController.getDashboardStats);

// Product management
router.get('/products', AdminController.getAllProducts);
router.post('/products', AdminController.createProduct);
router.put('/products/:productId', AdminController.updateProduct);
router.delete('/products/:productId', AdminController.deleteProduct);

// User management  
router.get('/users', AdminController.getAllUsers);
router.put('/users/:userId/status', AdminController.updateUserStatus);

// Order management
router.get('/orders', AdminController.getAllOrders);
router.put('/orders/:orderId/status', AdminController.updateOrderStatus);

// Support management
router.get('/support/issues', SupportController.getAllIssues);
router.put('/support/issues/:issueId/status', SupportController.updateIssueStatus);

// Category management
router.get('/categories', AdminController.getCategories);

module.exports = router;