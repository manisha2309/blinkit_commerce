// src/components/Chatbot.js
import React, { useState } from 'react';

const Chatbot = ({ isOpen, onClose }) => {
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const faqs = [
    {
      id: 1,
      question: "What is your delivery time?",
      answer: "We deliver fresh groceries within 10 minutes of placing your order. Our quick delivery service ensures you get your essentials fast!"
    },
    {
      id: 2,
      question: "What are your delivery charges?",
      answer: "Delivery is FREE on orders above ₹99. For orders below ₹99, a delivery charge of ₹20 applies."
    },
    {
      id: 3,
      question: "What payment methods do you accept?",
      answer: "We accept all major payment methods including UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery."
    },
    {
      id: 4,
      question: "How can I track my order?",
      answer: "You can track your order in real-time by clicking on the 'Orders' tab in the navigation menu. You'll see live updates on your delivery status."
    }
  ];

  const handleQuestionClick = (questionId) => {
    setSelectedQuestion(selectedQuestion === questionId ? null : questionId);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="chatbot-overlay" onClick={onClose}></div>
      
      {/* Chatbot Sidebar */}
      <div className="chatbot-sidebar">
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-title">
            <span className="chatbot-icon">🤖</span>
            <h3>QuickMart Support</h3>
          </div>
          <button className="chatbot-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Welcome Message */}
        <div className="chatbot-welcome">
          <div className="bot-message">
            <div className="bot-avatar">🤖</div>
            <div className="message-bubble bot-bubble">
              <p>Hi! I'm here to help. Click on any question below to get instant answers:</p>
            </div>
          </div>
        </div>

        {/* FAQ Content */}
        <div className="chatbot-content">
          {faqs.map((faq) => (
            <div key={faq.id} className="faq-item">
              <button
                className={`question-btn ${selectedQuestion === faq.id ? 'active' : ''}`}
                onClick={() => handleQuestionClick(faq.id)}
              >
                <span className="question-text">{faq.question}</span>
                <span className="question-arrow">
                  {selectedQuestion === faq.id ? '▼' : '▶'}
                </span>
              </button>
              
              {selectedQuestion === faq.id && (
                <div className="answer-container">
                  <div className="bot-message">
                    <div className="bot-avatar">🤖</div>
                    <div className="message-bubble bot-bubble">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="chatbot-footer">
          <p className="footer-text">Need more help? Contact us at support@quickmart.com</p>
        </div>
      </div>
    </>
  );
};

export default Chatbot;