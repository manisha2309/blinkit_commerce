const Cart = require('../models/Cart');

const addToCart = async (req, res) => {
  try {
    const { sessionId, productId, quantity } = req.body;
    await Cart.addItem(sessionId, productId, quantity);
    res.json({ success: true, message: 'Item added to cart' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
};

const getCartItems = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const items = await Cart.getItems(sessionId);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cart items' });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { cartId } = req.params;
    const { quantity } = req.body;
    await Cart.updateQuantity(cartId, quantity);
    res.json({ success: true, message: 'Cart updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { cartId } = req.params;
    await Cart.removeItem(cartId);
    res.json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
};

const clearCart = async (req, res) => {
  try {
    const { sessionId } = req.params;
    await Cart.clearCart(sessionId);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};

module.exports = {
  addToCart,
  getCartItems,
  updateCartItem,
  removeFromCart,
  clearCart
};