// frontend/src/App.js - FIXED VERSION
import Chatbot from './components/Chatbot';
import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import CartPage from './pages/CartPage';
import OrderStatus from './pages/OrderStatus';
import './App.css';

// Simple Auth Modal Component (inline to avoid import issues)
const SimpleAuthModal = ({ isOpen, onClose, onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    role: 'user'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate authentication (replace with actual API calls later)
    setTimeout(() => {
      const mockUser = {
        id: Date.now(),
        name: formData.name || 'User',
        email: formData.email,
        role: formData.role
      };
      
      const sessionId = 'session_' + Date.now();
      localStorage.setItem('currentUser', JSON.stringify(mockUser));
      localStorage.setItem('sessionId', sessionId);
      
      onAuthSuccess(mockUser, sessionId);
      setLoading(false);
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: 'white', padding: '2rem', borderRadius: '12px',
        width: '400px', maxWidth: '90%'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2>{isLogin ? 'Login' : 'Register'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: '1rem' }}>
              <label>Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                style={{ width: '100%', padding: '0.5rem', margin: '0.5rem 0' }}
                required={!isLogin}
              />
            </div>
          )}
          
          <div style={{ marginBottom: '1rem' }}>
            <label>Email:</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              style={{ width: '100%', padding: '0.5rem', margin: '0.5rem 0' }}
              required
            />
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <label>Password:</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              style={{ width: '100%', padding: '0.5rem', margin: '0.5rem 0' }}
              required
            />
          </div>
          
          {!isLogin && (
            <>
              <div style={{ marginBottom: '1rem' }}>
                <label>Phone:</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  style={{ width: '100%', padding: '0.5rem', margin: '0.5rem 0' }}
                  required={!isLogin}
                />
              </div>
              
              <div style={{ marginBottom: '1rem' }}>
                <label>Role:</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  style={{ width: '100%', padding: '0.5rem', margin: '0.5rem 0' }}
                >
                  <option value="user">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </>
          )}
          
          <button 
            type="submit" 
            disabled={loading}
            style={{
              width: '100%', padding: '0.75rem', marginBottom: '1rem',
              background: '#667eea', color: 'white', border: 'none',
              borderRadius: '8px', cursor: 'pointer'
            }}
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
          </button>
          
          <button 
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            style={{
              width: '100%', padding: '0.5rem',
              background: 'transparent', border: '1px solid #ccc',
              borderRadius: '8px', cursor: 'pointer'
            }}
          >
            {isLogin ? 'Create Account' : 'Already have account? Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

// Simple Admin Panel Component (inline)
const SimpleAdminPanel = ({ currentUser, onLogout, onBackToApp }) => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', category: 'fruits', stock: '', image: ''
  });

  // Load products from localStorage
  useEffect(() => {
    const savedProducts = localStorage.getItem('adminProducts');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      // Default products
      const defaultProducts = [
        { id: 1, name: 'Fresh Bananas', price: 40, category: 'fruits', stock: 100, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200' },
        { id: 2, name: 'Red Apples', price: 120, category: 'fruits', stock: 50, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200' },
        { id: 3, name: 'Fresh Milk', price: 60, category: 'dairy', stock: 75, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200' }
      ];
      setProducts(defaultProducts);
      localStorage.setItem('adminProducts', JSON.stringify(defaultProducts));
      localStorage.setItem('products', JSON.stringify(defaultProducts)); // For user side
    }
  }, []);

  const handleAddProduct = (e) => {
    e.preventDefault();
    const product = {
      id: Date.now(),
      ...newProduct,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock)
    };
    
    const updatedProducts = [...products, product];
    setProducts(updatedProducts);
    localStorage.setItem('adminProducts', JSON.stringify(updatedProducts));
    localStorage.setItem('products', JSON.stringify(updatedProducts)); // Sync with user side
    
    setNewProduct({ name: '', price: '', category: 'fruits', stock: '', image: '' });
    alert('Product added successfully!');
  };

  const handleDeleteProduct = (productId) => {
    if (confirm('Delete this product?')) {
      const updatedProducts = products.filter(p => p.id !== productId);
      setProducts(updatedProducts);
      localStorage.setItem('adminProducts', JSON.stringify(updatedProducts));
      localStorage.setItem('products', JSON.stringify(updatedProducts)); // Sync with user side
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <div style={{
        background: '#667eea', color: 'white', padding: '1rem 2rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: 0 }}>QuickMart Admin</h1>
          <p style={{ margin: 0, opacity: 0.9 }}>Welcome, {currentUser.name}</p>
        </div>
        <div>
          <button 
            onClick={onBackToApp}
            style={{
              background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)',
              color: 'white', padding: '0.5rem 1rem', marginRight: '1rem',
              borderRadius: '4px', cursor: 'pointer'
            }}
          >
            Back to App
          </button>
          <button 
            onClick={onLogout}
            style={{
              background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)',
              color: 'white', padding: '0.5rem 1rem',
              borderRadius: '4px', cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <div style={{ width: '250px', background: 'white', padding: '2rem 0', boxShadow: '2px 0 4px rgba(0,0,0,0.1)' }}>
          <button
            onClick={() => setActiveTab('products')}
            style={{
              width: '100%', padding: '1rem 2rem', background: activeTab === 'products' ? '#eff6ff' : 'transparent',
              border: 'none', textAlign: 'left', cursor: 'pointer',
              borderLeft: activeTab === 'products' ? '4px solid #2563eb' : '4px solid transparent'
            }}
          >
            📦 Products
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '2rem' }}>
          <h2>Product Management</h2>
          
          {/* Add Product Form */}
          <div style={{
            background: 'white', padding: '2rem', borderRadius: '8px',
            marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h3>Add New Product</h3>
            <form onSubmit={handleAddProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <input
                type="text"
                placeholder="Product Name"
                value={newProduct.name}
                onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                required
                style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="number"
                step="0.01"
                placeholder="Price"
                value={newProduct.price}
                onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                required
                style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <select
                value={newProduct.category}
                onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="fruits">Fruits</option>
                <option value="vegetables">Vegetables</option>
                <option value="dairy">Dairy</option>
                <option value="snacks">Snacks</option>
              </select>
              <input
                type="number"
                placeholder="Stock"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                required
                style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="url"
                placeholder="Image URL"
                value={newProduct.image}
                onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', gridColumn: '1 / -1' }}
              />
              <button
                type="submit"
                style={{
                  padding: '0.75rem', background: '#27ae60', color: 'white',
                  border: 'none', borderRadius: '4px', cursor: 'pointer', gridColumn: '1 / -1'
                }}
              >
                Add Product
              </button>
            </form>
          </div>

          {/* Products List */}
          <div style={{
            background: 'white', borderRadius: '8px', padding: '2rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h3>Products ({products.length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {products.map(product => (
                <div key={product.id} style={{
                  border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem'
                }}>
                  <img
                    src={product.image || 'https://via.placeholder.com/150'}
                    alt={product.name}
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px' }}
                  />
                  <h4 style={{ margin: '1rem 0 0.5rem 0' }}>{product.name}</h4>
                  <p style={{ margin: '0.25rem 0' }}>Price: ₹{product.price}</p>
                  <p style={{ margin: '0.25rem 0' }}>Category: {product.category}</p>
                  <p style={{ margin: '0.25rem 0' }}>Stock: {product.stock}</p>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    style={{
                      background: '#dc2626', color: 'white', border: 'none',
                      padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer',
                      marginTop: '1rem'
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [sessionId, setSessionId] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [orderData, setOrderData] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  
  // Enhanced Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    // Initialize session
    let storedSessionId = localStorage.getItem('sessionId');
    if (!storedSessionId) {
      storedSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(7);
      localStorage.setItem('sessionId', storedSessionId);
    }
    setSessionId(storedSessionId);

    // Check for existing user
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('currentUser');
      }
    }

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
  }, []);

  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  const toggleChatbot = () => {
    setIsChatbotOpen(!isChatbotOpen);
  };

  const handleAuthSuccess = (user, newSessionId) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setSessionId(newSessionId);
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('sessionId');
    setCurrentUser(null);
    setIsAuthenticated(false);
    setCurrentPage('home');
    
    // Generate new session
    const newSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(7);
    setSessionId(newSessionId);
    localStorage.setItem('sessionId', newSessionId);
  };

  // Show admin panel if user is admin and on admin page
  if (currentUser && currentUser.role === 'admin' && currentPage === 'admin') {
    return (
      <SimpleAdminPanel 
        currentUser={currentUser}
        onLogout={handleLogout}
        onBackToApp={() => setCurrentPage('home')}
      />
    );
  }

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

        {/* Auth Section */}
        {isAuthenticated ? (
          <div className="nav-user">
            <span>👤 {currentUser.name}</span>
            {currentUser.role === 'admin' && (
              <button 
                className="nav-btn admin-btn"
                onClick={() => navigateTo('admin')}
                style={{ background: 'rgba(255, 215, 0, 0.3)' }}
              >
                ⚙️ Admin
              </button>
            )}
            <button 
              className="nav-btn"
              onClick={handleLogout}
              style={{ background: 'rgba(255, 0, 0, 0.2)' }}
            >
              🚪 Logout
            </button>
          </div>
        ) : (
          <button 
            className="nav-btn login-btn"
            onClick={() => setShowAuthModal(true)}
          >
            👤 Login
          </button>
        )}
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

      {/* Chatbot Component */}
      <Chatbot isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />
      
      {/* Auth Modal */}
      <SimpleAuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default App;