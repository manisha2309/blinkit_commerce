// // frontend/src/components/Header.js
// import React from 'react';

// const Header = ({ 
//   currentPage, 
//   cartCount, 
//   navigateTo, 
//   openChatbot, 
//   currentUser, 
//   isAuthenticated, 
//   onShowAuth, 
//   onLogout,
//   activeOrdersCount 
// }) => {
//   return (
//     <header className="header">
//       <div className="header-left">
//         <div className="logo" onClick={() => navigateTo('home')}>
//           <h1>QuickMart</h1>
//           <span className="tagline">10-min delivery</span>
//         </div>
//       </div>

//       <div className="header-center">
//         <nav className="nav-menu">
//           <button 
//             className={currentPage === 'home' ? 'nav-item active' : 'nav-item'}
//             onClick={() => navigateTo('home')}
//           >
//             Home
//           </button>
          
//           <button 
//             className={currentPage === 'cart' ? 'nav-item active' : 'nav-item'}
//             onClick={() => navigateTo('cart')}
//           >
//             Cart {cartCount > 0 && <span className="badge">{cartCount}</span>}
//           </button>

//           {activeOrdersCount > 0 && (
//             <button 
//               className={currentPage === 'order' ? 'nav-item active' : 'nav-item'}
//               onClick={() => navigateTo('order')}
//             >
//               Orders 
//               <span className="badge orders-badge">{activeOrdersCount}</span>
//             </button>
//           )}

//           {currentUser && currentUser.role === 'admin' && (
//             <button 
//               className={currentPage === 'admin' ? 'nav-item active admin-nav' : 'nav-item admin-nav'}
//               onClick={() => navigateTo('admin')}
//             >
//               Admin Panel
//             </button>
//           )}
//         </nav>
//       </div>

//       <div className="header-right">
//         {isAuthenticated ? (
//           <div className="user-menu">
//             <div className="user-info">
//               <span className="user-name">
//                 {currentUser?.name || 'User'}
//                 {currentUser?.role === 'admin' && (
//                   <span className="admin-badge">Admin</span>
//                 )}
//               </span>
//               <div className="user-dropdown">
//                 <button onClick={() => navigateTo('profile')} className="dropdown-item">
//                   Profile
//                 </button>
//                 {currentUser?.role === 'admin' && (
//                   <button onClick={() => navigateTo('admin')} className="dropdown-item">
//                     Admin Panel
//                   </button>
//                 )}
//                 <button onClick={onLogout} className="dropdown-item logout">
//                   Logout
//                 </button>
//               </div>
//             </div>
//           </div>
//         ) : (
//           <div className="auth-buttons">
//             <button onClick={onShowAuth} className="login-btn">
//               Login
//             </button>
//           </div>
//         )}

//         <button className="help-btn" onClick={openChatbot}>
//           Help & Support
//         </button>
//       </div>
//     </header>
//   );
// };

// export default Header;

// src/components/Header.js
import React from 'react';
import './Header.css';

const Header = ({ 
  currentPage, 
  cartCount, 
  navigateTo, 
  openChatbot, 
  currentUser, 
  isAuthenticated, 
  onShowAuth, 
  onLogout, 
  activeOrdersCount 
}) => {
  
  const handleAuthAction = () => {
    if (isAuthenticated) {
      onLogout();
    } else {
      onShowAuth();
    }
  };

  const handleAdminPanel = () => {
    if (currentUser && currentUser.role === 'admin') {
      navigateTo('admin');
    }
  };

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Brand */}
        <div className="header-brand" onClick={() => navigateTo('home')}>
          <div className="brand-logo">
            <span className="logo-icon">⚡</span>
            <div className="brand-text">
              <h1>QuickMart</h1>
              <span className="tagline">10-minute delivery</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="header-nav">
          <button 
            className={currentPage === 'home' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigateTo('home')}
          >
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Home</span>
          </button>
          
          <button 
            className={currentPage === 'cart' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigateTo('cart')}
          >
            <span className="nav-icon">🛒</span>
            <span className="nav-text">Cart</span>
            {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </button>
          
          <button 
            className={currentPage === 'order' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => navigateTo('order')}
          >
            <span className="nav-icon">📦</span>
            <span className="nav-text">Orders</span>
            {activeOrdersCount > 0 && <span className="nav-badge">{activeOrdersCount}</span>}
          </button>

          <button 
            className="nav-btn help-btn"
            onClick={openChatbot}
            title="Need help?"
          >
            <span className="nav-icon">💬</span>
            <span className="nav-text">Help</span>
          </button>
        </nav>

        {/* User Section */}
        <div className="header-user">
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-icon">👤</span>
                <div className="user-details">
                  <span className="user-name">{currentUser.name}</span>
                  <span className="user-role">{currentUser.role}</span>
                </div>
              </div>
              
              <div className="user-actions">
                {currentUser.role === 'admin' && (
                  <button 
                    className="action-btn admin-btn"
                    onClick={handleAdminPanel}
                    title="Admin Panel"
                  >
                    <span>⚙️</span>
                    <span>Admin</span>
                  </button>
                )}
                
                <button 
                  className="action-btn logout-btn"
                  onClick={handleAuthAction}
                  title="Logout"
                >
                  <span>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) : (
            <button 
              className="login-btn"
              onClick={handleAuthAction}
            >
              <span className="login-icon">👤</span>
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Orders Indicator */}
      {activeOrdersCount > 0 && currentPage !== 'order' && (
        <div className="active-orders-banner">
          <div className="banner-content">
            <span className="banner-icon">🚚</span>
            <span className="banner-text">
              {activeOrdersCount === 1 ? '1 order' : `${activeOrdersCount} orders`} in progress
            </span>
            <button 
              className="banner-btn"
              onClick={() => navigateTo('order')}
            >
              Track Orders
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;