const express = require('express');
const router = express.Router();
const {
  addToCart,
  getCartItems,
  updateCartItem,
  removeFromCart,
  clearCart
} = require('../controllers/cartController');

router.post('/add', addToCart);
router.get('/:sessionId', getCartItems);
router.put('/:cartId', updateCartItem);
router.delete('/:cartId', removeFromCart);
router.delete('/clear/:sessionId', clearCart);

module.exports = router;

