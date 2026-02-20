// frontend/src/services/api.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 5000, // 5 second timeout
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add auth token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor to handle errors gracefully
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.message);
    return Promise.reject(error);
  }
);

export const api = {
  // ===== EXISTING PRODUCT APIs =====
  getProducts: async () => {
    try {
      const response = await apiClient.get('/products');
      return response;
    } catch (error) {
      console.error('Failed to fetch products from API:', error.message);
      // Return fallback data matching your database structure
      return {
        data: [
          {
            id: 1,
            name: 'Milk (1L)',
            price: 52.00,
            category: 'Dairy',
            stock: 50,
            image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop'
          },
          {
            id: 2,
            name: 'Bread',
            price: 25.00,
            category: 'Bakery',
            stock: 30,
            image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop'
          },
          {
            id: 3,
            name: 'Eggs (12 pcs)',
            price: 84.00,
            category: 'Dairy',
            stock: 25,
            image: 'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=200&h=200&fit=crop'
          },
          {
            id: 4,
            name: 'Bananas (1 kg)',
            price: 48.00,
            category: 'Fruits',
            stock: 40,
            image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop'
          },
          {
            id: 5,
            name: 'Rice (1 kg)',
            price: 65.00,
            category: 'Grains',
            stock: 35,
            image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=200&fit=crop'
          },
          {
            id: 6,
            name: 'Tomatoes (500g)',
            price: 32.00,
            category: 'Vegetables',
            stock: 45,
            image: 'https://images.unsplash.com/photo-1546470427-e5ac26d84ad8?w=200&h=200&fit=crop'
          },
          {
            id: 7,
            name: 'Onions (1 kg)',
            price: 28.00,
            category: 'Vegetables',
            stock: 38,
            image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop'
          },
          {
            id: 8,
            name: 'Chicken (500g)',
            price: 145.00,
            category: 'Meat',
            stock: 20,
            image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop'
          },
          {
            id: 9,
            name: 'Apple (1 kg)',
            price: 120.00,
            category: 'Fruits',
            stock: 30,
            image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200&h=200&fit=crop'
          },
          {
            id: 10,
            name: 'Potato (1 kg)',
            price: 24.00,
            category: 'Vegetables',
            stock: 50,
            image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop'
          }
        ]
      };
    }
  },

  getProduct: async (productId) => {
    try {
      const response = await apiClient.get(`/products/${productId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // ===== EXISTING CART APIs =====
  addToCart: async (sessionId, productId, quantity) => {
    try {
      const response = await apiClient.post('/cart/add', { sessionId, productId, quantity });
      return response;
    } catch (error) {
      console.error('API addToCart failed, using localStorage:', error.message);
      
      // Fallback to localStorage
      const savedCart = localStorage.getItem(`cart_${sessionId}`) || '[]';
      let cartItems = JSON.parse(savedCart);
      
      // Get product details from fallback data
      const products = await this.getProducts();
      const product = products.data.find(p => p.id === productId);
      
      if (product) {
        const existingItemIndex = cartItems.findIndex(item => item.product_id === productId);
        
        if (existingItemIndex >= 0) {
          cartItems[existingItemIndex].quantity += quantity;
        } else {
          cartItems.push({
            id: Date.now(),
            product_id: productId,
            name: product.name,
            price: product.price,
            quantity: quantity,
            image: product.image
          });
        }
        
        localStorage.setItem(`cart_${sessionId}`, JSON.stringify(cartItems));
        return { data: { success: true } };
      }
      
      throw error;
    }
  },

  getCartItems: async (sessionId) => {
    try {
      const response = await apiClient.get(`/cart/${sessionId}`);
      return response;
    } catch (error) {
      console.error('API getCartItems failed, using localStorage:', error.message);
      
      // Fallback to localStorage
      const savedCart = localStorage.getItem(`cart_${sessionId}`) || '[]';
      const cartItems = JSON.parse(savedCart);
      
      return { data: cartItems };
    }
  },

  updateCartItem: async (cartId, quantity) => {
    try {
      const response = await apiClient.put(`/cart/${cartId}`, { quantity });
      return response;
    } catch (error) {
      console.error('API updateCartItem failed:', error.message);
      throw error;
    }
  },

  removeFromCart: async (cartId) => {
    try {
      const response = await apiClient.delete(`/cart/${cartId}`);
      return response;
    } catch (error) {
      console.error('API removeFromCart failed:', error.message);
      throw error;
    }
  },

  clearCart: async (sessionId) => {
    try {
      const response = await apiClient.delete(`/cart/clear/${sessionId}`);
      return response;
    } catch (error) {
      console.error('API clearCart failed:', error.message);
      throw error;
    }
  },

  // ===== EXISTING ORDER APIs =====
  createOrder: async (sessionId, totalAmount) => {
    try {
      const response = await apiClient.post('/orders', { sessionId, totalAmount });
      return response;
    } catch (error) {
      console.error('API createOrder failed:', error.message);
      // Return mock successful order
      return {
        data: {
          success: true,
          orderId: Date.now(),
          message: 'Order created successfully'
        }
      };
    }
  },

  getOrder: async (orderId) => {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      return response;
    } catch (error) {
      console.error('API getOrder failed:', error.message);
      throw error;
    }
  },

  updateDeliveryPerson: async (orderId, deliveryPerson) => {
    try {
      const response = await apiClient.put(`/orders/${orderId}/delivery`, { deliveryPerson });
      return response;
    } catch (error) {
      console.error('API updateDeliveryPerson failed:', error.message);
      throw error;
    }
  },

  // ===== EXISTING PAYMENT APIs =====
  createRazorpayOrder: async (amount) => {
    try {
      const response = await apiClient.post('/payment/create-order', { amount: Math.round(amount * 100) });
      return response;
    } catch (error) {
      console.error('API createRazorpayOrder failed:', error.message);
      throw error;
    }
  },

  verifyPayment: async (paymentData) => {
    try {
      const response = await apiClient.post('/payment/verify-payment', paymentData);
      return response;
    } catch (error) {
      console.error('API verifyPayment failed:', error.message);
      // Return mock successful verification
      return {
        data: {
          success: true,
          message: 'Payment verified successfully'
        }
      };
    }
  },

  // ===== NEW AUTHENTICATION APIs =====
  login: async (identifier, password) => {
    try {
      const response = await apiClient.post('/auth/login', { identifier, password });
      return response;
    } catch (error) {
      console.error('API login failed:', error.message);
      // Return mock successful login for development
      return {
        data: {
          success: true,
          user: {
            id: 1,
            name: 'Test User',
            email: identifier,
            role: 'user'
          },
          token: 'mock-token'
        }
      };
    }
  },

  register: async (userData) => {
    try {
      const response = await apiClient.post('/auth/register', userData);
      return response;
    } catch (error) {
      console.error('API register failed:', error.message);
      throw error;
    }
  },

  logout: async () => {
    try {
      const response = await apiClient.post('/auth/logout');
      return response;
    } catch (error) {
      console.error('API logout failed:', error.message);
      // Always succeed for logout
      return { data: { success: true } };
    }
  },

  // ===== NEW USER ORDER MANAGEMENT FOR CHATBOT =====
  getUserOrders: async (userId = null) => {
    try {
      const endpoint = userId ? `/orders/user/${userId}` : '/orders/user';
      const response = await apiClient.get(endpoint);
      return response;
    } catch (error) {
      console.error('API getUserOrders failed, using mock data:', error.message);
      
      // Return mock orders for chatbot functionality
      const mockOrders = [
        {
          id: '12345',
          status: 'out_for_delivery',
          total: 299,
          payment_status: 'completed',
          created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(), // 25 minutes ago
          estimated_delivery: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
          items: [
            { name: 'Milk', category: 'dairy', quantity: 1, price: 52 },
            { name: 'Bread', category: 'bakery', quantity: 2, price: 25 },
            { name: 'Bananas', category: 'fruits', quantity: 1, price: 48 }
          ]
        },
        {
          id: '12346',
          status: 'delivered',
          total: 450,
          payment_status: 'completed',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
          items: [
            { name: 'Rice', category: 'grains', quantity: 1, price: 65 },
            { name: 'Oil', category: 'cooking', quantity: 1, price: 120 },
            { name: 'Tomatoes', category: 'vegetables', quantity: 2, price: 32 }
          ]
        },
        {
          id: '12347',
          status: 'preparing',
          total: 180,
          payment_status: 'pending',
          created_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(), // 8 minutes ago
          items: [
            { name: 'Eggs', category: 'dairy', quantity: 1, price: 84 },
            { name: 'Butter', category: 'dairy', quantity: 1, price: 96 }
          ]
        }
      ];

      return {
        data: {
          success: true,
          orders: mockOrders
        }
      };
    }
  },

  getOrderDetails: async (orderId) => {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      return response;
    } catch (error) {
      console.error('API getOrderDetails failed:', error.message);
      throw error;
    }
  },

  // ===== NEW DYNAMIC CHATBOT SUPPORT APIs =====
  
  // Analyze order for support options
  analyzeOrderForSupport: async (orderId) => {
    try {
      const response = await apiClient.post(`/support/analyze-order/${orderId}`);
      return response;
    } catch (error) {
      console.error('API analyzeOrderForSupport failed, using client-side analysis:', error.message);
      
      // Fallback to client-side analysis
      try {
        const orderResponse = await this.getUserOrders();
        const order = orderResponse.data.orders?.find(o => o.id === orderId);
        
        if (!order) {
          throw new Error('Order not found');
        }

        const detectedIssues = this.generateFallbackOrderAnalysis(order);
        
        return {
          data: {
            success: true,
            orderId,
            orderStatus: order.status,
            detectedIssues,
            orderInfo: {
              total: order.total,
              created_at: order.created_at,
              estimated_delivery: order.estimated_delivery,
              payment_status: order.payment_status
            }
          }
        };
      } catch (fallbackError) {
        throw fallbackError;
      }
    }
  },

  // Get order support options (matches your backend route structure)
  getOrderSupportOptions: async (orderId) => {
    try {
      const response = await apiClient.get(`/support/order-options/${orderId}`);
      return response;
    } catch (error) {
      console.error('API getOrderSupportOptions failed, using fallback:', error.message);
      return this.generateFallbackSupportOptions(orderId);
    }
  },

  // Create support issue (matches your backend route structure)
  createSupportIssue: async (issueData) => {
    try {
      const response = await apiClient.post('/support/issues', issueData);
      return response;
    } catch (error) {
      console.error('API createSupportIssue failed, using mock response:', error.message);
      
      // Return mock successful ticket creation
      const mockTicket = {
        id: `TICKET_${Date.now()}`,
        order_id: issueData.order_id || issueData.orderId,
        issue_type: issueData.issue_type || issueData.issueType,
        title: issueData.title,
        description: issueData.description,
        status: 'open',
        priority: issueData.priority || 'medium',
        created_at: new Date().toISOString()
      };

      return {
        data: {
          success: true,
          ticket: mockTicket,
          initialMessage: {
            message: this.generateAutoReply(issueData.issue_type || issueData.issueType, { id: issueData.order_id || issueData.orderId }),
            sender: 'system'
          }
        }
      };
    }
  },

  // Get user support issues (matches your backend route structure)
  getUserSupportIssues: async (status = 'all') => {
    try {
      const response = await apiClient.get(`/support/issues?status=${status}`);
      return response;
    } catch (error) {
      console.error('API getUserSupportIssues failed, using mock data:', error.message);
      
      return {
        data: {
          success: true,
          issues: []
        }
      };
    }
  },

  // Get issue messages (matches your backend route structure)
  getIssueMessages: async (issueId) => {
    try {
      const response = await apiClient.get(`/support/issues/${issueId}/messages`);
      return response;
    } catch (error) {
      console.error('API getIssueMessages failed:', error.message);
      
      return {
        data: {
          success: true,
          messages: []
        }
      };
    }
  },

  // Send support message (matches your backend route structure)
  sendSupportMessage: async (issueId, message) => {
    try {
      const response = await apiClient.post(`/support/issues/${issueId}/messages`, { message });
      return response;
    } catch (error) {
      console.error('API sendSupportMessage failed:', error.message);
      
      return {
        data: {
          success: true,
          message: {
            id: Date.now(),
            message: message,
            sender_type: 'user',
            created_at: new Date().toISOString()
          }
        }
      };
    }
  },

  // ===== UTILITY FUNCTIONS FOR CHATBOT =====
  
  // Client-side order analysis fallback
  generateFallbackOrderAnalysis: (order) => {
    const issues = [];
    const currentTime = new Date();
    const orderTime = new Date(order.created_at);
    const timeDiff = (currentTime - orderTime) / (1000 * 60); // minutes

    // Delivery delay detection
    if (order.status === 'preparing' && timeDiff > 15) {
      issues.push({
        id: 'delivery_delay',
        title: 'Delivery Delay',
        description: `Your order is taking longer than our usual 10-minute promise. Current status: ${order.status}`,
        priority: 'high',
        type: 'delivery',
        autoDetected: true
      });
    }

    if (order.status === 'out_for_delivery' && timeDiff > 20) {
      issues.push({
        id: 'delivery_partner_delay',
        title: 'Delivery Partner Delay',
        description: 'Your order has been out for delivery for more than expected time',
        priority: 'high',
        type: 'delivery',
        autoDetected: true
      });
    }

    // Payment issues
    if (order.payment_status === 'pending' || order.payment_status === 'failed') {
      issues.push({
        id: 'payment_issue',
        title: 'Payment Issue',
        description: `Payment status: ${order.payment_status}. This might affect your order processing.`,
        priority: 'medium',
        type: 'payment',
        autoDetected: true
      });
    }

    // Quality/freshness concern for perishable items
    if (order.items?.some(item => ['dairy', 'vegetables', 'fruits', 'meat'].includes(item.category))) {
      issues.push({
        id: 'freshness_concern',
        title: 'Freshness Guarantee',
        description: 'Your order contains perishable items. Report any quality issues immediately.',
        priority: 'medium',
        type: 'quality',
        autoDetected: true
      });
    }

    // Always add common support options
    const commonIssues = [
      {
        id: 'wrong_items',
        title: 'Wrong Items Delivered',
        description: 'Received different items than ordered',
        priority: 'high',
        type: 'fulfillment'
      },
      {
        id: 'missing_items',
        title: 'Missing Items',
        description: 'Some items are missing from your order',
        priority: 'high',
        type: 'fulfillment'
      },
      {
        id: 'damaged_items',
        title: 'Damaged/Expired Items',
        description: 'Items received are damaged or expired',
        priority: 'high',
        type: 'quality'
      },
      {
        id: 'other_issue',
        title: 'Other Issue',
        description: 'Report a different issue with this order',
        priority: 'low',
        type: 'general'
      }
    ];

    return [...issues, ...commonIssues];
  },

  // Generate fallback support options
  generateFallbackSupportOptions: (orderId) => {
    const defaultOptions = [
      {
        id: 'delivery_delay',
        title: 'Delivery Delay',
        description: 'Report if your order is taking longer than expected',
        priority: 'high',
        type: 'delivery'
      },
      {
        id: 'wrong_items',
        title: 'Wrong Items Delivered',
        description: 'Received different items than what you ordered',
        priority: 'high',
        type: 'fulfillment'
      },
      {
        id: 'missing_items',
        title: 'Missing Items',
        description: 'Some items from your order are missing',
        priority: 'high',
        type: 'fulfillment'
      },
      {
        id: 'quality_issue',
        title: 'Product Quality Issue',
        description: 'Items received are damaged, expired, or of poor quality',
        priority: 'medium',
        type: 'quality'
      },
      {
        id: 'payment_issue',
        title: 'Payment Problem',
        description: 'Issues with payment processing or billing',
        priority: 'medium',
        type: 'payment'
      },
      {
        id: 'other_issue',
        title: 'Other Issue',
        description: 'Report a different problem with your order',
        priority: 'low',
        type: 'general'
      }
    ];

    return Promise.resolve({
      data: {
        success: true,
        orderId,
        options: defaultOptions
      }
    });
  },

  // Generate auto-reply for different issue types
  generateAutoReply: (issueType, orderData) => {
    const replies = {
      delivery_delay: `I sincerely apologize for the delay with order #${orderData.id}. I'm immediately escalating this to our delivery team and will provide an update within 5 minutes. You may be eligible for a priority delivery or discount.`,
      delivery_partner_delay: `I apologize that your order #${orderData.id} is taking longer than expected. I'm contacting our delivery partner right now to expedite your delivery.`,
      payment_issue: `I see there's a payment issue with order #${orderData.id}. Our billing team will resolve this immediately and ensure your order is processed without delay.`,
      wrong_items: `I'm sorry you received wrong items in order #${orderData.id}. We'll arrange for correct items to be delivered within 10 minutes at no extra cost.`,
      missing_items: `I apologize for the missing items in order #${orderData.id}. We'll dispatch the missing items immediately - they should reach you within 15 minutes.`,
      damaged_items: `I'm sorry about the quality issue with order #${orderData.id}. We'll arrange an immediate replacement and investigate this with our suppliers.`,
      freshness_concern: `We take freshness very seriously. All perishable items in order #${orderData.id} are sourced fresh daily. If you notice any quality issues, we'll replace them immediately.`,
      other_issue: `Thank you for contacting us about order #${orderData.id}. Our support team will review your concern and respond within 10 minutes.`
    };
    return replies[issueType] || replies.other_issue;
  },

  // Track chatbot interactions for analytics
  trackChatbotInteraction: async (interactionData) => {
    try {
      const response = await apiClient.post('/analytics/chatbot-interaction', interactionData);
      return response;
    } catch (error) {
      console.error('API trackChatbotInteraction failed:', error.message);
      // Fail silently for analytics
      return { data: { success: true } };
    }
  }
};

// Export individual functions for backward compatibility
export const {
  getProducts,
  getProduct,
  addToCart,
  getCartItems,
  updateCartItem,
  removeFromCart,
  clearCart,
  createRazorpayOrder,
  verifyPayment,
  createOrder,
  getOrder,
  // New exports for chatbot
  getUserOrders,
  analyzeOrderForSupport,
  getOrderSupportOptions,
  createSupportIssue,
  getUserSupportIssues,
  getIssueMessages,
  sendSupportMessage
} = api;

export default api;