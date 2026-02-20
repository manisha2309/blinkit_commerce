


// // frontend/src/pages/CartPage.js
// import React, { useState, useEffect } from 'react';
// import Cart from '../components/Cart';
// import Checkout from '../components/Checkout';
// import { api } from '../services/api';

// const CartPage = ({ sessionId, navigateTo, setCartCount, setOrderData, allOrders, setAllOrders }) => {
//   const [cartItems, setCartItems] = useState([]);
//   const [currentStep, setCurrentStep] = useState('cart'); // cart, checkout
//   const [totalAmount, setTotalAmount] = useState(0);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchCartItems();
//   }, [sessionId]);

//   const fetchCartItems = async () => {
//     if (!sessionId) return;
//     try {
//       const response = await api.getCartItems(sessionId);
//       setCartItems(response.data);
//       calculateTotal(response.data);
//       setLoading(false);
      
//       // Update cart count
//       const totalItems = response.data.reduce((sum, item) => sum + item.quantity, 0);
//       setCartCount(totalItems);
//     } catch (error) {
//       console.error('Error fetching cart items:', error);
//       setLoading(false);
//     }
//   };

//   const calculateTotal = (items) => {
//     const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
//     setTotalAmount(total);
//   };

//   const handleUpdateQuantity = async (cartId, newQuantity) => {
//     if (newQuantity <= 0) {
//       await handleRemoveItem(cartId);
//       return;
//     }

//     try {
//       await api.updateCartItem(cartId, newQuantity);
//       fetchCartItems();
//     } catch (error) {
//       console.error('Error updating quantity:', error);
//     }
//   };

//   const handleRemoveItem = async (cartId) => {
//     try {
//       await api.removeFromCart(cartId);
//       fetchCartItems();
//     } catch (error) {
//       console.error('Error removing item:', error);
//     }
//   };

//   const proceedToCheckout = () => {
//     if (cartItems.length === 0) {
//       alert('Your cart is empty!');
//       return;
//     }
//     setCurrentStep('checkout');
//   };

//   // Create complete order data with all necessary information
//   const handleOrderCreated = (orderResponse) => {
//     console.log('Order created:', orderResponse);
    
//     // Create comprehensive order data
//     const completeOrderData = {
//       orderId: orderResponse.orderId,
//       totalAmount: totalAmount,
//       customerInfo: orderResponse.customerInfo,
//       paymentMethod: orderResponse.method || 'unknown',
//       paymentId: orderResponse.paymentId,
//       items: cartItems.map(item => ({
//         id: item.id,
//         name: item.name,
//         price: item.price,
//         quantity: item.quantity,
//         image: item.image
//       })),
//       orderTime: new Date().toISOString(),
//       status: 'confirmed',
//       estimatedDelivery: new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 minutes from now
//     };

//     // Store order data for the OrderStatus component
//     setOrderData(completeOrderData);
    
//     // Add to all orders list
//     const updatedOrders = [...(allOrders || []), completeOrderData];
//     setAllOrders(updatedOrders);
    
//     // Store in localStorage for persistence across page refreshes
//     localStorage.setItem('currentOrder', JSON.stringify(completeOrderData));
//     localStorage.setItem('activeOrders', JSON.stringify(updatedOrders));
    
//     // Clear cart count (simulate cart being cleared)
//     setCartCount(0);
    
//     // Navigate to order tracking page
//     navigateTo('order');
//   };

//   if (loading) {
//     return <div className="loading">Loading cart...</div>;
//   }

//   return (
//     <div className="cart-page">
//       {currentStep === 'cart' && (
//         <Cart 
//           cartItems={cartItems}
//           onUpdateQuantity={handleUpdateQuantity}
//           onRemoveItem={handleRemoveItem}
//           totalAmount={totalAmount}
//           onProceedToCheckout={proceedToCheckout}
//         />
//       )}
      
//       {currentStep === 'checkout' && (
//         <Checkout 
//           cartItems={cartItems}
//           totalAmount={totalAmount}
//           onGoBack={() => setCurrentStep('cart')}
//           onOrderCreated={handleOrderCreated}
//         />
//       )}
//     </div>
//   );
// };

// export default CartPage;


// frontend/src/pages/CartPage.js - UPDATED VERSION
import React, { useState, useEffect } from 'react';
import Cart from '../components/Cart';
import Checkout from '../components/Checkout';
import { api } from '../services/api';

const CartPage = ({ sessionId, navigateTo, setCartCount, setOrderData, allOrders, setAllOrders }) => {
  const [cartItems, setCartItems] = useState([]);
  const [currentStep, setCurrentStep] = useState('cart'); // cart, checkout
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCartItems();
  }, [sessionId]);

  const fetchCartItems = async () => {
    if (!sessionId) return;
    
    try {
      // Try API first
      const response = await api.getCartItems(sessionId);
      setCartItems(response.data);
      calculateTotal(response.data);
      setLoading(false);
      
      // Update cart count
      const totalItems = response.data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalItems);
    } catch (error) {
      console.error('Error fetching cart items from API:', error);
      
      // Fallback to localStorage if API fails
      try {
        const savedCart = localStorage.getItem(`cart_${sessionId}`);
        if (savedCart) {
          const items = JSON.parse(savedCart);
          setCartItems(items);
          calculateTotal(items);
          const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(totalItems);
        } else {
          setCartItems([]);
          setCartCount(0);
        }
      } catch (localError) {
        console.error('Error loading cart from localStorage:', localError);
        setCartItems([]);
        setCartCount(0);
      }
      
      setLoading(false);
    }
  };

  const calculateTotal = (items) => {
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setTotalAmount(total);
  };

  const handleUpdateQuantity = async (cartId, newQuantity) => {
    if (newQuantity <= 0) {
      await handleRemoveItem(cartId);
      return;
    }

    try {
      // Try API first
      await api.updateCartItem(cartId, newQuantity);
      fetchCartItems();
    } catch (error) {
      console.error('Error updating quantity via API:', error);
      
      // Fallback to localStorage
      try {
        const savedCart = localStorage.getItem(`cart_${sessionId}`) || '[]';
        let cartItems = JSON.parse(savedCart);
        
        const itemIndex = cartItems.findIndex(item => item.id === cartId);
        if (itemIndex >= 0) {
          cartItems[itemIndex].quantity = newQuantity;
          localStorage.setItem(`cart_${sessionId}`, JSON.stringify(cartItems));
          fetchCartItems(); // Refresh the display
        }
      } catch (localError) {
        console.error('Error updating quantity in localStorage:', localError);
        alert('Failed to update quantity');
      }
    }
  };

  const handleRemoveItem = async (cartId) => {
    try {
      // Try API first
      await api.removeFromCart(cartId);
      fetchCartItems();
    } catch (error) {
      console.error('Error removing item via API:', error);
      
      // Fallback to localStorage
      try {
        const savedCart = localStorage.getItem(`cart_${sessionId}`) || '[]';
        let cartItems = JSON.parse(savedCart);
        
        cartItems = cartItems.filter(item => item.id !== cartId);
        localStorage.setItem(`cart_${sessionId}`, JSON.stringify(cartItems));
        fetchCartItems(); // Refresh the display
      } catch (localError) {
        console.error('Error removing item from localStorage:', localError);
        alert('Failed to remove item');
      }
    }
  };

  const proceedToCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    setCurrentStep('checkout');
  };

  // Create complete order data with all necessary information
  const handleOrderCreated = (orderResponse) => {
    console.log('Order created:', orderResponse);
    
    // Create comprehensive order data
    const completeOrderData = {
      orderId: orderResponse.orderId || Date.now(),
      totalAmount: totalAmount,
      customerInfo: orderResponse.customerInfo || { 
        name: orderResponse.customerName || 'Guest User',
        phone: orderResponse.customerPhone || '',
        address: orderResponse.deliveryAddress || ''
      },
      paymentMethod: orderResponse.method || 'cod',
      paymentId: orderResponse.paymentId || null,
      items: cartItems.map(item => ({
        id: item.product_id || item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      })),
      orderTime: new Date().toISOString(),
      status: 'confirmed',
      estimatedDelivery: new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 minutes from now
    };

    // Store order data for the OrderStatus component
    setOrderData(completeOrderData);
    
    // Add to all orders list
    const updatedOrders = [...(allOrders || []), completeOrderData];
    setAllOrders(updatedOrders);
    
    // Store in localStorage for persistence across page refreshes
    localStorage.setItem('currentOrder', JSON.stringify(completeOrderData));
    localStorage.setItem('activeOrders', JSON.stringify(updatedOrders));
    
    // Clear cart
    try {
      // Try to clear via API
      api.clearCart(sessionId).catch(() => {
        // If API fails, clear localStorage
        localStorage.removeItem(`cart_${sessionId}`);
      });
    } catch (error) {
      // Clear localStorage as fallback
      localStorage.removeItem(`cart_${sessionId}`);
    }
    
    setCartCount(0);
    
    // Navigate to order tracking page
    navigateTo('order');
  };

  if (loading) {
    return <div className="loading">Loading cart...</div>;
  }

  return (
    <div className="cart-page">
      {currentStep === 'cart' && (
        <Cart 
          cartItems={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          totalAmount={totalAmount}
          onProceedToCheckout={proceedToCheckout}
        />
      )}
      
      {currentStep === 'checkout' && (
        <Checkout 
          cartItems={cartItems}
          totalAmount={totalAmount}
          onGoBack={() => setCurrentStep('cart')}
          onOrderCreated={handleOrderCreated}
        />
      )}
    </div>
  );
};

export default CartPage;