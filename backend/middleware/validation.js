// backend/middleware/validation.js
const validateCartItem = (req, res, next) => {
  const { sessionId, productId, quantity } = req.body;
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required' });
  }
  
  if (!productId || isNaN(productId)) {
    return res.status(400).json({ error: 'Valid product ID is required' });
  }
  
  if (!quantity || quantity < 1 || quantity > 50) {
    return res.status(400).json({ error: 'Quantity must be between 1 and 50' });
  }
  
  next();
};

const validateOrderData = (req, res, next) => {
  const { sessionId, totalAmount } = req.body;
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required' });
  }
  
  if (!totalAmount || totalAmount <= 0) {
    return res.status(400).json({ error: 'Valid total amount is required' });
  }
  
  next();
};

const validateSessionId = (req, res, next) => {
  const sessionId = req.params.sessionId || req.body.sessionId;
  
  if (!sessionId) {
    return res.status(400).json({ error: 'Session ID is required' });
  }
  
  // Basic session ID format validation
  if (!/^session_[a-zA-Z0-9]+$/.test(sessionId)) {
    return res.status(400).json({ error: 'Invalid session ID format' });
  }
  
  next();
};

module.exports = {
  validateCartItem,
  validateOrderData,
  validateSessionId
};