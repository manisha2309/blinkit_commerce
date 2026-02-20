// // // frontend/src/App.js
// import Chatbot from './components/Chatbot';
// import React, { useState, useEffect } from 'react';
// import Home from './pages/Home';
// import CartPage from './pages/CartPage';
// import OrderStatus from './pages/OrderStatus';
// import './App.css';

// function App() {
//   const [currentPage, setCurrentPage] = useState('home');
//   const [sessionId, setSessionId] = useState('');
//   const [cartCount, setCartCount] = useState(0);
//   const [orderData, setOrderData] = useState(null);
//   const [allOrders, setAllOrders] = useState([]);
//   const [isChatbotOpen, setIsChatbotOpen] = useState(false);

//   useEffect(() => {
//     // Generate or retrieve session ID
//     let storedSessionId = localStorage.getItem('sessionId');
//     if (!storedSessionId) {
//       storedSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(7);
//       localStorage.setItem('sessionId', storedSessionId);
//     }
//     setSessionId(storedSessionId);

// //     // Load existing orders from localStorage
//     const savedOrders = localStorage.getItem('activeOrders');
//     if (savedOrders) {
//       try {
//         const parsedOrders = JSON.parse(savedOrders);
//         setAllOrders(parsedOrders);
//       } catch (error) {
//         console.error('Error parsing saved orders:', error);
//       }
//     }
//   }, []);

//   const navigateTo = (page) => {
//     setCurrentPage(page);
//   };

//   const toggleChatbot = () => {
//     setIsChatbotOpen(!isChatbotOpen);
//   };

//   const renderNavigation = () => (
//     <nav className="app-nav">
//       <div className="nav-brand">
//         <h1>QuickMart</h1>
//         <span className="tagline">10-minute delivery</span>
//       </div>
      
//       <div className="nav-links">
//         <button 
//           className={currentPage === 'home' ? 'nav-btn active' : 'nav-btn'}
//           onClick={() => navigateTo('home')}
//         >
//           🏠 Home
//         </button>
        
//         <button 
//           className={currentPage === 'cart' ? 'nav-btn active' : 'nav-btn'}
//           onClick={() => navigateTo('cart')}
//         >
// //           🛒 Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
// //         </button>
        
// //         <button 
//           className={currentPage === 'order' ? 'nav-btn active' : 'nav-btn'}
//           onClick={() => navigateTo('order')}
//         >
//           📦 Orders {allOrders.length > 0 && <span className="order-badge">{allOrders.length}</span>}
//         </button>

//         <button 
//           className="nav-btn chatbot-btn"
//           onClick={toggleChatbot}
//           title="Need help?"
//         >
//           🤖 Help
//         </button>
//       </div>

//       {/* Quick Order Status Indicator */}
//       {allOrders.length > 0 && (
//         <div className="quick-status">
//           <span className="status-text">
//             {allOrders.length === 1 ? '1 active order' : `${allOrders.length} active orders`}
//           </span>
//           <div className="status-indicator active"></div>
//         </div>
//       )}
//     </nav>
//   );

//   const renderCurrentPage = () => {
//     switch (currentPage) {
//       case 'home':
//         return (
//           <Home 
//             sessionId={sessionId} 
//             navigateTo={navigateTo}
//             setCartCount={setCartCount}
//           />
//         );
      
//       case 'cart':
//         return (
//           <CartPage 
//             sessionId={sessionId}
//             navigateTo={navigateTo}
//             setCartCount={setCartCount}
//             setOrderData={setOrderData}
//             allOrders={allOrders}
//             setAllOrders={setAllOrders}
//           />
//         );
      
//       case 'order':
//         return (
//           <OrderStatus 
//             orderData={orderData}
//             allOrders={allOrders}
//             setAllOrders={setAllOrders}
//           />
//         );
      
//       default:
//         return (
//           <Home 
//             sessionId={sessionId} 
//             navigateTo={navigateTo}
//             setCartCount={setCartCount}
//           />
//         );
//     }
//   };

//   return (
//     <div className="App">
//       {renderNavigation()}
      
//       <main className="app-content">
//         {renderCurrentPage()}
//       </main>
      
//       {/* Global notification for new orders */}
//       {allOrders.length > 0 && currentPage !== 'order' && (
//         <div className="floating-order-notification">
//           <div className="notification-content">
//             <span className="notification-icon">🚚</span>
//             <div className="notification-text">
//               <strong>{allOrders.length} order{allOrders.length > 1 ? 's' : ''} in progress</strong>
//               <p>Track your deliveries</p>
//             </div>
//             <button 
//               className="notification-btn"
//               onClick={() => navigateTo('order')}
//             >
//               Track
//             </button>
//           </div>
//         </div>
//       )}

//       {/* Chatbot Component */}
//       <Chatbot isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />
      
//       {/* Service worker for background timer */}
//       <script>
//         {`
//           // Register service worker for background processing
//           if ('serviceWorker' in navigator) {
//             navigator.serviceWorker.register('/timer-worker.js')
//               .then(registration => console.log('SW registered'))
//               .catch(error => console.log('SW registration failed'));
//           }
//         `}
//       </script>
//     </div>
//   );
// }

// export default App;


// // frontend/src/App.js
// import React, { useState, useEffect } from 'react';
// import { v4 as uuidv4 } from 'uuid';

// // Import components
// import Header from './components/Header';
// import Home from './pages/Home';
// import CartPage from './pages/CartPage';
// import OrderStatus from './pages/OrderStatus';
// import EnhancedChatbot from './components/EnhancedChatbot';
// import { AuthModal } from './components/Auth/AuthModal';
// import { AdminPanel } from './components/Admin/AdminPanel';

// // Import services
// import { api } from './services/api';

// // Import styles
// import './App.css';

// function App() {
//   // Core state
//   const [currentPage, setCurrentPage] = useState('home');
//   const [sessionId, setSessionId] = useState('');
//   const [cartCount, setCartCount] = useState(0);
  
//   // Order management
//   const [orderData, setOrderData] = useState(null);
//   const [allOrders, setAllOrders] = useState([]);
  
//   // Authentication state
//   const [currentUser, setCurrentUser] = useState(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [showAuthModal, setShowAuthModal] = useState(false);
  
//   // UI state
//   const [isChatbotOpen, setIsChatbotOpen] = useState(false);
//   const [loading, setLoading] = useState(true);

//   // Initialize app
//   useEffect(() => {
//     initializeApp();
//   }, []);

//   const initializeApp = async () => {
//     try {
//       // Check for existing session
//       const savedUser = localStorage.getItem('currentUser');
//       const savedSessionId = localStorage.getItem('sessionId');
//       const authToken = localStorage.getItem('authToken');

//       if (savedUser && savedSessionId && authToken) {
//         // Verify session is still valid
//         try {
//           const response = await api.verifySession(savedSessionId);
//           if (response.data.success) {
//             setCurrentUser(JSON.parse(savedUser));
//             setSessionId(savedSessionId);
//             setIsAuthenticated(true);
//           } else {
//             // Clear invalid session
//             clearAuthData();
//           }
//         } catch (error) {
//           console.error('Session verification failed:', error);
//           clearAuthData();
//         }
//       } else {
//         // Create guest session
//         const guestSessionId = uuidv4();
//         setSessionId(guestSessionId);
//         localStorage.setItem('sessionId', guestSessionId);
//       }

//       // Load saved orders
//       const savedOrders = localStorage.getItem('activeOrders');
//       if (savedOrders) {
//         try {
//           const parsedOrders = JSON.parse(savedOrders);
//           setAllOrders(parsedOrders);
          
//           // Set current order if exists
//           const currentOrder = localStorage.getItem('currentOrder');
//           if (currentOrder) {
//             setOrderData(JSON.parse(currentOrder));
//           }
//         } catch (error) {
//           console.error('Error loading saved orders:', error);
//         }
//       }

//     } catch (error) {
//       console.error('Error initializing app:', error);
//       // Fallback to guest session
//       const guestSessionId = uuidv4();
//       setSessionId(guestSessionId);
//       localStorage.setItem('sessionId', guestSessionId);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const clearAuthData = () => {
//     localStorage.removeItem('authToken');
//     localStorage.removeItem('sessionId');
//     localStorage.removeItem('currentUser');
//     setCurrentUser(null);
//     setIsAuthenticated(false);
    
//     // Create new guest session
//     const guestSessionId = uuidv4();
//     setSessionId(guestSessionId);
//     localStorage.setItem('sessionId', guestSessionId);
//   };

//   const handleAuthSuccess = (user, newSessionId) => {
//     if (user) {
//       setCurrentUser(user);
//       setIsAuthenticated(true);
//       setSessionId(newSessionId);
//     } else {
//       // Guest user
//       setCurrentUser(null);
//       setIsAuthenticated(false);
//       const guestSessionId = uuidv4();
//       setSessionId(guestSessionId);
//       localStorage.setItem('sessionId', guestSessionId);
//     }
//     setShowAuthModal(false);
//   };

//   const handleLogout = () => {
//     try {
//       if (sessionId) {
//         api.logout(sessionId);
//       }
//     } catch (error) {
//       console.error('Logout error:', error);
//     }
    
//     clearAuthData();
//     setCurrentPage('home');
//     setOrderData(null);
//     setAllOrders([]);
//     setCartCount(0);
//   };

//   const navigateTo = (page) => {
//     setCurrentPage(page);
//   };

//   const openChatbot = () => {
//     setIsChatbotOpen(true);
//   };

//   const closeChatbot = () => {
//     setIsChatbotOpen(false);
//   };

//   if (loading) {
//     return (
//       <div className="app-loading">
//         <div className="loading-spinner"></div>
//         <p>Loading QuickMart...</p>
//       </div>
//     );
//   }

//   // Show admin panel if user is admin
//   if (currentUser && currentUser.role === 'admin' && currentPage === 'admin') {
//     return (
//       <AdminPanel 
//         currentUser={currentUser} 
//         onLogout={handleLogout}
//       />
//     );
//   }

//   return (
//     <div className="App">
//       <Header 
//         currentPage={currentPage}
//         cartCount={cartCount}
//         navigateTo={navigateTo}
//         openChatbot={openChatbot}
//         currentUser={currentUser}
//         isAuthenticated={isAuthenticated}
//         onShowAuth={() => setShowAuthModal(true)}
//         onLogout={handleLogout}
//         activeOrdersCount={allOrders.length}
//       />

//       <main className="main-content">
//         {currentPage === 'home' && (
//           <Home 
//             sessionId={sessionId}
//             navigateTo={navigateTo}
//             setCartCount={setCartCount}
//           />
//         )}

//         {currentPage === 'cart' && (
//           <CartPage 
//             sessionId={sessionId}
//             navigateTo={navigateTo}
//             setCartCount={setCartCount}
//             setOrderData={setOrderData}
//             allOrders={allOrders}
//             setAllOrders={setAllOrders}
//           />
//         )}

//         {currentPage === 'order' && (
//           <OrderStatus 
//             orderData={orderData}
//             allOrders={allOrders}
//             setAllOrders={setAllOrders}
//           />
//         )}
//       </main>

//       <EnhancedChatbot 
//         isOpen={isChatbotOpen}
//         onClose={closeChatbot}
//         currentUser={currentUser}
//         currentOrder={orderData}
//       />

//       <AuthModal 
//         isOpen={showAuthModal}
//         onClose={() => setShowAuthModal(false)}
//         onAuthSuccess={handleAuthSuccess}
//       />

//       {/* Floating chat button */}
//       <button className="floating-chat-btn" onClick={openChatbot}>
//          Help
//       </button>
//     </div>
//   );
// }

// export default App;

// // frontend/src/App.js
// // import React, { useState, useEffect } from 'react';
// // import { v4 as uuidv4 } from 'uuid';

// // // Import components
// // import Header from './components/Header';
// // import Home from './pages/Home';
// // import CartPage from './pages/CartPage';
// // import OrderStatus from './pages/OrderStatus';
// // import EnhancedChatbot from './components/EnhancedChatbot';
// // import { AuthModal } from './components/Auth/AuthModal';
// // import { AdminPanel } from './components/Admin/AdminPanel';

// // // Import services
// // import { api } from './services/api';

// // // Import styles
// // import './App.css';
// // import './components/Header.css';
// // import './components/Chatbot.css';
// // import './components/Admin/Admin.css';

// // function App() {
// //   // Core state
// //   const [currentPage, setCurrentPage] = useState('home');
// //   const [sessionId, setSessionId] = useState('');
// //   const [cartCount, setCartCount] = useState(0);
  
// //   // Order management
// //   const [orderData, setOrderData] = useState(null);
// //   const [allOrders, setAllOrders] = useState([]);
  
// //   // Authentication state
// //   const [currentUser, setCurrentUser] = useState(null);
// //   const [isAuthenticated, setIsAuthenticated] = useState(false);
// //   const [showAuthModal, setShowAuthModal] = useState(false);
  
// //   // UI state
// //   const [isChatbotOpen, setIsChatbotOpen] = useState(false);
// //   const [loading, setLoading] = useState(true);

// //   // Initialize app
// //   useEffect(() => {
// //     initializeApp();
// //   }, []);

// //   const initializeApp = async () => {
// //     try {
// //       // Check for existing session
// //       const savedUser = localStorage.getItem('currentUser');
// //       const savedSessionId = localStorage.getItem('sessionId');
// //       const authToken = localStorage.getItem('authToken');

// //       if (savedUser && savedSessionId && authToken) {
// //         // Verify session is still valid
// //         try {
// //           const response = await api.verifySession(savedSessionId);
// //           if (response.data.success) {
// //             setCurrentUser(JSON.parse(savedUser));
// //             setSessionId(savedSessionId);
// //             setIsAuthenticated(true);
// //           } else {
// //             // Clear invalid session
// //             clearAuthData();
// //           }
// //         } catch (error) {
// //           console.error('Session verification failed:', error);
// //           clearAuthData();
// //         }
// //       } else {
// //         // Create guest session
// //         const guestSessionId = uuidv4();
// //         setSessionId(guestSessionId);
// //         localStorage.setItem('sessionId', guestSessionId);
// //       }

// //       // Load saved orders
// //       const savedOrders = localStorage.getItem('activeOrders');
// //       if (savedOrders) {
// //         try {
// //           const parsedOrders = JSON.parse(savedOrders);
// //           setAllOrders(parsedOrders);
          
// //           // Set current order if exists
// //           const currentOrder = localStorage.getItem('currentOrder');
// //           if (currentOrder) {
// //             setOrderData(JSON.parse(currentOrder));
// //           }
// //         } catch (error) {
// //           console.error('Error loading saved orders:', error);
// //         }
// //       }

// //       // Fetch cart count for authenticated users
// //       if (savedUser && savedSessionId) {
// //         await fetchCartCount(savedSessionId);
// //       }

// //     } catch (error) {
// //       console.error('Error initializing app:', error);
// //       // Fallback to guest session
// //       const guestSessionId = uuidv4();
// //       setSessionId(guestSessionId);
// //       localStorage.setItem('sessionId', guestSessionId);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchCartCount = async (currentSessionId) => {
// //     try {
// //       const response = await api.getCartItems(currentSessionId);
// //       if (response.data.success) {
// //         const totalItems = response.data.cartItems.reduce((sum, item) => sum + item.quantity, 0);
// //         setCartCount(totalItems);
// //       }
// //     } catch (error) {
// //       console.error('Error fetching cart count:', error);
// //     }
// //   };

// //   const clearAuthData = () => {
// //     localStorage.removeItem('authToken');
// //     localStorage.removeItem('sessionId');
// //     localStorage.removeItem('currentUser');
// //     setCurrentUser(null);
// //     setIsAuthenticated(false);
    
// //     // Create new guest session
// //     const guestSessionId = uuidv4();
// //     setSessionId(guestSessionId);
// //     localStorage.setItem('sessionId', guestSessionId);
// //   };

// //   const handleAuthSuccess = (user, newSessionId) => {
// //     if (user) {
// //       setCurrentUser(user);
// //       setIsAuthenticated(true);
// //       setSessionId(newSessionId);
      
// //       // Fetch cart count for the new user
// //       fetchCartCount(newSessionId);
// //     } else {
// //       // Guest user
// //       setCurrentUser(null);
// //       setIsAuthenticated(false);
// //       const guestSessionId = uuidv4();
// //       setSessionId(guestSessionId);
// //       localStorage.setItem('sessionId', guestSessionId);
// //     }
// //     setShowAuthModal(false);
// //   };

// //   const handleLogout = async () => {
// //     try {
// //       if (sessionId) {
// //         await api.logout(sessionId);
// //       }
// //     } catch (error) {
// //       console.error('Logout error:', error);
// //     }
    
// //     clearAuthData();
// //     setCurrentPage('home');
// //     setOrderData(null);
// //     setAllOrders([]);
// //     setCartCount(0);
// //   };

// //   const navigateTo = (page) => {
// //     setCurrentPage(page);
// //   };

// //   const openChatbot = () => {
// //     setIsChatbotOpen(true);
// //   };

// //   const closeChatbot = () => {
// //     setIsChatbotOpen(false);
// //   };

// //   if (loading) {
// //     return (
// //       <div className="app-loading">
// //         <div className="loading-spinner">
// //           <div className="spinner"></div>
// //         </div>
// //         <p>Loading QuickMart...</p>
// //       </div>
// //     );
// //   }

// //   // Show admin panel if user is admin
// //   if (currentUser && currentUser.role === 'admin' && currentPage === 'admin') {
// //     return (
// //       <AdminPanel 
// //         currentUser={currentUser} 
// //         onLogout={handleLogout}
// //       />
// //     );
// //   }

// //   return (
// //     <div className="App">
// //       <Header 
// //         currentPage={currentPage}
// //         cartCount={cartCount}
// //         navigateTo={navigateTo}
// //         openChatbot={openChatbot}
// //         currentUser={currentUser}
// //         isAuthenticated={isAuthenticated}
// //         onShowAuth={() => setShowAuthModal(true)}
// //         onLogout={handleLogout}
// //         activeOrdersCount={allOrders.length}
// //       />

// //       <main className="main-content">
// //         {currentPage === 'home' && (
// //           <Home 
// //             sessionId={sessionId}
// //             navigateTo={navigateTo}
// //             setCartCount={setCartCount}
// //           />
// //         )}

// //         {currentPage === 'cart' && (
// //           <CartPage 
// //             sessionId={sessionId}
// //             navigateTo={navigateTo}
// //             setCartCount={setCartCount}
// //             setOrderData={setOrderData}
// //             allOrders={allOrders}
// //             setAllOrders={setAllOrders}
// //           />
// //         )}

// //         {currentPage === 'order' && (
// //           <OrderStatus 
// //             orderData={orderData}
// //             allOrders={allOrders}
// //             setAllOrders={setAllOrders}
// //           />
// //         )}
// //       </main>

// //       <EnhancedChatbot 
// //         isOpen={isChatbotOpen}
// //         onClose={closeChatbot}
// //         currentUser={currentUser}
// //         currentOrder={orderData}
// //       />

// //       <AuthModal 
// //         isOpen={showAuthModal}
// //         onClose={() => setShowAuthModal(false)}
// //         onAuthSuccess={handleAuthSuccess}
// //       />

// //       {/* Floating chat button */}
// //       <button className="floating-chat-btn" onClick={openChatbot}>
// //         💬 Help
// //       </button>
// //     </div>
// //   );
// // }

// // export default App;



// frontend/src/App.js
import Chatbot from './components/DynamicChatbot';
import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import CartPage from './pages/CartPage';
import OrderStatus from './pages/OrderStatus';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [sessionId, setSessionId] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [orderData, setOrderData] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  // Mock current user for chatbot (you can replace this with actual user data)
  const [currentUser, setCurrentUser] = useState({
    id: 'user_123',
    name: 'Guest User', // You can change this or make it dynamic
    email: 'guest@example.com'
  });

  useEffect(() => {
    // Generate or retrieve session ID
    let storedSessionId = localStorage.getItem('sessionId');
    if (!storedSessionId) {
      storedSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(7);
      localStorage.setItem('sessionId', storedSessionId);
    }
    setSessionId(storedSessionId);

    // Load existing orders from localStorage
    const savedOrders = localStorage.getItem('activeOrders');
    if (savedOrders) {
      try {
        const parsedOrders = JSON.parse(savedOrders);
        setAllOrders(parsedOrders);
      } catch (error) {
        console.error('Error parsing saved orders:', error);
      }
    }

    // Load current order if exists
    const savedCurrentOrder = localStorage.getItem('currentOrder');
    if (savedCurrentOrder) {
      try {
        const parsedCurrentOrder = JSON.parse(savedCurrentOrder);
        setOrderData(parsedCurrentOrder);
      } catch (error) {
        console.error('Error parsing current order:', error);
      }
    }
  }, []);

  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  const toggleChatbot = () => {
    setIsChatbotOpen(!isChatbotOpen);
  };

  const renderNavigation = () => (
    <nav className="app-nav">
      <div className="nav-brand">
        <h1>QuickMart</h1>
        <span className="tagline">10-minute delivery</span>
      </div>
      
      <div className="nav-links">
        <button 
          className={currentPage === 'home' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => navigateTo('home')}
        >
          🏠 Home
        </button>
        
        <button 
          className={currentPage === 'cart' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => navigateTo('cart')}
        >
          🛒 Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
        
        <button 
          className={currentPage === 'order' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => navigateTo('order')}
        >
          📦 Orders {allOrders.length > 0 && <span className="order-badge">{allOrders.length}</span>}
        </button>

        <button 
          className="nav-btn chatbot-btn"
          onClick={toggleChatbot}
          title="Need help?"
        >
          🤖 Help
        </button>
      </div>

      {/* Quick Order Status Indicator */}
      {allOrders.length > 0 && (
        <div className="quick-status">
          <span className="status-text">
            {allOrders.length === 1 ? '1 active order' : `${allOrders.length} active orders`}
          </span>
          <div className="status-indicator active"></div>
        </div>
      )}
    </nav>
  );

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <Home 
            sessionId={sessionId} 
            navigateTo={navigateTo}
            setCartCount={setCartCount}
          />
        );
      
      case 'cart':
        return (
          <CartPage 
            sessionId={sessionId}
            navigateTo={navigateTo}
            setCartCount={setCartCount}
            setOrderData={setOrderData}
            allOrders={allOrders}
            setAllOrders={setAllOrders}
          />
        );
      
      case 'order':
        return (
          <OrderStatus 
            orderData={orderData}
            allOrders={allOrders}
            setAllOrders={setAllOrders}
          />
        );
      
      default:
        return (
          <Home 
            sessionId={sessionId} 
            navigateTo={navigateTo}
            setCartCount={setCartCount}
          />
        );
    }
  };

  return (
    <div className="App">
      {renderNavigation()}
      
      <main className="app-content">
        {renderCurrentPage()}
      </main>
      
      {/* Global notification for new orders */}
      {allOrders.length > 0 && currentPage !== 'order' && (
        <div className="floating-order-notification">
          <div className="notification-content">
            <span className="notification-icon">🚚</span>
            <div className="notification-text">
              <strong>{allOrders.length} order{allOrders.length > 1 ? 's' : ''} in progress</strong>
              <p>Track your deliveries</p>
            </div>
            <button 
              className="notification-btn"
              onClick={() => navigateTo('order')}
            >
              Track
            </button>
          </div>
        </div>
      )}

      {/* Enhanced Chatbot Component with proper props */}
      <Chatbot 
        isOpen={isChatbotOpen} 
        onClose={() => setIsChatbotOpen(false)}
        currentUser={currentUser}
        currentOrder={orderData}
        userOrders={allOrders}
      />
      
      {/* Service worker for background timer */}
      <script>
        {`
          // Register service worker for background processing
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/timer-worker.js')
              .then(registration => console.log('SW registered'))
              .catch(error => console.log('SW registration failed'));
          }
        `}
      </script>
    </div>
  );
}


export default App;