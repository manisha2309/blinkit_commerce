// backend/routes/delivery.js
const express = require('express');
const DeliveryController = require('../controllers/deliveryController');
const router = express.Router();

// Get available delivery partners
router.get('/partners/available', DeliveryController.getAvailablePartners);

// Assign delivery partner to order
router.post('/assign/:orderId', DeliveryController.assignPartner);

// Update delivery status
router.put('/status/:orderId', DeliveryController.updateDeliveryStatus);

// Get order tracking details
router.get('/tracking/:orderId', DeliveryController.getOrderTracking);

// Get delivery partner's current orders
router.get('/partner/:partnerId/orders', DeliveryController.getPartnerOrders);

// Complete delivery
router.post('/complete/:orderId', DeliveryController.completeDelivery);

// Get delivery statistics
router.get('/stats', DeliveryController.getDeliveryStats);

module.exports = router;