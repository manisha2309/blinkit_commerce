// backend/controllers/supportController.js
const Order = require('../models/Order');
const SupportIssue = require('../models/SupportIssue');
const SupportMessage = require('../models/SupportMessage');

const SupportController = {
  // Analyze order for potential support issues (NEW for dynamic chatbot)
  analyzeOrderForSupport: async (req, res) => {
    try {
      const { orderId } = req.params;
      const userId = req.user?.id;

      // Get order details (with user verification if authenticated)
      let order;
      if (userId) {
        order = await Order.findOne({ 
          _id: orderId, 
          user_id: userId 
        }).populate('items.product');
      } else {
        // Allow guest access for order analysis
        order = await Order.findById(orderId).populate('items.product');
      }

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      // Analyze order for potential issues
      const detectedIssues = analyzeOrderForIssues(order);
      
      res.json({
        success: true,
        orderId,
        orderStatus: order.status,
        detectedIssues,
        orderInfo: {
          total: order.total,
          created_at: order.created_at,
          estimated_delivery: order.estimated_delivery,
          payment_status: order.payment_status,
          items: order.items?.slice(0, 3).map(item => ({
            name: item.product?.name || item.name,
            category: item.product?.category || item.category,
            quantity: item.quantity
          }))
        }
      });

    } catch (error) {
      console.error('Error analyzing order for support:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to analyze order for support options'
      });
    }
  },

  // Get order support options (EXISTING - enhanced)
  getOrderSupportOptions: async (req, res) => {
    try {
      const { orderId } = req.params;
      const userId = req.user?.id;

      // Get order details
      let order;
      if (userId) {
        order = await Order.findOne({ 
          _id: orderId, 
          user_id: userId 
        }).populate('items.product');
      } else {
        order = await Order.findById(orderId).populate('items.product');
      }

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      // Generate support options based on order analysis
      const detectedIssues = analyzeOrderForIssues(order);
      
      res.json({
        success: true,
        orderId,
        options: detectedIssues,
        orderStatus: order.status,
        suggestedActions: [
          'Create support ticket',
          'Call customer service: 1800-123-4567',
          'Request callback'
        ]
      });

    } catch (error) {
      console.error('Error getting order support options:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get support options'
      });
    }
  },

  // Create support issue (EXISTING - enhanced)
  createIssue: async (req, res) => {
    try {
      const { 
        order_id, 
        orderId, // Support both field names
        issue_type, 
        issueType, // Support both field names
        title, 
        description, 
        priority = 'medium' 
      } = req.body;
      
      const userId = req.user.id;
      const finalOrderId = order_id || orderId;
      const finalIssueType = issue_type || issueType;

      // Verify order belongs to user
      const order = await Order.findOne({ 
        _id: finalOrderId, 
        user_id: userId 
      });
      
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found or does not belong to user'
        });
      }

      // Create support issue
      const issue = new SupportIssue({
        order_id: finalOrderId,
        user_id: userId,
        issue_type: finalIssueType,
        title,
        description,
        priority,
        status: 'open',
        created_at: new Date()
      });

      await issue.save();

      // Create initial auto-reply message
      const autoReply = generateAutoReply(finalIssueType, order);
      
      const initialMessage = new SupportMessage({
        issue_id: issue._id,
        sender_type: 'system',
        sender_name: 'QuickMart Support',
        message: autoReply,
        created_at: new Date()
      });

      await initialMessage.save();

      // Update issue with message count
      issue.message_count = 1;
      await issue.save();

      res.status(201).json({
        success: true,
        ticket: {
          id: issue._id,
          order_id: issue.order_id,
          status: issue.status,
          priority: issue.priority,
          title: issue.title,
          created_at: issue.created_at
        },
        initialMessage: {
          message: autoReply,
          sender: 'system'
        }
      });

    } catch (error) {
      console.error('Error creating support issue:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create support issue'
      });
    }
  },

  // Get user support issues (EXISTING - enhanced)
  getUserIssues: async (req, res) => {
    try {
      const userId = req.user.id;
      const { status = 'all' } = req.query;
      
      let query = { user_id: userId };
      if (status !== 'all') {
        query.status = status;
      }

      const issues = await SupportIssue.find(query)
        .sort({ created_at: -1 })
        .limit(20)
        .populate('order_id', 'total status');

      res.json({
        success: true,
        issues: issues.map(issue => ({
          id: issue._id,
          order_id: issue.order_id._id,
          title: issue.title,
          description: issue.description,
          status: issue.status,
          priority: issue.priority,
          issue_type: issue.issue_type,
          created_at: issue.created_at,
          message_count: issue.message_count || 0,
          order_total: issue.order_id.total,
          order_status: issue.order_id.status
        }))
      });

    } catch (error) {
      console.error('Error fetching user issues:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch support issues'
      });
    }
  },

  // Get issue messages (EXISTING - enhanced)
  getIssueMessages: async (req, res) => {
    try {
      const { issueId } = req.params;
      const userId = req.user.id;

      // Verify issue belongs to user
      const issue = await SupportIssue.findOne({ 
        _id: issueId, 
        user_id: userId 
      });
      
      if (!issue) {
        return res.status(404).json({
          success: false,
          message: 'Issue not found or does not belong to user'
        });
      }

      const messages = await SupportMessage.find({ issue_id: issueId })
        .sort({ created_at: 1 });

      res.json({
        success: true,
        messages: messages.map(msg => ({
          id: msg._id,
          message: msg.message,
          sender_type: msg.sender_type,
          sender_name: msg.sender_name,
          created_at: msg.created_at
        }))
      });

    } catch (error) {
      console.error('Error fetching issue messages:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch messages'
      });
    }
  },

  // Send message to support issue (EXISTING - enhanced)
  sendMessage: async (req, res) => {
    try {
      const { issueId } = req.params;
      const { message } = req.body;
      const userId = req.user.id;

      // Verify issue belongs to user
      const issue = await SupportIssue.findOne({ 
        _id: issueId, 
        user_id: userId 
      });
      
      if (!issue) {
        return res.status(404).json({
          success: false,
          message: 'Issue not found or does not belong to user'
        });
      }

      // Create message
      const newMessage = new SupportMessage({
        issue_id: issueId,
        sender_type: 'user',
        sender_name: req.user.name,
        message,
        created_at: new Date()
      });

      await newMessage.save();

      // Update issue
      issue.message_count = (issue.message_count || 0) + 1;
      issue.last_message_at = new Date();
      issue.status = 'in_progress'; // Update status when user responds
      await issue.save();

      // Simulate admin response after delay (in production, this would be handled by support agents)
      setTimeout(async () => {
        try {
          const adminResponse = new SupportMessage({
            issue_id: issueId,
            sender_type: 'admin',
            sender_name: 'Support Team',
            message: 'Thank you for the additional information. Our team is reviewing your request and will provide an update shortly.',
            created_at: new Date()
          });
          
          await adminResponse.save();
          
          issue.message_count = (issue.message_count || 0) + 1;
          await issue.save();
        } catch (error) {
          console.error('Error creating admin response:', error);
        }
      }, 2000);

      res.json({
        success: true,
        message: {
          id: newMessage._id,
          message: newMessage.message,
          sender_type: newMessage.sender_type,
          sender_name: newMessage.sender_name,
          created_at: newMessage.created_at
        }
      });

    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send message'
      });
    }
  },

  // Update issue status (NEW for admin or system updates)
  updateIssueStatus: async (req, res) => {
    try {
      const { issueId } = req.params;
      const { status, adminMessage } = req.body;
      const userId = req.user.id;

      const issue = await SupportIssue.findOneAndUpdate(
        { _id: issueId, user_id: userId },
        { 
          status,
          updated_at: new Date()
        },
        { new: true }
      );

      if (!issue) {
        return res.status(404).json({
          success: false,
          message: 'Issue not found'
        });
      }

      // Add admin message if provided
      if (adminMessage) {
        const statusMessage = new SupportMessage({
          issue_id: issueId,
          sender_type: 'admin',
          sender_name: 'Support Team',
          message: adminMessage,
          created_at: new Date()
        });
        
        await statusMessage.save();
        issue.message_count = (issue.message_count || 0) + 1;
        await issue.save();
      }

      res.json({
        success: true,
        issue: {
          id: issue._id,
          status: issue.status,
          updated_at: issue.updated_at
        }
      });

    } catch (error) {
      console.error('Error updating issue status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update issue status'
      });
    }
  },

  // Escalate issue (NEW for priority handling)
  escalateIssue: async (req, res) => {
    try {
      const { issueId } = req.params;
      const { reason } = req.body;
      const userId = req.user.id;

      const issue = await SupportIssue.findOneAndUpdate(
        { _id: issueId, user_id: userId },
        { 
          priority: 'high',
          status: 'escalated',
          escalation_reason: reason,
          escalated_at: new Date(),
          updated_at: new Date()
        },
        { new: true }
      );

      if (!issue) {
        return res.status(404).json({
          success: false,
          message: 'Issue not found'
        });
      }

      // Create escalation message
      const escalationMessage = new SupportMessage({
        issue_id: issueId,
        sender_type: 'system',
        sender_name: 'QuickMart Support',
        message: `This issue has been escalated to our senior support team. A manager will contact you within 30 minutes. Escalation reason: ${reason}`,
        created_at: new Date()
      });

      await escalationMessage.save();
      
      issue.message_count = (issue.message_count || 0) + 1;
      await issue.save();

      res.json({
        success: true,
        issue: {
          id: issue._id,
          status: issue.status,
          priority: issue.priority,
          escalated_at: issue.escalated_at
        },
        message: 'Issue escalated successfully'
      });

    } catch (error) {
      console.error('Error escalating issue:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to escalate issue'
      });
    }
  }
};

// Helper function to analyze order and detect potential issues
function analyzeOrderForIssues(order) {
  const issues = [];
  const currentTime = new Date();
  const orderTime = new Date(order.created_at);
  const timeDiff = (currentTime - orderTime) / (1000 * 60); // minutes

  // Delivery delay detection
  if (order.status === 'preparing' && timeDiff > 15) {
    issues.push({
      id: 'delivery_delay',
      title: 'Delivery Delay',
      description: `Order is taking longer than usual (${Math.round(timeDiff)} minutes)`,
      priority: 'high',
      type: 'delivery',
      autoDetected: true,
      estimatedResolution: '5-10 minutes'
    });
  }

  if (order.status === 'out_for_delivery' && timeDiff > 25) {
    issues.push({
      id: 'delivery_partner_delay',
      title: 'Delivery Partner Delay',
      description: 'Order has been out for delivery longer than expected',
      priority: 'high',
      type: 'delivery',
      autoDetected: true,
      estimatedResolution: '5-10 minutes'
    });
  }

  // Payment issues
  if (order.payment_status === 'pending' || order.payment_status === 'failed') {
    issues.push({
      id: 'payment_issue',
      title: 'Payment Issue',
      description: `Payment status: ${order.payment_status}`,
      priority: 'medium',
      type: 'payment',
      autoDetected: true,
      estimatedResolution: '10-15 minutes'
    });
  }

  // Quality concerns for perishable items
  const perishableCategories = ['dairy', 'vegetables', 'fruits', 'meat', 'bakery'];
  const hasPerishables = order.items?.some(item => 
    perishableCategories.includes(item.product?.category?.toLowerCase())
  );

  if (hasPerishables) {
    issues.push({
      id: 'freshness_concern',
      title: 'Freshness Guarantee',
      description: 'Your order contains perishable items. Report any quality issues immediately.',
      priority: 'medium',
      type: 'quality',
      autoDetected: true,
      estimatedResolution: '15-20 minutes'
    });
  }

  // Always add common support options
  const commonIssues = [
    {
      id: 'wrong_items',
      title: 'Wrong Items Delivered',
      description: 'Received different items than ordered',
      priority: 'high',
      type: 'fulfillment',
      estimatedResolution: '10-15 minutes'
    },
    {
      id: 'missing_items',
      title: 'Missing Items',
      description: 'Some items are missing from the order',
      priority: 'high',
      type: 'fulfillment',
      estimatedResolution: '10-15 minutes'
    },
    {
      id: 'damaged_items',
      title: 'Damaged/Expired Items',
      description: 'Items received are damaged or expired',
      priority: 'high',
      type: 'quality',
      estimatedResolution: '15-20 minutes'
    },
    {
      id: 'other_issue',
      title: 'Other Issue',
      description: 'Report a different problem with this order',
      priority: 'low',
      type: 'general',
      estimatedResolution: '20-30 minutes'
    }
  ];

  return [...issues, ...commonIssues];
}

// Helper function to generate auto-reply based on issue type
function generateAutoReply(issueType, order) {
  const replies = {
    delivery_delay: `I sincerely apologize for the delay with order #${order._id}. I'm immediately escalating this to our delivery team for priority handling. You should receive an update within 5 minutes. As compensation for the inconvenience, you'll receive a 20% discount on your next order.`,
    
    delivery_partner_delay: `I apologize that your order #${order._id} is taking longer than expected. I'm contacting our delivery partner right now to expedite your delivery. You'll receive a live update within 3 minutes, and we'll ensure this reaches you as soon as possible.`,
    
    wrong_items: `I'm very sorry you received incorrect items in order #${order._id}. This is being treated as urgent. We're dispatching the correct items within the next 10 minutes at no additional cost, and arranging pickup of the wrong items. Your satisfaction is our priority.`,
    
    missing_items: `I apologize for the missing items from order #${order._id}. We're immediately dispatching the missing items - they should reach you within 15 minutes with no delivery charges. I'm also investigating how this happened to prevent future occurrences.`,
    
    damaged_items: `I'm sorry about the quality issue with order #${order._id}. Product quality is extremely important to us. We're arranging an immediate replacement and will investigate this with our suppliers. Your replacement should arrive within 20 minutes.`,
    
    payment_issue: `I understand your payment concern for order #${order._id}. Our billing team is reviewing this immediately. Any payment issues will be resolved, and your order will be processed without delay. You'll receive a confirmation within 10 minutes.`,
    
    freshness_concern: `Thank you for your concern about product freshness in order #${order._id}. All our perishable items are sourced fresh daily. If you notice any quality issues, we'll replace them immediately. Your satisfaction with product quality is guaranteed.`,
    
    other_issue: `Thank you for contacting us about order #${order._id}. I've created a priority support ticket for your concern. Our specialized team will review this immediately and provide a resolution. How else can I assist you right now?`
  };

  return replies[issueType] || replies.other_issue;
}

module.exports = SupportController;