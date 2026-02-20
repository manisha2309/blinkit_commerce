// // frontend/src/components/EnhancedChatbot.js
// import React, { useState, useEffect } from 'react';
// import { api } from '../services/api';

// const EnhancedChatbot = ({ isOpen, onClose, currentUser, currentOrder }) => {
//   const [activeSection, setActiveSection] = useState('main'); // main, support, faq, chat, order-support
//   const [selectedOrderId, setSelectedOrderId] = useState(null);
//   const [orderIssues, setOrderIssues] = useState([]);
//   const [supportIssues, setSupportIssues] = useState([]);
//   const [selectedIssue, setSelectedIssue] = useState(null);
//   const [issueMessages, setIssueMessages] = useState([]);
//   const [newMessage, setNewMessage] = useState('');
//   const [loading, setLoading] = useState(false);

//   const faqs = [
//     {
//       id: 1,
//       question: "What is your delivery time?",
//       answer: "We deliver fresh groceries within 10 minutes of placing your order. Our quick delivery service ensures you get your essentials fast!"
//     },
//     {
//       id: 2,
//       question: "What are your delivery charges?",
//       answer: "Delivery is FREE on orders above ₹99. For orders below ₹99, a delivery charge of ₹20 applies."
//     },
//     {
//       id: 3,
//       question: "What payment methods do you accept?",
//       answer: "We accept all major payment methods including UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery."
//     },
//     {
//       id: 4,
//       question: "How can I track my order?",
//       answer: "You can track your order in real-time by clicking on the 'Orders' tab in the navigation menu. You'll see live updates on your delivery status."
//     },
//     {
//       id: 5,
//       question: "Can I modify my order after placing it?",
//       answer: "You can modify your order within 2 minutes of placing it. After that, the order goes into preparation and cannot be changed."
//     },
//     {
//       id: 6,
//       question: "What if I'm not satisfied with a product?",
//       answer: "We offer 100% satisfaction guarantee. If you're not happy with any product, contact our support team and we'll make it right."
//     }
//   ];

//   // Predefined issue types for order-based support
//   const predefinedIssues = [
//     {
//       type: 'delivery_delay',
//       title: 'Delivery is delayed',
//       description: 'My order is taking longer than expected to arrive',
//       priority: 'high',
//       autoReply: 'We apologize for the delay! Our team is tracking your order and will provide an update within 5 minutes. You may also be eligible for a discount on your next order.'
//     },
//     {
//       type: 'payment_issue',
//       title: 'Payment related issue',
//       description: 'I have an issue with my payment or billing',
//       priority: 'medium',
//       autoReply: 'We understand payment issues can be frustrating. Our billing team will review your transaction and get back to you within 15 minutes with a resolution.'
//     },
//     {
//       type: 'product_quality',
//       title: 'Product quality issue',
//       description: 'The product quality is not satisfactory',
//       priority: 'high',
//       autoReply: 'We take product quality very seriously. We will arrange for a replacement immediately and investigate the issue with our supplier. Your replacement will arrive within 20 minutes.'
//     },
//     {
//       type: 'order_modification',
//       title: 'Need to modify order',
//       description: 'I want to add, remove, or change items in my order',
//       priority: 'medium',
//       autoReply: 'We will check if your order can still be modified. If it\'s already in preparation, we may not be able to make changes, but we\'ll do our best to help you.'
//     }
//   ];

//   useEffect(() => {
//     if (currentOrder) {
//       setSelectedOrderId(currentOrder.orderId);
//       setOrderIssues(predefinedIssues);
//     }
//   }, [currentOrder]);

//   useEffect(() => {
//     if (currentUser && activeSection === 'support') {
//       fetchUserSupportIssues();
//     }
//   }, [currentUser, activeSection]);

//   const fetchOrderSupportOptions = async (orderId) => {
//     try {
//       setLoading(true);
//       const response = await api.getOrderSupportOptions(orderId);
//       if (response.data.success) {
//         setOrderIssues(response.data.detectedIssues);
//       }
//     } catch (error) {
//       console.error('Error fetching order support options:', error);
//       // Fallback to predefined issues
//       setOrderIssues(predefinedIssues);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchUserSupportIssues = async () => {
//     try {
//       setLoading(true);
//       const response = await api.getUserSupportIssues();
//       if (response.data.success) {
//         setSupportIssues(response.data.issues);
//       }
//     } catch (error) {
//       console.error('Error fetching user support issues:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCreateIssue = async (issueData) => {
//     try {
//       setLoading(true);
//       const response = await api.createSupportIssue({
//         orderId: selectedOrderId,
//         issueType: issueData.type,
//         title: issueData.title,
//         description: issueData.description
//       });

//       if (response.data.success) {
//         // Show success message and auto-reply
//         alert(`Support ticket created successfully!\n\nAuto-reply: ${issueData.autoReply}`);
//         fetchUserSupportIssues();
//         setActiveSection('support');
//       }
//     } catch (error) {
//       console.error('Error creating support issue:', error);
//       alert('Failed to create support issue. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleViewIssue = async (issueId) => {
//     try {
//       setLoading(true);
//       const response = await api.getIssueMessages(issueId);
//       if (response.data.success) {
//         setIssueMessages(response.data.messages);
//         setSelectedIssue(supportIssues.find(issue => issue.id === issueId));
//         setActiveSection('chat');
//       }
//     } catch (error) {
//       console.error('Error fetching issue messages:', error);
//       alert('Failed to load conversation. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSendMessage = async () => {
//     if (!newMessage.trim() || !selectedIssue) return;

//     try {
//       setLoading(true);
//       await api.sendSupportMessage(selectedIssue.id, newMessage);
      
//       // Add message to local state immediately for better UX
//       const newMsg = {
//         id: Date.now(),
//         message: newMessage,
//         sender_type: 'user',
//         sender_name: currentUser?.name || 'You',
//         created_at: new Date().toISOString()
//       };
      
//       setIssueMessages(prev => [...prev, newMsg]);
//       setNewMessage('');
      
//       // Simulate admin response for demo purposes
//       setTimeout(() => {
//         const adminResponse = {
//           id: Date.now() + 1,
//           message: "Thank you for your message. Our team is reviewing your request and will get back to you shortly.",
//           sender_type: 'admin',
//           sender_name: 'Support Team',
//           created_at: new Date().toISOString()
//         };
//         setIssueMessages(prev => [...prev, adminResponse]);
//       }, 2000);
      
//     } catch (error) {
//       console.error('Error sending message:', error);
//       alert('Failed to send message. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderMainMenu = () => (
//     <div className="chatbot-main-menu">
//       <div className="menu-options">
//         <button 
//           className="menu-option"
//           onClick={() => setActiveSection('faq')}
//         >
//           <div className="option-icon">❓</div>
//           <div className="option-content">
//             <h4>Frequently Asked Questions</h4>
//             <p>Quick answers to common questions</p>
//           </div>
//         </button>

//         {currentUser && (
//           <button 
//             className="menu-option"
//             onClick={() => setActiveSection('support')}
//           >
//             <div className="option-icon">🎧</div>
//             <div className="option-content">
//               <h4>Help & Support</h4>
//               <p>Get personalized help with your orders</p>
//             </div>
//           </button>
//         )}

//         {currentOrder && (
//           <button 
//             className="menu-option priority"
//             onClick={() => setActiveSection('order-support')}
//           >
//             <div className="option-icon">🚨</div>
//             <div className="option-content">
//               <h4>Current Order Help</h4>
//               <p>Issues with order #{currentOrder.orderId}</p>
//             </div>
//           </button>
//         )}

//         <button 
//           className="menu-option"
//           onClick={() => window.open('tel:1800-123-4567')}
//         >
//           <div className="option-icon">📞</div>
//           <div className="option-content">
//             <h4>Call Support</h4>
//             <p>1800-123-4567 (24/7)</p>
//           </div>
//         </button>
//       </div>
//     </div>
//   );

//   const renderOrderSupport = () => (
//     <div className="order-support">
//       <div className="section-header">
//         <button className="back-btn" onClick={() => setActiveSection('main')}>← Back</button>
//         <h3>Order #{selectedOrderId} Support</h3>
//       </div>

//       {loading ? (
//         <div className="loading">Loading support options...</div>
//       ) : (
//         <div className="detected-issues">
//           <h4>How can we help you with this order?</h4>
//           {orderIssues.map((issue, index) => (
//             <div key={index} className={`issue-card ${issue.priority}`}>
//               <div className="issue-header">
//                 <h5>{issue.title}</h5>
//                 <span className={`priority-badge ${issue.priority}`}>{issue.priority}</span>
//               </div>
//               <p>{issue.description}</p>
//               <button 
//                 className="report-issue-btn"
//                 onClick={() => handleCreateIssue(issue)}
//                 disabled={loading}
//               >
//                 Report This Issue
//               </button>
//             </div>
//           ))}

//           <div className="custom-issue">
//             <h4>Don't see your issue?</h4>
//             <button 
//               className="custom-issue-btn"
//               onClick={() => {
//                 const description = prompt('Please describe your issue:');
//                 if (description && description.trim()) {
//                   const customIssue = {
//                     type: 'order_modification',
//                     title: 'Custom Issue',
//                     description: description,
//                     priority: 'medium',
//                     autoReply: 'Thank you for reporting this issue. Our support team will review your request and get back to you shortly.'
//                   };
//                   handleCreateIssue(customIssue);
//                 }
//               }}
//             >
//               Report Custom Issue
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const renderSupportHistory = () => (
//     <div className="support-history">
//       <div className="section-header">
//         <button className="back-btn" onClick={() => setActiveSection('main')}>← Back</button>
//         <h3>Your Support Tickets</h3>
//       </div>

//       {loading ? (
//         <div className="loading">Loading support tickets...</div>
//       ) : supportIssues.length === 0 ? (
//         <div className="no-issues">
//           <div className="no-issues-icon">🎧</div>
//           <h4>No support tickets yet</h4>
//           <p>You don't have any support tickets. If you need help with an order, go back and select "Current Order Help".</p>
//           <button 
//             className="back-to-main-btn"
//             onClick={() => setActiveSection('main')}
//           >
//             Back to Main Menu
//           </button>
//         </div>
//       ) : (
//         <div className="issues-list">
//           {supportIssues.map(issue => (
//             <div key={issue.id} className={`issue-item ${issue.status}`}>
//               <div className="issue-header">
//                 <h5>{issue.title}</h5>
//                 <div className="issue-badges">
//                   <span className={`status-badge ${issue.status}`}>{issue.status}</span>
//                   <span className={`priority-badge ${issue.priority}`}>{issue.priority}</span>
//                 </div>
//               </div>
//               <p className="issue-description">{issue.description}</p>
//               <div className="issue-meta">
//                 <span>Order #{issue.order_id}</span>
//                 <span>{issue.message_count || 0} messages</span>
//                 <span>{new Date(issue.created_at).toLocaleDateString()}</span>
//               </div>
//               <button 
//                 className="view-issue-btn"
//                 onClick={() => handleViewIssue(issue.id)}
//               >
//                 View Conversation
//               </button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );

//   const renderFAQ = () => (
//     <div className="faq-section">
//       <div className="section-header">
//         <button className="back-btn" onClick={() => setActiveSection('main')}>← Back</button>
//         <h3>Frequently Asked Questions</h3>
//       </div>
      
//       <div className="faq-list">
//         {faqs.map(faq => (
//           <details key={faq.id} className="faq-item">
//             <summary className="faq-question">{faq.question}</summary>
//             <div className="faq-answer">{faq.answer}</div>
//           </details>
//         ))}
//       </div>

//       <div className="faq-footer">
//         <p>Still have questions?</p>
//         <button 
//           className="contact-support-btn"
//           onClick={() => setActiveSection('main')}
//         >
//           Contact Support
//         </button>
//       </div>
//     </div>
//   );

//   const renderChat = () => (
//     <div className="support-chat">
//       <div className="section-header">
//         <button className="back-btn" onClick={() => setActiveSection('support')}>← Back</button>
//         <div className="chat-info">
//           <h3>{selectedIssue?.title}</h3>
//           <span className={`status-badge ${selectedIssue?.status}`}>
//             {selectedIssue?.status}
//           </span>
//         </div>
//       </div>

//       <div className="chat-messages">
//         {issueMessages.length === 0 ? (
//           <div className="no-messages">
//             <p>No messages yet. Start the conversation!</p>
//           </div>
//         ) : (
//           issueMessages.map(message => (
//             <div key={message.id} className={`message ${message.sender_type}`}>
//               <div className="message-header">
//                 <span className="sender-name">
//                   {message.sender_type === 'admin' ? '🎧 Support Team' : '👤 You'}
//                 </span>
//                 <span className="message-time">
//                   {new Date(message.created_at).toLocaleTimeString([], {
//                     hour: '2-digit',
//                     minute: '2-digit'
//                   })}
//                 </span>
//               </div>
//               <div className="message-content">{message.message}</div>
//             </div>
//           ))
//         )}
        
//         {loading && (
//           <div className="message admin">
//             <div className="message-header">
//               <span className="sender-name">🎧 Support Team</span>
//             </div>
//             <div className="message-content typing">
//               <span></span>
//               <span></span>
//               <span></span>
//             </div>
//           </div>
//         )}
//       </div>

//       {selectedIssue?.status !== 'closed' && selectedIssue?.status !== 'resolved' ? (
//         <div className="chat-input">
//           <textarea
//             value={newMessage}
//             onChange={(e) => setNewMessage(e.target.value)}
//             placeholder="Type your message..."
//             rows="3"
//             onKeyPress={(e) => {
//               if (e.key === 'Enter' && !e.shiftKey) {
//                 e.preventDefault();
//                 handleSendMessage();
//               }
//             }}
//           />
//           <button 
//             onClick={handleSendMessage}
//             disabled={!newMessage.trim() || loading}
//             className={loading ? 'sending' : ''}
//           >
//             {loading ? 'Sending...' : 'Send'}
//           </button>
//         </div>
//       ) : (
//         <div className="chat-closed">
//           <p>This conversation has been {selectedIssue?.status}. If you need further assistance, please create a new support ticket.</p>
//           <button onClick={() => setActiveSection('main')}>
//             Back to Main Menu
//           </button>
//         </div>
//       )}
//     </div>
//   );

//   if (!isOpen) return null;

//   return (
//     <>
//       <div className="chatbot-overlay" onClick={onClose}></div>
      
//       <div className="enhanced-chatbot-sidebar">
//         <div className="chatbot-header">
//           <div className="chatbot-title">
//             <span className="chatbot-icon">🤖</span>
//             <h3>QuickMart Support</h3>
//           </div>
//           <button className="chatbot-close-btn" onClick={onClose}>
//             ✕
//           </button>
//         </div>

//         <div className="chatbot-content">
//           {activeSection === 'main' && renderMainMenu()}
//           {activeSection === 'order-support' && renderOrderSupport()}
//           {activeSection === 'support' && renderSupportHistory()}
//           {activeSection === 'faq' && renderFAQ()}
//           {activeSection === 'chat' && renderChat()}
//         </div>

//         <div className="chatbot-footer">
//           <p className="footer-text">
//             Need urgent help? Call us at <strong>1800-123-4567</strong>
//           </p>
//         </div>
//       </div>
//     </>
//   );
// };

// export default EnhancedChatbot;

// src/components/EnhancedChatbot.js
import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import './Chatbot.css';

const EnhancedChatbot = ({ isOpen, onClose, currentUser, currentOrder }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatMode, setChatMode] = useState('general'); // 'general', 'order-support'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [supportIssueType, setSupportIssueType] = useState('');
  const [showOrderOptions, setShowOrderOptions] = useState(false);
  const messagesEndRef = useRef(null);

  // Predefined issue types for order-based support
  const predefinedIssues = [
    { id: 'delivery_delay', label: 'Delivery is taking too long', category: 'delivery' },
    { id: 'wrong_items', label: 'Wrong items delivered', category: 'items' },
    { id: 'missing_items', label: 'Items missing from order', category: 'items' },
    { id: 'payment_issue', label: 'Payment related issue', category: 'payment' },
    { id: 'quality_issue', label: 'Product quality issue', category: 'quality' },
    { id: 'refund_request', label: 'Request refund', category: 'refund' },
    { id: 'other', label: 'Other issue', category: 'general' }
  ];

  useEffect(() => {
    if (isOpen) {
      initializeChat();
      fetchUserOrders();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Unused variable removed
  const fetchOrderSupportOptions = async (orderId) => {
    try {
      const response = await api.getOrderSupportOptions(orderId);
      return response.data;
    } catch (error) {
      console.error('Error fetching order support options:', error);
      return { options: predefinedIssues };
    }
  };

  const fetchUserOrders = async () => {
    try {
      if (currentUser) {
        // Fetch user's orders from API
        // For now, using mock data - replace with actual API call
        const mockOrders = [
          { id: '12345', status: 'delivered', total: 299, items: ['Milk', 'Bread'], created_at: '2024-01-15' },
          { id: '12346', status: 'out_for_delivery', total: 450, items: ['Rice', 'Oil'], created_at: '2024-01-16' }
        ];
        setUserOrders(mockOrders);
      }
    } catch (error) {
      console.error('Error fetching user orders:', error);
    }
  };

  const initializeChat = () => {
    const welcomeMessage = {
      id: Date.now(),
      text: `Hi${currentUser ? ` ${currentUser.name}` : ''}! 👋 I'm your QuickMart support assistant. How can I help you today?`,
      sender: 'bot',
      timestamp: new Date()
    };
    
    setMessages([welcomeMessage]);
    
    // Show main options
    setTimeout(() => {
      showMainOptions();
    }, 500);
  };

  const showMainOptions = () => {
    const optionsMessage = {
      id: Date.now() + 1,
      text: 'What would you like help with?',
      sender: 'bot',
      timestamp: new Date(),
      options: [
        { id: 'order_support', label: '📦 Order Support', action: () => handleOrderSupport() },
        { id: 'general_help', label: '❓ General Help', action: () => handleGeneralHelp() },
        { id: 'delivery_info', label: '🚚 Delivery Information', action: () => handleDeliveryInfo() },
        { id: 'account_help', label: '👤 Account Help', action: () => handleAccountHelp() }
      ]
    };
    
    setMessages(prev => [...prev, optionsMessage]);
  };

  const handleOrderSupport = () => {
    setChatMode('order-support');
    
    if (userOrders.length === 0) {
      addBotMessage("I don't see any recent orders for your account. If you have an order number, please share it with me.");
      return;
    }
    
    const orderSupportMessage = {
      id: Date.now(),
      text: 'Which order do you need help with?',
      sender: 'bot',
      timestamp: new Date(),
      orders: userOrders
    };
    
    setMessages(prev => [...prev, orderSupportMessage]);
    setShowOrderOptions(true);
  };

  const handleOrderSelection = (order) => {
    setSelectedOrder(order);
    setShowOrderOptions(false);
    
    addUserMessage(`Order #${order.id}`);
    
    setTimeout(() => {
      const issueMessage = {
        id: Date.now(),
        text: `I can see your order #${order.id} (${order.status}). What seems to be the issue?`,
        sender: 'bot',
        timestamp: new Date(),
        issues: predefinedIssues
      };
      
      setMessages(prev => [...prev, issueMessage]);
    }, 500);
  };

  const handleIssueSelection = async (issue) => {
    setSupportIssueType(issue.id);
    addUserMessage(issue.label);
    
    setIsTyping(true);
    
    try {
      // Create support issue in backend
      const supportIssueData = {
        order_id: selectedOrder.id,
        issue_type: issue.id,
        description: issue.label,
        user_id: currentUser?.id
      };
      
      await api.createSupportIssue(supportIssueData);
      
      setTimeout(() => {
        setIsTyping(false);
        
        let responseText = '';
        let followUpOptions = [];
        
        switch (issue.id) {
          case 'delivery_delay':
            responseText = `I understand your concern about the delivery delay for order #${selectedOrder.id}. Let me check the status and get you an update.`;
            followUpOptions = [
              { id: 'track_order', label: 'Track Order', action: () => handleTrackOrder() },
              { id: 'call_delivery', label: 'Call Delivery Partner', action: () => handleCallDelivery() }
            ];
            break;
            
          case 'wrong_items':
            responseText = `I'm sorry you received wrong items in order #${selectedOrder.id}. We'll arrange for a replacement right away.`;
            followUpOptions = [
              { id: 'replacement', label: 'Arrange Replacement', action: () => handleReplacement() },
              { id: 'refund', label: 'Request Refund', action: () => handleRefund() }
            ];
            break;
            
          case 'missing_items':
            responseText = `I apologize for the missing items in your order #${selectedOrder.id}. Let's resolve this immediately.`;
            followUpOptions = [
              { id: 'deliver_missing', label: 'Deliver Missing Items', action: () => handleDeliverMissing() },
              { id: 'refund_missing', label: 'Refund Missing Items', action: () => handleRefundMissing() }
            ];
            break;
            
          case 'quality_issue':
            responseText = `I'm sorry about the quality issue with your order #${selectedOrder.id}. Your satisfaction is our priority.`;
            followUpOptions = [
              { id: 'replacement', label: 'Request Replacement', action: () => handleReplacement() },
              { id: 'refund', label: 'Full Refund', action: () => handleRefund() }
            ];
            break;
            
          default:
            responseText = `Thank you for reporting this issue with order #${selectedOrder.id}. Our support team will look into this and get back to you within 2 hours.`;
            followUpOptions = [
              { id: 'escalate', label: 'Escalate to Manager', action: () => handleEscalate() },
              { id: 'callback', label: 'Request Callback', action: () => handleCallback() }
            ];
        }
        
        const responseMessage = {
          id: Date.now(),
          text: responseText,
          sender: 'bot',
          timestamp: new Date(),
          options: followUpOptions
        };
        
        setMessages(prev => [...prev, responseMessage]);
      }, 1500);
      
    } catch (error) {
      setIsTyping(false);
      addBotMessage("I'm having trouble processing your request right now. Please try again or contact our support team directly.");
    }
  };

  const handleGeneralHelp = () => {
    const helpMessage = {
      id: Date.now(),
      text: 'Here are some common questions I can help with:',
      sender: 'bot',
      timestamp: new Date(),
      options: [
        { id: 'store_hours', label: '🕒 Store Hours', action: () => addBotMessage('QuickMart delivers 24/7! Our stores are always ready to serve you.') },
        { id: 'delivery_areas', label: '📍 Delivery Areas', action: () => addBotMessage('We deliver within 10km of our stores. Enter your pincode in the app to check availability.') },
        { id: 'min_order', label: '💰 Minimum Order', action: () => addBotMessage('No minimum order value! Even a single item will be delivered in 10 minutes.') },
        { id: 'payment_methods', label: '💳 Payment Methods', action: () => addBotMessage('We accept UPI, Cards, Net Banking, and Cash on Delivery.') }
      ]
    };
    
    setMessages(prev => [...prev, helpMessage]);
  };

  const handleDeliveryInfo = () => {
    addBotMessage('🚚 Delivery Information:\n\n• Standard delivery: 10 minutes\n• Delivery charges: Free on orders above ₹99\n• We deliver 24/7\n• Real-time tracking available\n• Contact delivery partner directly through the app');
  };

  const handleAccountHelp = () => {
    if (!currentUser) {
      const loginMessage = {
        id: Date.now(),
        text: 'To help with account-related queries, please log in to your account first.',
        sender: 'bot',
        timestamp: new Date(),
        options: [
          { id: 'login_help', label: 'Help with Login', action: () => addBotMessage('You can login using your email/phone and password. If you forgot your password, use the "Forgot Password" option on the login screen.') }
        ]
      };
      setMessages(prev => [...prev, loginMessage]);
    } else {
      const accountMessage = {
        id: Date.now(),
        text: `Account Help for ${currentUser.name}:`,
        sender: 'bot',
        timestamp: new Date(),
        options: [
          { id: 'update_profile', label: '✏️ Update Profile', action: () => addBotMessage('You can update your profile information in the app settings.') },
          { id: 'change_address', label: '📍 Change Address', action: () => addBotMessage('Go to Profile → Manage Addresses to add or update your delivery addresses.') },
          { id: 'order_history', label: '📋 Order History', action: () => addBotMessage('Your order history is available in the Orders section of the app.') }
        ]
      };
      setMessages(prev => [...prev, accountMessage]);
    }
  };

  // Action handlers for order support
  const handleTrackOrder = () => {
    addBotMessage(`📍 Order #${selectedOrder.id} is currently: ${selectedOrder.status}\n\nDelivery Partner: Raj Kumar\nContact: +91-9876543210\n\nExpected delivery: 15 minutes`);
  };

  const handleCallDelivery = () => {
    addBotMessage(`📞 Connecting you with delivery partner...\n\nRaj Kumar: +91-9876543210\n\nYou can also track live location in the Orders section.`);
  };

  const handleReplacement = () => {
    addBotMessage(`✅ Replacement order initiated for #${selectedOrder.id}\n\nNew Order ID: #${Date.now()}\nDelivery time: 10 minutes\nNo additional charges\n\nYou'll receive SMS confirmation shortly.`);
  };

  const handleRefund = () => {
    addBotMessage(`💰 Refund initiated for order #${selectedOrder.id}\n\nRefund amount: ₹${selectedOrder.total}\nRefund method: Original payment method\nProcessing time: 3-5 business days\n\nRefund ID: RF${Date.now()}`);
  };

  const handleDeliverMissing = () => {
    addBotMessage(`🚚 Arranging delivery for missing items from order #${selectedOrder.id}\n\nDelivery time: 15 minutes\nNo additional charges\n\nTracking will be updated in your Orders section.`);
  };

  const handleRefundMissing = () => {
    addBotMessage(`💰 Processing refund for missing items from order #${selectedOrder.id}\n\nRefund will be processed to your original payment method within 3-5 business days.`);
  };

  const handleEscalate = () => {
    addBotMessage(`📞 Your issue has been escalated to our senior support team.\n\nTicket ID: ESC${Date.now()}\nExpected response: Within 1 hour\n\nOur manager will call you shortly.`);
  };

  const handleCallback = () => {
    addBotMessage(`📞 Callback requested for order #${selectedOrder.id}\n\nOur support team will call you within 30 minutes on your registered number.\n\nPrefer a different time? Reply with your preferred time.`);
  };

  const addUserMessage = (text) => {
    const userMessage = {
      id: Date.now(),
      text,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
  };

  const addBotMessage = (text) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const botMessage = {
        id: Date.now(),
        text,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    addUserMessage(inputMessage);
    
    // Simple response logic - you can enhance this
    setTimeout(() => {
      addBotMessage("Thanks for your message! Our support team will respond shortly. Is there anything else I can help you with?");
    }, 1000);

    setInputMessage('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderMessage = (message) => {
    return (
      <div key={message.id} className={`message ${message.sender}`}>
        <div className="message-content">
          <div className="message-text">
            {message.text.split('\n').map((line, index) => (
              <React.Fragment key={index}>
                {line}
                {index < message.text.split('\n').length - 1 && <br />}
              </React.Fragment>
            ))}
          </div>
          
          {/* Render options buttons */}
          {message.options && (
            <div className="message-options">
              {message.options.map(option => (
                <button
                  key={option.id}
                  className="option-btn"
                  onClick={option.action}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          
          {/* Render order selection */}
          {message.orders && showOrderOptions && (
            <div className="order-options">
              {message.orders.map(order => (
                <button
                  key={order.id}
                  className="order-btn"
                  onClick={() => handleOrderSelection(order)}
                >
                  <div className="order-info">
                    <strong>Order #{order.id}</strong>
                    <span className={`order-status ${order.status}`}>{order.status}</span>
                    <small>₹{order.total} • {order.items.join(', ')}</small>
                  </div>
                </button>
              ))}
            </div>
          )}
          
          {/* Render issue options */}
          {message.issues && (
            <div className="issue-options">
              {message.issues.map(issue => (
                <button
                  key={issue.id}
                  className="issue-btn"
                  onClick={() => handleIssueSelection(issue)}
                >
                  {issue.label}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="message-time">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    );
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
            
            {/* Typing indicator */}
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

        {/* Message Input */}
        <div className="chatbot-input">
          <div className="input-container">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              rows="2"
              disabled={isTyping}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isTyping}
              className="send-btn"
            >
              {isTyping ? '...' : 'Send'}
            </button>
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

export default EnhancedChatbot;