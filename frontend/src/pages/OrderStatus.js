
// // frontend/src/pages/OrderStatus.js
// import React, { useState, useEffect } from 'react';
// import OrderTracking from '../components/OrderTracking';

// const OrderStatus = ({ orderData, allOrders, setAllOrders }) => {
//   const [orders, setOrders] = useState([]);
//   const [deliveryPersons, setDeliveryPersons] = useState({});

//   useEffect(() => {
//     // Initialize orders from passed data or load from localStorage
//     if (orderData && !allOrders.find(order => order.orderId === orderData.orderId)) {
//       const newOrders = [...allOrders, orderData];
//       setAllOrders(newOrders);
//       setOrders(newOrders);
      
//       // Store in localStorage for persistence
//       localStorage.setItem('activeOrders', JSON.stringify(newOrders));
//     } else {
//       // Load existing orders
//       const savedOrders = localStorage.getItem('activeOrders');
//       if (savedOrders) {
//         const parsedOrders = JSON.parse(savedOrders);
//         setOrders(parsedOrders);
//         setAllOrders(parsedOrders);
//       }
//     }

//     // Load delivery persons
//     const savedDeliveryPersons = localStorage.getItem('deliveryPersons');
//     if (savedDeliveryPersons) {
//       setDeliveryPersons(JSON.parse(savedDeliveryPersons));
//     }
//   }, [orderData, allOrders, setAllOrders]);

//   // Generate delivery person for order
//   const generateDeliveryPerson = (orderIdValue) => {
//     const deliveryPersonsList = [
//       { name: 'Rahul Kumar', phone: '+91-7234567890', rating: '4.8' },
//       { name: 'Priya Sharma', phone: '+91-8345678901', rating: '4.9' },
//       { name: 'Amit Singh', phone: '+91-9456789012', rating: '4.7' },
//       { name: 'Sneha Patel', phone: '+91-7567890123', rating: '4.8' },
//       { name: 'Ravi Gupta', phone: '+91-8678901234', rating: '4.6' },
//       { name: 'Kavya Reddy', phone: '+91-9789012345', rating: '4.9' },
//       { name: 'Arjun Mehta', phone: '+91-7890123456', rating: '4.5' },
//       { name: 'Pooja Joshi', phone: '+91-8901234567', rating: '4.7' },
//       { name: 'Vikram Yadav', phone: '+91-9012345678', rating: '4.8' },
//       { name: 'Ananya Roy', phone: '+91-7123456789', rating: '4.9' }
//     ];
    
//     const index = orderIdValue % deliveryPersonsList.length;
//     return deliveryPersonsList[index];
//   };

//   // Assign delivery person after 30 seconds
//   useEffect(() => {
//     orders.forEach(order => {
//       if (!deliveryPersons[order.orderId]) {
//         const timeoutId = setTimeout(() => {
//           const assignedPerson = generateDeliveryPerson(order.orderId);
          
//           setDeliveryPersons(prev => {
//             const updated = {
//               ...prev,
//               [order.orderId]: {
//                 ...assignedPerson,
//                 assignedAt: Date.now(),
//                 busyUntil: Date.now() + (15 * 60 * 1000) // Busy for 15 minutes
//               }
//             };
//             localStorage.setItem('deliveryPersons', JSON.stringify(updated));
//             return updated;
//           });
//         }, 30000);

//         return () => clearTimeout(timeoutId);
//       }
//     });
//   }, [orders, deliveryPersons]);

//   // Remove completed orders
//   const handleOrderComplete = (orderId) => {
//     setOrders(prev => {
//       const filtered = prev.filter(order => order.orderId !== orderId);
//       setAllOrders(filtered);
//       localStorage.setItem('activeOrders', JSON.stringify(filtered));
//       return filtered;
//     });

//     // Free up delivery person
//     setDeliveryPersons(prev => {
//       const updated = { ...prev };
//       delete updated[orderId];
//       localStorage.setItem('deliveryPersons', JSON.stringify(updated));
//       return updated;
//     });
//   };

//   if (orders.length === 0) {
//     return (
//       <div className="no-orders">
//         <h2>No Active Orders</h2>
//         <p>You don't have any orders in progress.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="order-status-page">
//       <h1>Your Orders ({orders.length})</h1>
      
//       {orders.map(order => (
//         <div key={order.orderId} className="order-container">
//           <OrderTracking 
//             order={order}
//             deliveryPerson={deliveryPersons[order.orderId]}
//             onOrderComplete={() => handleOrderComplete(order.orderId)}
//           />
//         </div>
//       ))}
      
//       <div className="order-actions">
//         <button 
//           className="new-order-btn"
//           onClick={() => window.location.href = '/'}
//         >
//           + Place New Order
//         </button>
//       </div>
//     </div>
//   );
// };

// export default OrderStatus;

import React, { useState, useEffect } from 'react';
import OrderTracking from '../components/OrderTracking';

const OrderStatus = ({ orderData, allOrders, setAllOrders }) => {
  const [orders, setOrders] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState({});

  // Initialize orders
  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('activeOrders')) || [];

    if (orderData && !savedOrders.find(o => o.orderId === orderData.orderId)) {
      const updated = [...savedOrders, orderData];
      setOrders(updated);
      setAllOrders(updated);
      localStorage.setItem('activeOrders', JSON.stringify(updated));
    } else {
      setOrders(savedOrders);
      setAllOrders(savedOrders);
    }

    const savedDelivery = JSON.parse(localStorage.getItem('deliveryPersons')) || {};
    setDeliveryPersons(savedDelivery);
  }, [orderData]);

  const generateDeliveryPerson = (orderId) => {
    const list = [
      { name: 'Rahul Kumar', phone: '+91-7234567890', rating: '4.8' },
      { name: 'Priya Sharma', phone: '+91-8345678901', rating: '4.9' },
      { name: 'Amit Singh', phone: '+91-9456789012', rating: '4.7' },
      { name: 'Sneha Patel', phone: '+91-7567890123', rating: '4.8' },
      { name: 'Ravi Gupta', phone: '+91-8678901234', rating: '4.6' }
    ];

    return list[orderId % list.length];
  };

  // Assign delivery persons
  useEffect(() => {
    const timers = [];

    orders.forEach(order => {
      if (!deliveryPersons[order.orderId]) {
        const timer = setTimeout(() => {
          const person = generateDeliveryPerson(order.orderId);

          setDeliveryPersons(prev => {
            const updated = {
              ...prev,
              [order.orderId]: person
            };

            localStorage.setItem('deliveryPersons', JSON.stringify(updated));
            return updated;
          });
        }, 30000);

        timers.push(timer);
      }
    });

    return () => timers.forEach(t => clearTimeout(t));
  }, [orders]);

  const handleOrderComplete = (orderId) => {
    const filtered = orders.filter(o => o.orderId !== orderId);

    setOrders(filtered);
    setAllOrders(filtered);

    localStorage.setItem('activeOrders', JSON.stringify(filtered));
    localStorage.removeItem(`order_${orderId}_timer`);

    setDeliveryPersons(prev => {
      const updated = { ...prev };
      delete updated[orderId];
      localStorage.setItem('deliveryPersons', JSON.stringify(updated));
      return updated;
    });
  };

  if (orders.length === 0) {
    return (
      <div className="no-orders">
        <h2>No Active Orders</h2>
        <p>You don't have any orders in progress.</p>
      </div>
    );
  }

  return (
    <div className="order-status-page">
      <h1>Your Orders ({orders.length})</h1>

      {orders.map(order => (
        <div key={order.orderId} className="order-container">
          <OrderTracking
            order={order}
            deliveryPerson={deliveryPersons[order.orderId]}
            onOrderComplete={handleOrderComplete}
          />
        </div>
      ))}

      <div className="order-actions">
        <button
          className="new-order-btn"
          onClick={() => window.location.href = '/'}
        >
          + Place New Order
        </button>
      </div>
    </div>
  );
};

export default OrderStatus;