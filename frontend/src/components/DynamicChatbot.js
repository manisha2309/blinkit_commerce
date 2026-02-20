// src/components/DynamicChatbot.js
import React, { useState, useEffect, useRef } from 'react';
import './Chatbot.css';

const DynamicChatbot = ({ isOpen, onClose, currentUser, currentOrder, userOrders = [] }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatMode, setChatMode] = useState('main');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detectedIssues, setDetectedIssues] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);
  const messagesEndRef = useRef(null);

  // Enhanced knowledge base for question answering
  const knowledgeBase = {
    delivery: {
      keywords: ['delivery', 'deliver', 'shipping', 'time', 'when', 'arrive', 'minutes', 'fast', 'quick'],
      responses: [
        "We deliver fresh groceries within 10 minutes of placing your order! Our quick delivery service ensures you get your essentials fast.",
        "Our standard delivery time is 10 minutes. We have delivery partners stationed across the city to ensure quick delivery.",
        "We pride ourselves on ultra-fast delivery - most orders reach you within 8-10 minutes of confirmation."
      ]
    },
    payment: {
      keywords: ['payment', 'pay', 'money', 'cost', 'price', 'charge', 'fee', 'upi', 'card', 'cash'],
      responses: [
        "We accept all major payment methods including UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery.",
        "Delivery is FREE on orders above ₹99. For orders below ₹99, a delivery charge of ₹20 applies.",
        "You can pay using any method - UPI (Google Pay, PhonePe, Paytm), cards, net banking, or cash on delivery."
      ]
    },
    products: {
      keywords: ['product', 'item', 'grocery', 'food', 'vegetable', 'fruit', 'milk', 'bread', 'available', 'stock'],
      responses: [
        "We stock fresh groceries including vegetables, fruits, dairy products, packaged foods, and daily essentials.",
        "Our inventory includes 500+ products from fresh produce to household items. If you can't find something, let me know!",
        "We have everything from fresh vegetables and fruits to dairy, snacks, beverages, and household essentials."
      ]
    },
    quality: {
      keywords: ['quality', 'fresh', 'expired', 'bad', 'spoiled', 'guarantee', 'return'],
      responses: [
        "We guarantee fresh products! All perishables are sourced daily. If you receive expired/damaged items, we'll replace them immediately.",
        "Quality is our top priority. We have a 100% freshness guarantee and will replace any unsatisfactory items at no cost.",
        "We check all products before dispatch. If you're not satisfied with quality, we'll send replacements within 15 minutes."
      ]
    },
    account: {
      keywords: ['account', 'profile', 'login', 'signup', 'register', 'password', 'email'],
      responses: [
        "You can create an account for faster checkout and order tracking. It's completely optional - guest checkout is also available.",
        "Having an account helps you track orders, save addresses, and get personalized recommendations. Sign up is quick and easy!",
        "Account benefits include order history, saved addresses, loyalty points, and exclusive offers."
      ]
    },
    area: {
      keywords: ['area', 'location', 'address', 'deliver', 'serviceable', 'pin', 'code', 'zone'],
      responses: [
        "We currently serve major areas in the city. Enter your PIN code on our app to check if we deliver to your location.",
        "Our delivery network covers most residential and commercial areas. We're expanding to new locations every week!",
        "To check if we serve your area, simply enter your address during checkout or contact us with your PIN code."
      ]
    },
    orders: {
      keywords: ['order', 'track', 'status', 'cancel', 'modify', 'change', 'update'],
      responses: [
        "You can track your order in real-time from the Orders section. You'll get live updates on preparation and delivery status.",
        "To cancel an order, you have a 2-minute window after placing it. After that, please contact support for assistance.",
        "Order modifications can be made within 1 minute of placing the order. After that, the items go into preparation."
      ]
    },
    contact: {
      keywords: ['contact', 'support', 'help', 'phone', 'email', 'customer', 'service', 'call'],
      responses: [
        "You can reach our support team at 1800-123-4567 (24/7) or through this chat. We're always here to help!",
        "For immediate assistance, use this chat or call 1800-123-4567. You can also email us at support@quickmart.com",
        "Our customer support is available 24/7. Call us at 1800-123-4567 or chat with us here for instant help."
      ]
    },
    refund: {
      keywords: ['refund', 'return', 'money', 'back', 'wrong', 'missing', 'damaged'],
      responses: [
        "Refunds are processed within 24-48 hours to your original payment method. For cash payments, we offer instant wallet credit.",
        "If you're unsatisfied with your order, we offer full refunds. Refunds typically reflect in 2-3 business days.",
        "We have a hassle-free refund policy. Wrong or damaged items qualify for instant refunds plus replacement delivery."
      ]
    }
  };

  // Enhanced question processing with context awareness
  const processUserQuestion = (question) => {
    const lowerQuestion = question.toLowerCase();
    const words = lowerQuestion.split(/\s+/);
    
    // Check for greeting
    if (['hi', 'hello', 'hey', 'good', 'morning', 'afternoon', 'evening'].some(word => 
        lowerQuestion.includes(word))) {
      return {
        category: 'greeting',
        response: `Hello ${currentUser?.name || 'there'}! Welcome to QuickMart. How can I assist you today?`,
        confidence: 0.9
      };
    }

    // Check for thanks
    if (['thank', 'thanks', 'appreciate', 'great', 'awesome', 'good'].some(word => 
        lowerQuestion.includes(word))) {
      return {
        category: 'thanks',
        response: "You're welcome! Is there anything else I can help you with?",
        confidence: 0.9
      };
    }

    // Find best matching category
    let bestMatch = { category: null, score: 0, responses: [] };
    
    for (const [category, data] of Object.entries(knowledgeBase)) {
      let score = 0;
      for (const keyword of data.keywords) {
        if (lowerQuestion.includes(keyword)) {
          score += 1;
          // Give extra weight to exact word matches
          if (words.includes(keyword)) {
            score += 0.5;
          }
        }
      }
      
      if (score > bestMatch.score) {
        bestMatch = {
          category,
          score,
          responses: data.responses
        };
      }
    }

    // If we found a good match
    if (bestMatch.score > 0) {
      const randomResponse = bestMatch.responses[Math.floor(Math.random() * bestMatch.responses.length)];
      return {
        category: bestMatch.category,
        response: randomResponse,
        confidence: Math.min(bestMatch.score / 3, 1) // Normalize confidence
      };
    }

    // Handle specific order-related questions
    if (lowerQuestion.includes('my order') || lowerQuestion.includes('order status')) {
      if (userOrders.length > 0) {
        const latestOrder = userOrders[0];
        return {
          category: 'order_status',
          response: `Your latest order #${latestOrder.id} is currently ${latestOrder.status}. ${
            latestOrder.status === 'preparing' ? 'It should be ready for delivery soon!' :
            latestOrder.status === 'out_for_delivery' ? 'Your order is on the way!' :
            latestOrder.status === 'delivered' ? 'Your order has been delivered.' :
            'Let me check the details for you.'
          }`,
          confidence: 0.8
        };
      } else {
        return {
          category: 'no_orders',
          response: "I don't see any recent orders for your account. Would you like to browse our products and place an order?",
          confidence: 0.9
        };
      }
    }

    // Fallback responses for unmatched questions
    const fallbackResponses = [
      "I'd be happy to help you with that! Can you provide a bit more detail about what you're looking for?",
      "That's a great question! Could you tell me more about what specific information you need?",
      "I want to make sure I give you the most accurate information. Can you elaborate on your question?",
      "Let me help you with that. Could you provide more context about what you'd like to know?",
      "I'm here to assist! Can you rephrase your question or tell me what specific help you need?"
    ];

    return {
      category: 'fallback',
      response: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
      confidence: 0.3
    };
  };

  // Mock API service (keeping your existing implementation)
  const mockAPIService = {
    analyzeOrderIssues: (order) => {
      const issues = [];
      const currentTime = new Date();
      const orderTime = new Date(order.created_at);
      const timeDiff = (currentTime - orderTime) / (1000 * 60);

      if (order.status === 'preparing' && timeDiff > 15) {
        issues.push({
          id: 'delivery_delay',
          title: 'Delivery Delay',
          description: `Your order is taking longer than our usual 10-minute promise. Current status: ${order.status}`,
          priority: 'high',
          type: 'delivery'
        });
      }

      if (order.status === 'out_for_delivery' && timeDiff > 20) {
        issues.push({
          id: 'delivery_delay',
          title: 'Delivery Partner Delay',
          description: 'Your order has been out for delivery for more than expected time',
          priority: 'high',
          type: 'delivery'
        });
      }

      if (order.payment_status === 'pending' || order.payment_status === 'failed') {
        issues.push({
          id: 'payment_issue',
          title: 'Payment Issue',
          description: `Payment status: ${order.payment_status}. This might affect your order processing.`,
          priority: 'medium',
          type: 'payment'
        });
      }

      if (order.items?.some(item => ['milk', 'vegetables', 'fruits', 'meat'].includes(item.category))) {
        issues.push({
          id: 'quality_concern',
          title: 'Freshness Guarantee',
          description: 'Your order contains perishable items. Report any quality issues immediately.',
          priority: 'medium',
          type: 'quality'
        });
      }

      const defaultIssues = [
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

      return [...issues, ...defaultIssues];
    },

    createSupportTicket: async (ticketData) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const ticket = {
            id: `TICKET_${Date.now()}`,
            order_id: ticketData.order_id,
            issue_type: ticketData.issue_type,
            title: ticketData.title,
            description: ticketData.description,
            status: 'open',
            priority: ticketData.priority,
            created_at: new Date().toISOString(),
            messages: []
          };
          resolve({ success: true, ticket });
        }, 1000);
      });
    },

    getAutoReply: (issueType, orderData) => {
      const replies = {
        delivery_delay: `I apologize for the delay with order #${orderData.id}. I'm checking with our delivery team and will provide an update within 5 minutes. You may be eligible for a priority delivery or discount.`,
        payment_issue: `I see there's a payment issue with order #${orderData.id}. Our billing team will resolve this immediately and ensure your order is processed without delay.`,
        wrong_items: `I'm sorry you received wrong items in order #${orderData.id}. We'll arrange for correct items to be delivered within 10 minutes at no extra cost and coordinate pickup of wrong items.`,
        missing_items: `I apologize for the missing items in order #${orderData.id}. We'll dispatch the missing items immediately - they should reach you within 15 minutes.`,
        damaged_items: `I'm sorry about the quality issue with order #${orderData.id}. We'll arrange an immediate replacement and investigate this with our suppliers. Your replacement will arrive within 20 minutes.`,
        quality_concern: `We take freshness very seriously. All perishable items in order #${orderData.id} are sourced fresh daily. If you notice any quality issues, we'll replace them immediately.`,
        other_issue: `Thank you for contacting us about order #${orderData.id}. Our support team will review your concern and respond within 10 minutes. Is there anything specific you'd like me to help you with right now?`
      };
      return replies[issueType] || replies.other_issue;
    }
  };

  useEffect(() => {
    if (isOpen) {
      initializeChat();
    }
  }, [isOpen, currentOrder]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeChat = () => {
    const welcomeMessage = {
      id: Date.now(),
      text: `Hi ${currentUser?.name || 'there'}! I'm your QuickMart support assistant. How can I help you today?`,
      sender: 'bot',
      timestamp: new Date(),
      type: 'text'
    };
    
    setMessages([welcomeMessage]);
    setChatMode('main');
    
    setTimeout(() => {
      showMainOptions();
    }, 1000);
  };

  const showMainOptions = () => {
    const hasActiveOrders = userOrders.some(order => ['preparing', 'out_for_delivery', 'confirmed'].includes(order.status));
    const hasRecentOrders = userOrders.some(order => {
      const orderTime = new Date(order.created_at);
      const daysDiff = (new Date() - orderTime) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    });

    const options = [
      ...(hasActiveOrders ? [{
        id: 'active_order_help',
        label: '🚨 Help with Active Order',
        description: 'Get help with ongoing orders',
        priority: true
      }] : []),
      ...(hasRecentOrders ? [{
        id: 'recent_order_help',
        label: '📦 Help with Recent Order',
        description: 'Issues with completed orders'
      }] : []),
      {
        id: 'general_help',
        label: '❓ General Help',
        description: 'FAQs and general support'
      },
      {
        id: 'live_chat',
        label: '💬 Chat with Agent',
        description: 'Connect with human support'
      }
    ];

    const optionsMessage = {
      id: Date.now() + 1,
      text: 'What would you like help with? You can also ask me any questions directly.',
      sender: 'bot',
      timestamp: new Date(),
      type: 'options',
      options: options
    };
    
    setMessages(prev => [...prev, optionsMessage]);
  };

  const handleOptionSelect = (optionId) => {
    switch (optionId) {
      case 'active_order_help':
        handleActiveOrderHelp();
        break;
      case 'recent_order_help':
        handleRecentOrderHelp();
        break;
      case 'general_help':
        handleGeneralHelp();
        break;
      case 'live_chat':
        handleLiveChat();
        break;
      default:
        break;
    }
  };

  // Your existing methods (keeping them unchanged)
  const handleActiveOrderHelp = () => {
    const activeOrders = userOrders.filter(order => 
      ['preparing', 'out_for_delivery', 'confirmed'].includes(order.status)
    );

    if (activeOrders.length === 0) {
      addBotMessage("I don't see any active orders. Would you like help with a recent order instead?");
      return;
    }

    if (activeOrders.length === 1) {
      selectOrderForSupport(activeOrders[0]);
    } else {
      showOrderSelection(activeOrders, 'Active Orders');
    }
  };

  const handleRecentOrderHelp = () => {
    const recentOrders = userOrders.filter(order => {
      const orderTime = new Date(order.created_at);
      const daysDiff = (new Date() - orderTime) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    }).slice(0, 5);

    if (recentOrders.length === 0) {
      addBotMessage("I don't see any recent orders. If you have an order number, please share it with me.");
      return;
    }

    showOrderSelection(recentOrders, 'Recent Orders');
  };

  const showOrderSelection = (orders, title) => {
    const orderSelectionMessage = {
      id: Date.now(),
      text: `${title} - Which order do you need help with?`,
      sender: 'bot',
      timestamp: new Date(),
      type: 'order-selection',
      orders: orders
    };
    
    setMessages(prev => [...prev, orderSelectionMessage]);
    setChatMode('order-select');
  };

  const selectOrderForSupport = (order) => {
    setSelectedOrder(order);
    addUserMessage(`Order #${order.id}`);
    
    const issues = mockAPIService.analyzeOrderIssues(order);
    setDetectedIssues(issues);
    
    setTimeout(() => {
      const analysisMessage = {
        id: Date.now(),
        text: `I've analyzed your order #${order.id}. Here are some ways I can help:`,
        sender: 'bot',
        timestamp: new Date(),
        type: 'issue-detection',
        issues: issues,
        orderInfo: {
          id: order.id,
          status: order.status,
          total: order.total,
          items: order.items?.slice(0, 3).map(item => item.name).join(', ') + (order.items?.length > 3 ? '...' : ''),
          estimated_delivery: order.estimated_delivery
        }
      };
      
      setMessages(prev => [...prev, analysisMessage]);
      setChatMode('order-support');
    }, 1500);
  };

  const handleIssueSelect = async (issue) => {
    addUserMessage(issue.title);
    setIsTyping(true);

    try {
      const ticketData = {
        order_id: selectedOrder.id,
        issue_type: issue.id,
        title: issue.title,
        description: issue.description,
        priority: issue.priority,
        user_id: currentUser?.id
      };

      const response = await mockAPIService.createSupportTicket(ticketData);
      
      if (response.success) {
        setActiveTicket(response.ticket);
        
        setTimeout(() => {
          setIsTyping(false);
          
          const autoReply = mockAPIService.getAutoReply(issue.id, selectedOrder);
          addBotMessage(autoReply);
          
          setTimeout(() => {
            const followUpMessage = {
              id: Date.now(),
              text: "What would you like to do next?",
              sender: 'bot',
              timestamp: new Date(),
              type: 'options',
              options: [
                {
                  id: 'track_resolution',
                  label: '🔍 Track Resolution',
                  description: 'Get updates on your issue'
                },
                {
                  id: 'add_details',
                  label: '✏️ Add More Details',
                  description: 'Provide additional information'
                },
                {
                  id: 'escalate',
                  label: '📞 Escalate to Manager',
                  description: 'Speak with a senior agent'
                },
                {
                  id: 'new_issue',
                  label: '🔄 Report Another Issue',
                  description: 'Different problem with same order'
                }
              ]
            };
            setMessages(prev => [...prev, followUpMessage]);
          }, 2000);
          
        }, 1500);
      }
    } catch (error) {
      setIsTyping(false);
      addBotMessage("I'm having trouble processing your request. Let me connect you with a human agent who can help immediately.");
    }
  };

  const handleGeneralHelp = () => {
    const faqMessage = {
      id: Date.now(),
      text: 'Here are some common questions I can help with:',
      sender: 'bot',
      timestamp: new Date(),
      type: 'faq',
      faqs: [
        {
          question: 'What is your delivery time?',
          answer: 'We deliver fresh groceries within 10 minutes of placing your order. Our quick delivery service ensures you get your essentials fast!'
        },
        {
          question: 'What are your delivery charges?',
          answer: 'Delivery is FREE on orders above ₹99. For orders below ₹99, a delivery charge of ₹20 applies.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept all major payment methods including UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery.'
        },
        {
          question: 'How can I track my order?',
          answer: 'You can track your order in real-time by clicking on the "Orders" tab. You\'ll see live updates on your delivery status.'
        }
      ]
    };
    
    setMessages(prev => [...prev, faqMessage]);
    setChatMode('general');
  };

  const handleLiveChat = () => {
    addBotMessage("Connecting you with our support team...");
    
    setTimeout(() => {
      const agentMessage = {
        id: Date.now(),
        text: "Hi! I'm Sarah from QuickMart support. I'm here to help you with any questions or concerns. What can I assist you with today?",
        sender: 'agent',
        timestamp: new Date(),
        type: 'text',
        agentInfo: {
          name: 'Sarah',
          role: 'Support Agent',
          avatar: '👩‍💼'
        }
      };
      
      setMessages(prev => [...prev, agentMessage]);
      setChatMode('live-chat');
    }, 2000);
  };

  const addUserMessage = (text) => {
    const userMessage = {
      id: Date.now(),
      text,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };
    setMessages(prev => [...prev, userMessage]);
  };

  const addBotMessage = (text, delay = 1000) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const botMessage = {
        id: Date.now(),
        text,
        sender: 'bot',
        timestamp: new Date(),
        type: 'text'
      };
      setMessages(prev => [...prev, botMessage]);
    }, delay);
  };

//   const handleSendMessage = () => {
//     if (!inputMessage.trim()) return;

//     addUserMessage(inputMessage);
    
//     // Process the user's question intelligently
//     if (chatMode !== 'live-chat') {
//       const questionAnalysis = processUserQuestion(inputMessage);
      
      
//       setIsTyping(true);
//       setTimeout(() => {
//         setIsTyping(false);
//         addBotMessage(questionAnalysis.response, 0);
        
//         // If confidence is low, offer to escalate
//         if (questionAnalysis.confidence < 0.5) {
//           setTimeout(() => {
//             const escalationMessage = {
//               id: Date.now(),
//               text: "Would you like me to connect you with a human agent for more detailed assistance?",
//               sender: 'bot',
//               timestamp: new Date(),
//               type: 'options',
//               options: [
//                 {
//                   id: 'live_chat',
//                   label: '👤 Yes, connect me',
//                   description: 'Talk to human support'
//                 },
//                 {
//                   id: 'continue_bot',
//                   label: '🤖 No, continue here',
//                   description: 'Keep chatting with me'
//                 }
//               ]
//             };
//             setMessages(prev => [...prev, escalationMessage]);
//           }, 1500);
//         }
//       }, 1000);
//     } else {
//       // Simple auto-response for live chat
//       setTimeout(() => {
//         addBotMessage("Thank you for your message. I'm reviewing your request and will respond shortly.");
//       }, 1500);
//     }

//     setInputMessage('');
//   };



const handleSendMessage = () => {
  if (!inputMessage.trim()) return;

  addUserMessage(inputMessage);
  
  // Process ALL questions intelligently, regardless of chat mode
  const questionAnalysis = processUserQuestion(inputMessage);
  
  // Add context based on current chat mode
  if (chatMode === 'live-chat') {
    questionAnalysis.response = `${questionAnalysis.response}${questionAnalysis.confidence > 0.7 ? ' Is there anything else about this I can help clarify?' : ''}`;
  }
  
  setIsTyping(true);
  
  if (chatMode === 'live-chat') {
    // In live chat, provide intelligent responses but with agent context
    setTimeout(() => {
      setIsTyping(false);
      
      // Add agent response with intelligent answer
      const agentResponse = {
        id: Date.now(),
        text: questionAnalysis.response,
        sender: 'agent',
        timestamp: new Date(),
        type: 'text',
        agentInfo: {
          name: 'Sarah',
          role: 'Support Agent',
          avatar: '👩‍💼'
        }
      };
      
      setMessages(prev => [...prev, agentResponse]);
      
      // If confidence is low, offer additional help
      if (questionAnalysis.confidence < 0.6) {
        setTimeout(() => {
          const followUpAgent = {
            id: Date.now() + 1,
            text: "Is there anything specific about this topic you'd like me to elaborate on, or would you prefer I escalate this to a specialist?",
            sender: 'agent',
            timestamp: new Date(),
            type: 'text',
            agentInfo: {
              name: 'Sarah',
              role: 'Support Agent',
              avatar: '👩‍💼'
            }
          };
          setMessages(prev => [...prev, followUpAgent]);
        }, 2000);
      }
    }, 1000);
    
  } else {
    // Regular bot mode - use your existing logic
    setTimeout(() => {
      setIsTyping(false);
      addBotMessage(questionAnalysis.response, 0);
      
      // If confidence is low, offer to escalate
      if (questionAnalysis.confidence < 0.5) {
        setTimeout(() => {
          const escalationMessage = {
            id: Date.now(),
            text: "Would you like me to connect you with a human agent for more detailed assistance?",
            sender: 'bot',
            timestamp: new Date(),
            type: 'options',
            options: [
              {
                id: 'live_chat',
                label: '👤 Yes, connect me',
                description: 'Talk to human support'
              },
              {
                id: 'continue_bot',
                label: '🤖 No, continue here',
                description: 'Keep chatting with me'
              }
            ]
          };
          setMessages(prev => [...prev, escalationMessage]);
        }, 1500);
      }
    }, 1000);
  }

  setInputMessage('');
};

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Your existing render methods (keeping them unchanged)
  const renderMessage = (message) => {
    switch (message.type) {
      case 'options':
        return (
          <div key={message.id} className="message bot">
            <div className="message-content">
              <div className="message-text">{message.text}</div>
              <div className="message-options">
                {message.options.map(option => (
                  <button
                    key={option.id}
                    className={`option-btn ${option.priority ? 'priority' : ''}`}
                    onClick={() => handleOptionSelect(option.id)}
                  >
                    <div className="option-content">
                      <div className="option-label">{option.label}</div>
                      {option.description && (
                        <div className="option-description">{option.description}</div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );

      case 'order-selection':
        return (
          <div key={message.id} className="message bot">
            <div className="message-content">
              <div className="message-text">{message.text}</div>
              <div className="order-options">
                {message.orders.map(order => (
                  <button
                    key={order.id}
                    className="order-btn"
                    onClick={() => selectOrderForSupport(order)}
                  >
                    <div className="order-info">
                      <div className="order-header">
                        <strong>Order #{order.id}</strong>
                        <span className={`order-status ${order.status}`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="order-details">
                        <span>₹{order.total}</span>
                        <span>•</span>
                        <span>{order.items?.length || 0} items</span>
                        <span>•</span>
                        <span>{new Date(order.created_at).toLocaleDateString()}</span>
                      </div>
                      {order.items && (
                        <div className="order-items">
                          {order.items.slice(0, 3).map(item => item.name).join(', ')}
                          {order.items.length > 3 && '...'}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );

      case 'issue-detection':
        return (
          <div key={message.id} className="message bot">
            <div className="message-content">
              <div className="message-text">{message.text}</div>
              
              {message.orderInfo && (
                <div className="order-summary">
                  <h4>Order Summary</h4>
                  <div className="summary-details">
                    <div><strong>Order ID:</strong> #{message.orderInfo.id}</div>
                    <div><strong>Status:</strong> {message.orderInfo.status}</div>
                    <div><strong>Total:</strong> ₹{message.orderInfo.total}</div>
                    <div><strong>Items:</strong> {message.orderInfo.items}</div>
                  </div>
                </div>
              )}
              
              <div className="issue-options">
                {message.issues.map(issue => (
                  <button
                    key={issue.id}
                    className={`issue-btn ${issue.priority}`}
                    onClick={() => handleIssueSelect(issue)}
                  >
                    <div className="issue-content">
                      <div className="issue-header">
                        <h4>{issue.title}</h4>
                        <span className={`priority-badge ${issue.priority}`}>
                          {issue.priority}
                        </span>
                      </div>
                      <p>{issue.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );

      case 'faq':
        return (
          <div key={message.id} className="message bot">
            <div className="message-content">
              <div className="message-text">{message.text}</div>
              <div className="faq-list">
                {message.faqs.map((faq, index) => (
                  <details key={index} className="faq-item">
                    <summary className="faq-question">{faq.question}</summary>
                    <div className="faq-answer">{faq.answer}</div>
                  </details>
                ))}
              </div>
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );

      default:
        return (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-content">
              {message.sender === 'agent' && message.agentInfo && (
                <div className="agent-info">
                  <span className="agent-avatar">{message.agentInfo.avatar}</span>
                  <div className="agent-details">
                    <strong>{message.agentInfo.name}</strong>
                    <span>{message.agentInfo.role}</span>
                  </div>
                </div>
              )}
              <div className="message-text">
                {message.text.split('\n').map((line, index) => (
                  <React.Fragment key={index}>
                    {line}
                    {index < message.text.split('\n').length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="chatbot-overlay" onClick={onClose}></div>
      
      <div className="enhanced-chatbot-sidebar">
        <div className="chatbot-header">
          <div className="chatbot-title">
            <span className="chatbot-icon">🤖</span>
            <h3>QuickMart Support</h3>
          </div>
          <button className="chatbot-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="chatbot-content">
          <div className="messages-container">
            {messages.map(message => renderMessage(message))}
            
            {isTyping && (
              <div className="message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Show input for any mode except pure option selection */}
        <div className="chatbot-input">
          <div className="input-container">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask me anything..."
              rows="2"
              disabled={isTyping}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isTyping}
              className="send-btn"
            >
              Send
            </button>
          </div>
          <div className="input-suggestions">
            <small>Try asking: "What's your delivery time?", "How do I track my order?", "What payment methods do you accept?"</small>
          </div>
        </div>

        <div className="chatbot-footer">
          <p className="footer-text">
            Need urgent help? Call us at <strong>1800-123-4567</strong>
          </p>
        </div>
      </div>
    </>
  );
};

export default DynamicChatbot;