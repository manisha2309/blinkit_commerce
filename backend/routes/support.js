
// backend/routes/support.js
const express = require('express');
const router = express.Router();
const SupportController = require('../controllers/supportController');
const { verifyToken, optionalAuth } = require('../middleware/authMiddleware');

// ===== EXISTING ROUTES (Enhanced) =====

// Get order support options (with optional auth for guest users)
router.get('/order-options/:orderId', optionalAuth, SupportController.getOrderSupportOptions);

// Create support issue (requires authentication)
router.post('/issues', verifyToken, SupportController.createIssue);

// Get user's support issues
router.get('/issues', verifyToken, SupportController.getUserIssues);

// Get messages for a specific issue
router.get('/issues/:issueId/messages', verifyToken, SupportController.getIssueMessages);

// Send message to support issue
router.post('/issues/:issueId/messages', verifyToken, SupportController.sendMessage);

// ===== NEW ROUTES FOR DYNAMIC CHATBOT =====

// Analyze order for support options (enhanced AI-powered analysis)
router.post('/analyze-order/:orderId', optionalAuth, SupportController.analyzeOrderForSupport);

// Update issue status (for user or admin)
router.patch('/issues/:issueId/status', verifyToken, SupportController.updateIssueStatus);

// Escalate issue to higher priority
router.post('/issues/:issueId/escalate', verifyToken, SupportController.escalateIssue);

// Get real-time order status for chatbot
router.get('/order-status/:orderId', optionalAuth, async (req, res) => {
  try {
    const { orderId } = req.params;
    const Order = require('../models/Order');
    
    const order = await Order.findById(orderId)
      .select('status delivery_status estimated_delivery created_at')
      .populate('delivery_person', 'name phone');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Calculate estimated time remaining
    const currentTime = new Date();
    const orderTime = new Date(order.created_at);
    const estimatedDelivery = new Date(order.estimated_delivery);
    const timeElapsed = (currentTime - orderTime) / (1000 * 60); // minutes
    const timeRemaining = (estimatedDelivery - currentTime) / (1000 * 60); // minutes

    res.json({
      success: true,
      order: {
        id: order._id,
        status: order.status,
        delivery_status: order.delivery_status,
        estimated_delivery: order.estimated_delivery,
        time_elapsed: Math.round(timeElapsed),
        time_remaining: Math.max(0, Math.round(timeRemaining)),
        delivery_person: order.delivery_person ? {
          name: order.delivery_person.name,
          phone: order.delivery_person.phone
        } : null
      }
    });

  } catch (error) {
    console.error('Error getting order status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get order status'
    });
  }
});

// Get user's recent orders for chatbot context
router.get('/user-orders', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 10, status = 'all' } = req.query;
    const Order = require('../models/Order');

    let query = { user_id: userId };
    if (status !== 'all') {
      query.status = status;
    }

    const orders = await Order.find(query)
      .sort({ created_at: -1 })
      .limit(parseInt(limit))
      .populate('items.product', 'name category')
      .select('status total payment_status created_at estimated_delivery items');

    const formattedOrders = orders.map(order => ({
      id: order._id,
      status: order.status,
      total: order.total,
      payment_status: order.payment_status,
      created_at: order.created_at,
      estimated_delivery: order.estimated_delivery,
      items: order.items.map(item => ({
        name: item.product?.name || item.name,
        category: item.product?.category || item.category,
        quantity: item.quantity
      }))
    }));

    res.json({
      success: true,
      orders: formattedOrders
    });

  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
});

// Analytics endpoint for chatbot interactions
router.post('/analytics/interaction', optionalAuth, async (req, res) => {
  try {
    const { action, context, sessionId } = req.body;
    const userId = req.user?.id;

    // Log interaction for analytics
    console.log('Chatbot Interaction:', {
      userId: userId || 'anonymous',
      sessionId,
      action,
      context,
      timestamp: new Date().toISOString()
    });

    // In production, you would save this to an analytics database
    // const ChatbotAnalytics = require('../models/ChatbotAnalytics');
    // await ChatbotAnalytics.create({
    //   user_id: userId,
    //   session_id: sessionId,
    //   action,
    //   context,
    //   timestamp: new Date()
    // });

    res.json({ success: true });

  } catch (error) {
    console.error('Error logging chatbot interaction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log interaction'
    });
  }
});

// Get chatbot conversation history
router.get('/chatbot/history', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query;

    // Get recent support issues as conversation history
    const SupportIssue = require('../models/SupportIssue');
    const issues = await SupportIssue.find({ user_id: userId })
      .sort({ created_at: -1 })
      .limit(parseInt(limit))
      .populate('order_id', 'status total')
      .select('title issue_type status created_at order_id');

    const history = issues.map(issue => ({
      id: issue._id,
      title: issue.title,
      issue_type: issue.issue_type,
      status: issue.status,
      created_at: issue.created_at,
      order: {
        id: issue.order_id._id,
        status: issue.order_id.status,
        total: issue.order_id.total
      }
    }));

    res.json({
      success: true,
      history
    });

  } catch (error) {
    console.error('Error fetching chatbot history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversation history'
    });
  }
});

// Submit feedback on chatbot experience
router.post('/chatbot/feedback', optionalAuth, async (req, res) => {
  try {
    const { rating, feedback, sessionId, conversationId } = req.body;
    const userId = req.user?.id;

    // Log feedback
    console.log('Chatbot Feedback:', {
      userId: userId || 'anonymous',
      sessionId,
      conversationId,
      rating,
      feedback,
      timestamp: new Date().toISOString()
    });

    // In production, save to feedback database
    // const ChatbotFeedback = require('../models/ChatbotFeedback');
    // await ChatbotFeedback.create({
    //   user_id: userId,
    //   session_id: sessionId,
    //   conversation_id: conversationId,
    //   rating,
    //   feedback,
    //   timestamp: new Date()
    // });

    res.json({
      success: true,
      message: 'Thank you for your feedback!'
    });

  } catch (error) {
    console.error('Error submitting chatbot feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback'
    });
  }
});

// Get estimated resolution time for issue types
router.get('/resolution-estimates/:issueType', (req, res) => {
  const { issueType } = req.params;
  const { priority = 'medium' } = req.query;

  const resolutionTimes = {
    delivery_delay: { 
      high: '5-10 minutes', 
      medium: '10-15 minutes', 
      low: '15-30 minutes' 
    },
    delivery_partner_delay: { 
      high: '3-8 minutes', 
      medium: '8-15 minutes', 
      low: '15-25 minutes' 
    },
    wrong_items: { 
      high: '10-15 minutes', 
      medium: '15-20 minutes', 
      low: '20-30 minutes' 
    },
    missing_items: { 
      high: '10-15 minutes', 
      medium: '15-20 minutes', 
      low: '20-30 minutes' 
    },
    damaged_items: { 
      high: '15-20 minutes', 
      medium: '20-30 minutes', 
      low: '30-45 minutes' 
    },
    payment_issue: { 
      high: '5-10 minutes', 
      medium: '10-15 minutes', 
      low: '15-30 minutes' 
    },
    freshness_concern: { 
      high: '10-15 minutes', 
      medium: '15-25 minutes', 
      low: '25-40 minutes' 
    },
    other_issue: { 
      high: '10-30 minutes', 
      medium: '20-45 minutes', 
      low: '30-60 minutes' 
    }
  };

  const estimatedTime = resolutionTimes[issueType]?.[priority] || '15-30 minutes';

  res.json({
    success: true,
    issueType,
    priority,
    estimatedTime,
    description: `Based on current workload and issue complexity`
  });
});

// Health check endpoint for chatbot service
router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'QuickMart Support API',
    status: 'operational',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

module.exports = router;