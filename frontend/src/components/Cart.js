// frontend/src/components/Cart.js
import React from 'react';

const Cart = ({ cartItems, onUpdateQuantity, onRemoveItem, totalAmount, onProceedToCheckout }) => {
  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Add some items to get started!</p>
      </div>
    );
  }

  return (
    <div className="cart">
      <h2>Your Cart</h2>
      
      <div className="cart-items">
        {cartItems.map(item => (
          <div key={item.id} className="cart-item">
            <img 
              src={item.image || 'https://via.placeholder.com/100x100?text=Product'} 
              alt={item.name}
              className="cart-item-image"
            />
            <div className="cart-item-info">
              <h4>{item.name}</h4>
              <p className="cart-item-price">₹{item.price}</p>
            </div>
            <div className="cart-item-controls">
              <div className="quantity-controls">
                <button 
                  onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                  className="qty-btn"
                >
                  -
                </button>
                <span className="quantity">{item.quantity}</span>
                <button 
                  onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  className="qty-btn"
                >
                  +
                </button>
              </div>
              <button 
                onClick={() => onRemoveItem(item.id)}
                className="remove-btn"
              >
                Remove
              </button>
            </div>
            <div className="cart-item-total">
              ₹{(item.price * item.quantity).toFixed(2)}
            </div>
          </div>
        ))}
      </div>
      
      <div className="cart-summary">
        <div className="delivery-info">
          <p>🚀 Delivery in 10 minutes</p>
          <p>📍 Free delivery</p>
        </div>
        <div className="total-amount">
          <h3>Total: ₹{totalAmount.toFixed(2)}</h3>
        </div>
        <button 
          className="checkout-btn"
          onClick={onProceedToCheckout}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;



