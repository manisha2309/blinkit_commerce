// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    
    // Verify user still exists and is active
    const [users] = await db.execute(
      'SELECT id, email, role, is_active FROM users WHERE id = ? AND is_active = TRUE',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token - user not found' 
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired token' 
    });
  }
};

// Verify admin role
const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }
  next();
};

// Optional authentication (for guest users)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      const [users] = await db.execute(
        'SELECT id, email, role FROM users WHERE id = ? AND is_active = TRUE',
        [decoded.userId]
      );
      
      if (users.length > 0) {
        req.user = users[0];
      }
    }
    next();
  } catch (error) {
    // Continue without authentication for guest users
    next();
  }
};

// Session-based authentication (fallback)
const verifySession = async (req, res, next) => {
  try {
    const sessionId = req.headers['x-session-id'] || req.query.sessionId;
    
    if (!sessionId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Session ID required' 
      });
    }

    const [sessions] = await db.execute(`
      SELECT us.user_id, u.email, u.role 
      FROM user_sessions us
      JOIN users u ON us.user_id = u.id
      WHERE us.id = ? AND us.expires_at > NOW() AND u.is_active = TRUE
    `, [sessionId]);

    if (sessions.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid or expired session' 
      });
    }

    req.user = { id: sessions[0].user_id, email: sessions[0].email, role: sessions[0].role };
    next();
  } catch (error) {
    console.error('Session verification error:', error);
    return res.status(401).json({ 
      success: false, 
      message: 'Session verification failed' 
    });
  }
};

module.exports = {
  verifyToken,
  verifyAdmin,
  optionalAuth,
  verifySession
};