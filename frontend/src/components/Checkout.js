// =====================================================
// 3. Frontend: Checkout.js (COMPLETE FILE)
// =====================================================

import React, { useState } from 'react';
import { api } from '../services/api';

const Checkout = ({ cartItems, totalAmount, onGoBack, onOrderCreated }) => {
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [processing, setProcessing] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // ✅ Validation function
  const validateForm = () => {
    if (!customerInfo.name.trim()) {
      alert('Please enter your name');
      return false;
    }

    if (!customerInfo.phone.trim()) {
      alert('Please enter your phone number');
      return false;
    }

    if (customerInfo.phone.length < 10) {
      alert('Please enter a valid phone number (minimum 10 digits)');
      return false;
    }

    if (!customerInfo.address.trim()) {
      alert('Please enter your delivery address');
      return false;
    }

    return true;
  };

  // ✅ Load Razorpay SDK dynamically
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        console.log('Razorpay SDK already loaded');
        return resolve(true);
      }
      console.log('Loading Razorpay SDK...');
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        console.log('Razorpay SDK loaded successfully');
        resolve(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay SDK');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  // ✅ Handle Razorpay payment process
  const handleRazorpayPayment = async () => {
    // Validate form before proceeding
    if (!validateForm()) {
      return;
    }

    setProcessing(true);
    
    try {
      console.log('=== STARTING RAZORPAY PAYMENT ===');
      console.log('Total amount (INR):', totalAmount);

      // Check environment variable
      const razorpayKey = process.env.REACT_APP_RAZORPAY_KEY_ID;
      console.log('Environment Variables Check:');
      console.log('REACT_APP_RAZORPAY_KEY_ID:', razorpayKey ? `${razorpayKey.substring(0, 8)}...` : 'NOT FOUND');
      console.log('REACT_APP_API_BASE:', process.env.REACT_APP_API_BASE);

      if (!razorpayKey) {
        alert('Razorpay configuration error. Please check environment variables.');
        setProcessing(false);
        return;
      }

      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        alert("Failed to load Razorpay SDK. Please check your internet connection and try again.");
        setProcessing(false);
        return;
      }

      console.log('Creating Razorpay order...');
      
      // ✅ FIXED: Send amount in INR, let API convert to paise
      const orderRes = await api.createRazorpayOrder(totalAmount);
      console.log('Order creation response:', orderRes);
      
      const order = orderRes.data;
      console.log('Order data received:', order);

      if (!order.id) {
        throw new Error('Invalid order response - missing order ID');
      }

      if (!order.success) {
        throw new Error(order.message || 'Order creation failed');
      }

      // Razorpay checkout options
      const options = {
        key: razorpayKey,
        amount: order.amount, // Already in paise from backend
        currency: order.currency || 'INR',
        name: "QuickMart",
        description: "Grocery Order Payment",
        order_id: order.id,
        handler: async (response) => {
          console.log('=== PAYMENT SUCCESS ===');
          console.log('Payment response:', response);
          
          try {
            console.log('Verifying payment...');
            const verifyRes = await api.verifyPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });
            
            console.log('Verification response:', verifyRes);
            
            if (verifyRes.data.success) {
              console.log('Payment verified successfully!');
              const fakeOrderId = Math.floor(Math.random() * 10000) + 1000;
              
              onOrderCreated({
                orderId: fakeOrderId,
                success: true,
                method: 'razorpay',
                paymentId: response.razorpay_payment_id,
                customerInfo: customerInfo,
                totalAmount: totalAmount
              });
            } else {
              console.error('Payment verification failed:', verifyRes.data);
              alert(`Payment verification failed: ${verifyRes.data.message || 'Unknown error'}`);
              setProcessing(false);
            }
          } catch (err) {
            console.error("Payment verification error:", err);
            alert(`Error verifying payment: ${err.response?.data?.message || err.message}`);
            setProcessing(false);
          }
        },
        prefill: {
          name: customerInfo.name,
          email: "customer@quickmart.com",
          contact: customerInfo.phone,
        },
        theme: {
          color: "#667eea",
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal dismissed by user');
            setProcessing(false);
          }
        }
      };

      console.log('Opening Razorpay checkout with options:', {
        ...options,
        key: `${options.key.substring(0, 8)}...`,
        amount: `${options.amount} paise (₹${options.amount / 100})`
      });
      
      const rzp = new window.Razorpay(options);
      rzp.open();
      
    } catch (err) {
      console.error("=== PAYMENT ERROR ===");
      console.error("Error details:", err);
      console.error("Error response:", err.response?.data);
      
      let errorMessage = "Unable to initiate payment. ";
      
      if (err.response?.status === 400) {
        errorMessage += err.response.data?.message || "Invalid request data.";
      } else if (err.response?.status === 401) {
        errorMessage += "Invalid Razorpay credentials.";
      } else if (err.response?.status === 500) {
        errorMessage += "Server error. Please try again.";
      } else if (err.response?.data?.message) {
        errorMessage += err.response.data.message;
      } else if (err.message) {
        errorMessage += err.message;
      } else {
        errorMessage += "Please try again.";
      }
      
      alert(errorMessage);
      setProcessing(false);
    }
  };

  // ✅ Handle Cash on Delivery with validation
  const handleCODPayment = async () => {
    // Validate form before proceeding
    if (!validateForm()) {
      return;
    }

    console.log('Processing COD payment...');
    setProcessing(true);
    
    // Show processing for 2 seconds (simulate order creation)
    setTimeout(() => {
      const fakeOrderId = Math.floor(Math.random() * 10000) + 1000;
      
      console.log('COD order created with ID:', fakeOrderId);
      
      onOrderCreated({
        orderId: fakeOrderId,
        success: true,
        method: 'cod',
        customerInfo: customerInfo,
        totalAmount: totalAmount
      });
      
      setProcessing(false);
    }, 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted - processing Razorpay payment');
    handleRazorpayPayment();
  };

  return (
    <div className="checkout">
      <h2>Checkout</h2>

      <div className="checkout-content">
        <div className="customer-details">
          <h3>Delivery Information</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                name="name"
                value={customerInfo.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                required
                disabled={processing}
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={customerInfo.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
                required
                disabled={processing}
              />
            </div>

            <div className="form-group">
              <label>Delivery Address *</label>
              <textarea
                name="address"
                value={customerInfo.address}
                onChange={handleInputChange}
                rows="3"
                placeholder="Enter your complete delivery address"
                required
                disabled={processing}
              />
            </div>

            {/* Payment Method Options */}
            <div className="payment-options">
              <h4>Payment Method</h4>
              <div className="payment-method-buttons">
                <button 
                  type="submit" 
                  className="razorpay-btn"
                  disabled={processing}
                >
                  {processing ? 'Processing...' : `💳 Pay Online (₹${totalAmount.toFixed(2)})`}
                </button>
                <button 
                  type="button" 
                  className="cod-btn"
                  onClick={handleCODPayment}
                  disabled={processing}
                >
                  {processing ? 'Processing...' : '💰 Cash on Delivery'}
                </button>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                onClick={onGoBack} 
                className="back-btn"
                disabled={processing}
              >
                Back to Cart
              </button>
            </div>
          </form>
        </div>

        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {cartItems && cartItems.map(item => (
              <div key={item.id} className="summary-item">
                <span>{item.name} x {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <div className="delivery-promise">
              <p>🚀 Delivery in 10 minutes</p>
              <p>📞 Call support: 1800-123-4567</p>
            </div>
            <hr />
            <div className="total">
              <strong>Total: ₹{totalAmount.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>

      {processing && (
        <div className="processing-overlay">
          <div className="processing-content">
            <div className="spinner"></div>
            <p>Processing your order...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;