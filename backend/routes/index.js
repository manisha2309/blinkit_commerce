// ========================================
// Backend API Implementation Guide
// File: backend/routes/index.js
// ========================================

const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const mysql = require('mysql2/promise');

const router = express.Router();

// Database connection
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'quick_commerce',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Middleware for authentication
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const sessionId = req.headers['x-session-id'];

  if (!token && !sessionId) {
    return res.status(401).json({ success: false, message: 'Access denied' });
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [decoded.userId]);
      
      if (rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
      
      req.user = rows[0];
      req.sessionId = sessionId;
      next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
  } else {
    // Guest session
    req.sessionId = sessionId;
    req.user = null;
    next();
  }
};

// ========================================
// AUTHENTICATION ROUTES
// ========================================

// Login
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    // Find user by email or phone
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE (email = ? OR phone = ?) AND is_active = TRUE',
      [email, email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check role if specified
    if (role && user.role !== role) {
      return res.status(401).json({ success: false, message: 'Invalid role' });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    
    // Create session
    const sessionId = uuidv4();
    await db.execute(
      'INSERT INTO user_sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [sessionId, user.id]
    );

    // Remove password from response
    delete user.password;

    res.json({
      success: true,
      message: 'Login successful',
      user,
      token,
      sessionId
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Register
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password, address, role = 'user' } = req.body;

    // Check if user exists
    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ? OR phone = ?',
      [email, phone]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [result] = await db.execute(
      'INSERT INTO users (name, email, phone, password, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone, hashedPassword, address, role]
    );

    const userId = result.insertId;

    // Generate JWT token
    const token = jwt.sign({ userId }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    
    // Create session
    const sessionId = uuidv4();
    await db.execute(
      'INSERT INTO user_sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
      [sessionId, userId]
    );

    const user = { id: userId, name, email, phone, address, role, created_at: new Date() };

    res.json({
      success: true,
      message: 'Registration successful',
      user,
      token,
      sessionId
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Verify Session
router.get('/auth/verify-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const [rows] = await db.execute(
      `SELECT u.*, s.expires_at FROM users u 
       JOIN user_sessions s ON u.id = s.user_id 
       WHERE s.id = ? AND s.expires_at > NOW()`,
      [sessionId]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session' });
    }

    const user = rows[0];
    delete user.password;

    res.json({ success: true, user });
  } catch (error) {
    console.error('Session verification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Logout
router.post('/auth/logout', async (req, res) => {
  try {
    const { sessionId } = req.body;
    
    if (sessionId) {
      await db.execute('DELETE FROM user_sessions WHERE id = ?', [sessionId]);
    }

    res.json({ success: true, message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ========================================
// ENHANCED PRODUCT ROUTES (for Admin)
// ========================================

// Get all products for admin
router.get('/admin/products', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { category, status } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (status && status !== 'all') {
      const isActive = status === 'active';
      query += ' AND is_active = ?';
      params.push(isActive);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, products: rows });
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create product (Admin only)
router.post('/admin/products', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { name, price, category, description, image, stock_quantity, is_available = true } = req.body;

    const [result] = await db.execute(
      `INSERT INTO products (name, price, category, description, image, stock, is_active, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, price, category, description, image, stock_quantity, is_available, req.user.id]
    );

    res.json({ 
      success: true, 
      message: 'Product created successfully', 
      productId: result.insertId 
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete product (Admin only)
router.delete('/admin/products/:id', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { id } = req.params;
    const { hard_delete = false } = req.body;

    if (hard_delete) {
      await db.execute('DELETE FROM products WHERE id = ?', [id]);
    } else {
      await db.execute('UPDATE products SET is_active = FALSE WHERE id = ?', [id]);
    }

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ========================================
// SUPPORT SYSTEM ROUTES
// ========================================

// Get order support options
router.get('/support/order-options/:orderId', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.params;

    // Verify order belongs to user (if logged in)
    if (req.user) {
      const [orderCheck] = await db.execute(
        'SELECT id FROM orders WHERE id = ? AND user_id = ?',
        [orderId, req.user.id]
      );

      if (orderCheck.length === 0) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
    }

    // Return predefined support options
    const options = [
      {
        type: 'delivery_delay',
        title: 'Delivery is delayed',
        description: 'My order is taking longer than expected to arrive',
        priority: 'high'
      },
      {
        type: 'payment_issue',
        title: 'Payment related issue', 
        description: 'I have an issue with my payment or billing',
        priority: 'medium'
      },
      {
        type: 'product_quality',
        title: 'Product quality issue',
        description: 'The product quality is not satisfactory',
        priority: 'high'
      },
      {
        type: 'order_modification',
        title: 'Need to modify order',
        description: 'I want to add, remove, or change items in my order',
        priority: 'medium'
      }
    ];

    res.json({ success: true, detectedIssues: options });
  } catch (error) {
    console.error('Get order support options error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create support issue
router.post('/support/issues', authenticateToken, async (req, res) => {
  try {
    const { orderId, issueType, title, description } = req.body;
    const userId = req.user ? req.user.id : null;

    const [result] = await db.execute(
      'INSERT INTO support_issues (user_id, order_id, issue_type, title, description) VALUES (?, ?, ?, ?, ?)',
      [userId, orderId, issueType, title, description]
    );

    const issueId = result.insertId;

    // Add initial auto-reply message
    const autoReplies = {
      delivery_delay: 'We apologize for the delay! Our team is tracking your order and will provide an update within 5 minutes.',
      payment_issue: 'We understand payment issues can be frustrating. Our billing team will review your transaction and get back to you within 15 minutes.',
      product_quality: 'We take product quality very seriously. We will arrange for a replacement immediately.',
      order_modification: 'We will check if your order can still be modified and get back to you shortly.'
    };

    const autoReply = autoReplies[issueType] || 'Thank you for reporting this issue. Our support team will review your request and get back to you shortly.';

    // Add auto-reply message
    await db.execute(
      'INSERT INTO support_messages (issue_id, sender_id, sender_type, message) VALUES (?, 1, "admin", ?)',
      [issueId, autoReply]
    );

    res.json({ 
      success: true, 
      message: 'Support issue created successfully',
      issueId,
      autoReply
    });
  } catch (error) {
    console.error('Create support issue error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user support issues
router.get('/support/issues', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { status = 'all' } = req.query;
    let query = `
      SELECT si.*, o.total_amount, o.created_at as order_date,
             COUNT(sm.id) as message_count
      FROM support_issues si
      LEFT JOIN orders o ON si.order_id = o.id
      LEFT JOIN support_messages sm ON si.id = sm.issue_id
      WHERE si.user_id = ?
    `;
    const params = [req.user.id];

    if (status !== 'all') {
      query += ' AND si.status = ?';
      params.push(status);
    }

    query += ' GROUP BY si.id ORDER BY si.created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, issues: rows });
  } catch (error) {
    console.error('Get user support issues error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get support messages for an issue
router.get('/support/issues/:issueId/messages', authenticateToken, async (req, res) => {
  try {
    const { issueId } = req.params;

    // Verify issue belongs to user
    if (req.user) {
      const [issueCheck] = await db.execute(
        'SELECT id FROM support_issues WHERE id = ? AND user_id = ?',
        [issueId, req.user.id]
      );

      if (issueCheck.length === 0) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }
    }

    const [messages] = await db.execute(
      `SELECT sm.*, u.name as sender_name 
       FROM support_messages sm
       LEFT JOIN users u ON sm.sender_id = u.id
       WHERE sm.issue_id = ?
       ORDER BY sm.created_at ASC`,
      [issueId]
    );

    res.json({ success: true, messages });
  } catch (error) {
    console.error('Get support messages error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Send support message
router.post('/support/issues/:issueId/messages', authenticateToken, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { issueId } = req.params;
    const { message } = req.body;

    // Verify issue belongs to user
    const [issueCheck] = await db.execute(
      'SELECT id FROM support_issues WHERE id = ? AND user_id = ?',
      [issueId, req.user.id]
    );

    if (issueCheck.length === 0) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    await db.execute(
      'INSERT INTO support_messages (issue_id, sender_id, sender_type, message) VALUES (?, ?, "user", ?)',
      [issueId, req.user.id, message]
    );

    // Update issue status to in_progress
    await db.execute(
      'UPDATE support_issues SET status = "in_progress", updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = "open"',
      [issueId]
    );

    res.json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Send support message error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ========================================
// ADMIN DASHBOARD ROUTES
// ========================================

// Get admin dashboard stats
router.get('/admin/dashboard', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    // Get stats
    const [productCount] = await db.execute('SELECT COUNT(*) as count FROM products WHERE is_active = TRUE');
    const [orderCount] = await db.execute('SELECT COUNT(*) as count FROM orders WHERE status IN ("pending", "confirmed", "preparing", "out_for_delivery")');
    const [userCount] = await db.execute('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE');
    const [supportCount] = await db.execute('SELECT COUNT(*) as count FROM support_issues WHERE status IN ("open", "in_progress")');

    const stats = {
      totalProducts: productCount[0].count,
      activeOrders: orderCount[0].count,
      totalUsers: userCount[0].count,
      supportIssues: supportCount[0].count
    };

    res.json({ success: true, stats });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get admin orders
router.get('/admin/orders', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { status } = req.query;
    let query = `
      SELECT o.*, u.name as customer_name 
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      query += ' AND o.status = ?';
      params.push(status);
    }

    query += ' ORDER BY o.created_at DESC LIMIT 100';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, orders: rows });
  } catch (error) {
    console.error('Get admin orders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update order status
router.put('/admin/orders/:id/status', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { id } = req.params;
    const { status, admin_notes } = req.body;

    await db.execute(
      'UPDATE orders SET status = ?, delivery_status = ? WHERE id = ?',
      [status, status, id]
    );

    // Add tracking event
    await db.execute(
      'INSERT INTO order_tracking_events (order_id, event_type, notes) VALUES (?, ?, ?)',
      [id, status, admin_notes || `Status updated to ${status}`]
    );

    res.json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get admin users
router.get('/admin/users', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { role } = req.query;
    let query = 'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE 1=1';
    const params = [];

    if (role && role !== 'all') {
      query += ' AND role = ?';
      params.push(role);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, users: rows });
  } catch (error) {
    console.error('Get admin users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update user status
router.put('/admin/users/:id/status', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { id } = req.params;
    const { is_active } = req.body;

    await db.execute('UPDATE users SET is_active = ? WHERE id = ?', [is_active, id]);

    res.json({ success: true, message: 'User status updated successfully' });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get admin support issues
router.get('/admin/support/issues', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { status } = req.query;
    let query = `
      SELECT si.*, u.name as user_name, o.total_amount as order_amount
      FROM support_issues si
      LEFT JOIN users u ON si.user_id = u.id
      LEFT JOIN orders o ON si.order_id = o.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      query += ' AND si.status = ?';
      params.push(status);
    }

    query += ' ORDER BY si.created_at DESC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, issues: rows });
  } catch (error) {
    console.error('Get admin support issues error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update support issue status
router.put('/admin/support/issues/:id/status', authenticateToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const { id } = req.params;
    const { status, adminMessage } = req.body;

    await db.execute(
      'UPDATE support_issues SET status = ?, resolved_at = ? WHERE id = ?',
      [status, status === 'resolved' ? new Date() : null, id]
    );

    // Add admin message if provided
    if (adminMessage) {
      await db.execute(
        'INSERT INTO support_messages (issue_id, sender_id, sender_type, message) VALUES (?, ?, "admin", ?)',
        [id, req.user.id, adminMessage]
      );
    }

    res.json({ success: true, message: 'Support issue updated successfully' });
  } catch (error) {
    console.error('Update support issue error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;