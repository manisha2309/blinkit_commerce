// const Order = require('../models/Order');
// const Cart = require('../models/Cart');

// const createOrder = async (req, res) => {
//   try {
//     const { sessionId, totalAmount } = req.body;
    
//     // Get cart items
//     const cartItems = await Cart.getItems(sessionId);
    
//     if (cartItems.length === 0) {
//       return res.status(400).json({ error: 'Cart is empty' });
//     }

//     // Create order
//     const result = await Order.create(sessionId, totalAmount, cartItems);
    
//     // Clear cart after successful order
//     await Cart.clearCart(sessionId);
    
//     res.json(result);
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to create order' });
//   }
// };

// const updateDeliveryPerson = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const { deliveryPerson } = req.body;
    
//     await Order.updateDeliveryPerson(orderId, deliveryPerson);
//     res.json({ success: true });
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to update delivery person' });
//   }
// };

// const getOrder = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const order = await Order.getById(orderId);
    
//     if (!order) {
//       return res.status(404).json({ error: 'Order not found' });
//     }
    
//     res.json(order);
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to fetch order' });
//   }
// };

// module.exports = {
//   createOrder,
//   updateDeliveryPerson,
//   getOrder
// };





// const Order = require('../models/Order');
// const Cart = require('../models/Cart');

// const createOrder = async (req, res) => {
//   try {
//     const { sessionId, totalAmount } = req.body;
    
//     // Get cart items
//     const cartItems = await Cart.getItems(sessionId);
    
//     if (!cartItems || cartItems.length === 0) {
//       return res.status(400).json({ error: 'Cart is empty' });
//     }

//     // Create order in DB
//     const result = await Order.create(sessionId, totalAmount, cartItems);

//     // Clear cart after successful order
//     await Cart.clearCart(sessionId);

//     res.json(result);
//   } catch (error) {
//     console.error('Create order error:', error);
//     res.status(500).json({ error: 'Failed to create order' });
//   }
// };

// const updateDeliveryPerson = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const { deliveryPerson } = req.body;

//     await Order.updateDeliveryPerson(orderId, deliveryPerson);
//     res.json({ success: true });
//   } catch (error) {
//     console.error('Update delivery person error:', error);
//     res.status(500).json({ error: 'Failed to update delivery person' });
//   }
// };

// const getOrder = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const order = await Order.getById(orderId);

//     if (!order) {
//       return res.status(404).json({ error: 'Order not found' });
//     }

//     res.json(order);
//   } catch (error) {
//     console.error('Get order error:', error);
//     res.status(500).json({ error: 'Failed to fetch order' });
//   }
// };

// module.exports = {
//   createOrder,
//   updateDeliveryPerson, // ✅ defined above
//   getOrder
// };






const Order = require('../models/Order');
const Cart = require('../models/Cart');

const createOrder = async (req, res) => {
  try {
    const { sessionId, totalAmount } = req.body;
    
    // Get cart items
    const cartItems = await Cart.getItems(sessionId);
    
    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Create order in DB (simulating successful payment)
    const result = await Order.create(sessionId, totalAmount, cartItems);

    // Clear cart after successful order
    await Cart.clearCart(sessionId);

    // ✅ Return success response for direct order
    res.json({
      success: true,
      orderId: result.orderId || result.id,
      message: 'Order placed successfully',
      paymentStatus: 'completed' // Simulate payment completion
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

const updateDeliveryPerson = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { deliveryPerson } = req.body;

    await Order.updateDeliveryPerson(orderId, deliveryPerson);
    res.json({ success: true });
  } catch (error) {
    console.error('Update delivery person error:', error);
    res.status(500).json({ error: 'Failed to update delivery person' });
  }
};

const getOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.getById(orderId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

module.exports = {
  createOrder,
  updateDeliveryPerson,
  getOrder
};