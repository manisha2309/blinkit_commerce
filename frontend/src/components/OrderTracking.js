
// import React, { useState, useEffect } from 'react';

// const OrderTracking = ({ order, deliveryPerson, onOrderComplete }) => {
//   const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes
//   const [orderStatus, setOrderStatus] = useState('confirmed');
//   const [orderStartTime, setOrderStartTime] = useState(null);

//   // Initialize timer based on order creation time
//   useEffect(() => {
//     if (order) {
//       const storageKey = `order_${order.orderId}_timer`;
//       const savedStartTime = localStorage.getItem(storageKey);
      
//       if (savedStartTime) {
//         // Use existing start time
//         setOrderStartTime(parseInt(savedStartTime));
//       } else {
//         // Set new start time
//         const startTime = Date.now();
//         setOrderStartTime(startTime);
//         localStorage.setItem(storageKey, startTime.toString());
//       }
//     }
//   }, [order]);

//   // Calculate time remaining based on start time
//   useEffect(() => {
//     if (!orderStartTime) return;

//     const updateTimer = () => {
//       const elapsed = Math.floor((Date.now() - orderStartTime) / 1000);
//       const remaining = Math.max(0, 600 - elapsed); // 10 minutes = 600 seconds
      
//       setTimeRemaining(remaining);
      
//       // Update status based on time remaining
//       if (remaining <= 0) {
//         setOrderStatus('delivered');
//         if (onOrderComplete) {
//           setTimeout(() => onOrderComplete(order.orderId), 2000);
//         }
//       } else if (remaining <= 60) {
//         setOrderStatus('arriving');
//       } else if (remaining <= 180) {
//         setOrderStatus('out_for_delivery');
//       } else if (remaining <= 360) {
//         setOrderStatus('being_prepared');
//       } else {
//         setOrderStatus('confirmed');
//       }
//     };

//     updateTimer(); // Initial call
//     const interval = setInterval(updateTimer, 1000);

//     return () => clearInterval(interval);
//   }, [orderStartTime, order, onOrderComplete]);

//   const formatTime = (seconds) => {
//     const minutes = Math.floor(seconds / 60);
//     const remainingSeconds = seconds % 60;
//     return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
//   };

//   const getStatusSteps = () => {
//     const steps = [
//       { label: 'Order Placed', completed: true, icon: '✅' },
//       { label: 'Order Confirmed', completed: true, icon: '✅' },
//       { label: 'Being Prepared', completed: timeRemaining < 540, icon: timeRemaining < 540 ? '✅' : '🔄' },
//       { label: 'Out for Delivery', completed: timeRemaining < 300, icon: timeRemaining < 300 ? '✅' : '📦' },
//       { label: 'Delivered', completed: timeRemaining <= 0, icon: timeRemaining <= 0 ? '✅' : '🚚' }
//     ];
    
//     return steps;
//   };

//   const getStatusMessage = () => {
//     if (timeRemaining <= 0) {
//       return '🎉 Order Delivered Successfully!';
//     } else if (timeRemaining <= 60) {
//       return '🚚 Your delivery partner is almost there!';
//     } else if (timeRemaining <= 180) {
//       return '🛵 Your order is out for delivery!';
//     } else if (timeRemaining <= 360) {
//       return '👨‍🍳 Your order is being prepared!';
//     } else {
//       return '📋 Your order has been confirmed!';
//     }
//   };

//   // Get actual order amount instead of fixed 24
//   const orderAmount = order?.totalAmount || order?.total_amount || 0;

//   if (!order) {
//     return <div className="loading">Loading order...</div>;
//   }

//   return (
//     <div className="order-tracking">
//       <div className="order-header">
//         <h2>🛒 Order #{order.orderId}</h2>
//         <div className="order-amount">₹{orderAmount.toFixed(2)}</div>
//       </div>
      
//       <div className="delivery-promise">
//         {timeRemaining > 0 ? (
//           <div className="timer">
//             <h3>⏱️ Delivery in {formatTime(timeRemaining)}</h3>
//             <p>{getStatusMessage()}</p>
//             <div className="progress-bar">
//               <div 
//                 className="progress-fill" 
//                 style={{ width: `${((600 - timeRemaining) / 600) * 100}%` }}
//               ></div>
//             </div>
//           </div>
//         ) : (
//           <div className="delivered">
//             <h3>✅ Order Delivered!</h3>
//             <p>🎊 Thank you for choosing QuickMart!</p>
//             <p>⭐ Please rate your experience!</p>
//           </div>
//         )}
//       </div>
      
//       {deliveryPerson ? (
//         <div className="delivery-person">
//           <h4>🚴‍♂️ Your Delivery Partner</h4>
//           <div className="person-info">
//             <div className="person-details">
//               <p><strong>{deliveryPerson.name}</strong> is bringing your order</p>
//               <p>📞 Call: {deliveryPerson.phone}</p>
//               <p>⭐ Rating: {deliveryPerson.rating}/5.0</p>
//               {timeRemaining > 0 && (
//                 <p className="delivery-status">
//                   🚴 Currently delivering your order
//                 </p>
//               )}
//             </div>
//             <div className="person-avatar">
//               👤
//             </div>
//           </div>
//         </div>
//       ) : (
//         <div className="delivery-person">
//           <h4>🔍 Assigning delivery partner...</h4>
//           <p>We're finding the best delivery partner for you!</p>
//         </div>
//       )}
      
//       <div className="order-progress">
//         <h4>📋 Order Status</h4>
//         <div className="progress-steps">
//           {getStatusSteps().map((step, index) => (
//             <div key={index} className={`progress-step ${step.completed ? 'completed' : 'pending'}`}>
//               <div className="step-indicator">
//                 {step.icon}
//               </div>
//               <div className="step-label">{step.label}</div>
//               {index < getStatusSteps().length - 1 && (
//                 <div className={`step-line ${step.completed ? 'completed' : 'pending'}`}></div>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Order Items Details */}
//       {order.items && (
//         <div className="order-items">
//           <h4>📦 Order Items</h4>
//           {order.items.map((item, index) => (
//             <div key={index} className="order-item">
//               <span>{item.name} x {item.quantity}</span>
//               <span>₹{(item.price * item.quantity).toFixed(2)}</span>
//             </div>
//           ))}
//         </div>
//       )}

//       <div className="live-tracking">
//         <h4>🗺️ Live Tracking</h4>
//         <div className="map-placeholder">
//           🗺️ <br />
//           {timeRemaining > 180 ? 'Preparing at store...' : 
//            timeRemaining > 60 ? 'On the way to you...' : 
//            timeRemaining > 0 ? 'Almost at your doorstep!' : 
//            'Delivered successfully!'}
//         </div>
//       </div>
      
//       <div className="order-help">
//         <h4>🆘 Need Help?</h4>
//         <div className="help-options">
//           <button className="help-btn">📞 Call Support</button>
//           <button className="help-btn">💬 Chat with Us</button>
//           <button className="help-btn">❓ FAQs</button>
//         </div>
//         <p>📞 Customer Support: 1800-123-4567</p>
//         <p>⏰ Available 24/7 for assistance</p>
//       </div>

//       {timeRemaining <= 0 && (
//         <div className="order-complete-actions">
//           <button className="rate-btn">⭐ Rate Your Experience</button>
//           <button className="reorder-btn">🔄 Reorder Items</button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default OrderTracking;
import React, { useState, useEffect, useRef } from 'react';

const OrderTracking = ({ order, deliveryPerson, onOrderComplete }) => {
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef(null);

  // Initialize start time
  useEffect(() => {
    if (!order) return;

    const storageKey = `order_${order.orderId}_timer`;
    const savedStartTime = localStorage.getItem(storageKey);

    let startTime;

    if (savedStartTime) {
      startTime = parseInt(savedStartTime);
    } else {
      startTime = Date.now();
      localStorage.setItem(storageKey, startTime.toString());
    }

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, 600 - elapsed);

      setTimeRemaining(remaining);

      if (remaining <= 0 && !completed) {
        setCompleted(true);
        clearInterval(intervalRef.current);

        setTimeout(() => {
          if (onOrderComplete) {
            onOrderComplete(order.orderId);
          }
        }, 2000);
      }
    };

    updateTimer();
    intervalRef.current = setInterval(updateTimer, 1000);

    return () => {
      clearInterval(intervalRef.current);
    };
  }, [order]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getStatusMessage = () => {
    if (timeRemaining <= 0) {
      return '🎉 Order Delivered Successfully!';
    } else if (timeRemaining <= 60) {
      return '🚚 Your delivery partner is almost there!';
    } else if (timeRemaining <= 180) {
      return '🛵 Your order is out for delivery!';
    } else if (timeRemaining <= 360) {
      return '👨‍🍳 Your order is being prepared!';
    } else {
      return '📋 Your order has been confirmed!';
    }
  };

  const orderAmount = order?.totalAmount || order?.total_amount || 0;

  if (!order) {
    return <div className="loading">Loading order...</div>;
  }

  return (
    <div className="order-tracking">
      <div className="order-header">
        <h2>🛒 Order #{order.orderId}</h2>
        <div className="order-amount">₹{orderAmount.toFixed(2)}</div>
      </div>

      <div className="delivery-promise">
        {timeRemaining > 0 ? (
          <div className="timer">
            <h3>⏱️ Delivery in {formatTime(timeRemaining)}</h3>
            <p>{getStatusMessage()}</p>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${((600 - timeRemaining) / 600) * 100}%`
                }}
              ></div>
            </div>
          </div>
        ) : (
          <div className="delivered">
            <h3>✅ Order Delivered!</h3>
            <p>🎊 Thank you for choosing QuickMart!</p>
            <p>⭐ Please rate your experience!</p>
          </div>
        )}
      </div>

      {deliveryPerson ? (
        <div className="delivery-person">
          <h4>🚴‍♂️ Your Delivery Partner</h4>
          <div className="person-info">
            <div className="person-details">
              <p><strong>{deliveryPerson.name}</strong> is bringing your order</p>
              <p>📞 Call: {deliveryPerson.phone}</p>
              <p>⭐ Rating: {deliveryPerson.rating}/5.0</p>
            </div>
            <div className="person-avatar">👤</div>
          </div>
        </div>
      ) : (
        <div className="delivery-person">
          <h4>🔍 Assigning delivery partner...</h4>
          <p>We're finding the best delivery partner for you!</p>
        </div>
      )}

      {order.items && (
        <div className="order-items">
          <h4>📦 Order Items</h4>
          {order.items.map((item, index) => (
            <div key={index} className="order-item">
              <span>{item.name} x {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderTracking;