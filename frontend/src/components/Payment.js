// frontend/src/components/Payment.js
import React, { useState } from 'react';
import { api } from '../services/api';

const Payment = ({ totalAmount, onPaymentSuccess, onGoBack }) => {
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [processing, setProcessing] = useState(false);

  // Load Razorpay SDK script dynamically
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (paymentMethod === 'cod') {
      // COD flow
      setProcessing(true);
      try {
        // const { data } = await api.createOrder(
        //   localStorage.getItem('sessionId'),
        //   totalAmount
        // );
        const { data } = await api.createRazorpayOrder(totalAmount);
        if (data.success) {
          onPaymentSuccess({ ...data, method: 'cod' });
        } else {
          alert('COD order creation failed.');
        }
      } catch (err) {
        console.error(err);
        alert('COD order failed.');
      } finally {
        setProcessing(false);
      }
      return;
    }

    // Razorpay flow
    setProcessing(true);
    try {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        alert('Failed to load Razorpay SDK');
        setProcessing(false);
        return;
      }

      // Step 1: Create Razorpay order in backend
      const { data } = await api.createRazorpayOrder(
        localStorage.getItem('sessionId'),
        totalAmount
      );

      if (!data.id) {
        alert('Order creation failed');
        setProcessing(false);
        return;
      }

      // Step 2: Open Razorpay checkout
      const options = {
        // key: process.env.REACT_APP_RAZORPAY_KEY_ID, // Public key
        key: process.env.REACT_APP_RAZORPAY_KEY_ID, // Public key
        amount: data.amount,
        currency: data.currency,
        name: 'QuickMart',
        description: 'Order Payment',
        order_id: data.id,
        handler: async function (response) {
          // Step 3: Verify payment
          const verifyRes = await api.verifyPayment({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature
          });

          if (verifyRes.data.success) {
            onPaymentSuccess(verifyRes.data);
          } else {
            alert('Payment verification failed');
          }
        },
        theme: { color: '#3399cc' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Payment error:', err);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="payment">
      <h2>Payment</h2>

      <div className="payment-content">
        <div className="payment-methods">
          <h3>Select Payment Method</h3>

          <div className="payment-option">
            <input
              type="radio"
              id="razorpay"
              name="payment"
              value="razorpay"
              checked={paymentMethod === 'razorpay'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <label htmlFor="razorpay">
              <img
                src="https://via.placeholder.com/100x40?text=Razorpay"
                alt="Razorpay"
                className="payment-logo"
              />
              Credit/Debit Card, UPI, NetBanking
            </label>
          </div>

          <div className="payment-option">
            <input
              type="radio"
              id="cod"
              name="payment"
              value="cod"
              checked={paymentMethod === 'cod'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <label htmlFor="cod">💰 Cash on Delivery</label>
          </div>
        </div>

        <div className="payment-summary">
          <h3>Payment Summary</h3>
          <div className="amount-breakdown">
            <div className="amount-row">
              <span>Subtotal:</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div className="amount-row">
              <span>Delivery Charges:</span>
              <span>₹0.00</span>
            </div>
            <div className="amount-row total">
              <span><strong>Total Amount:</strong></span>
              <span><strong>₹{totalAmount.toFixed(2)}</strong></span>
            </div>
          </div>

          <div className="payment-actions">
            <button onClick={onGoBack} className="back-btn">
              Back
            </button>
            <button
              onClick={handlePayment}
              className="pay-btn"
              disabled={processing}
            >
              {processing ? 'Processing...' : `Pay ₹${totalAmount.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>

      <div className="payment-security">
        <p>🔒 Your payment information is secure and encrypted</p>
      </div>
    </div>
  );
};

export default Payment;
