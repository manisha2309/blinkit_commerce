const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { verifyToken, optionalAuth } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.get('/verify-session/:sessionId', AuthController.verifySession);

// Protected routes
router.get('/profile', verifyToken, AuthController.getProfile);
router.put('/profile', verifyToken, AuthController.updateProfile);

module.exports = router;