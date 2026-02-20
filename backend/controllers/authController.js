// backend/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class AuthController {
  // Register new user
  static async register(req, res) {
    try {
      const { name, email, phone, password, address, role = 'user' } = req.body;

      // Validation
      if (!name || !email || !phone || !password) {
        return res.status(400).json({ 
          success: false, 
          message: 'All fields are required' 
        });
      }

      // Check if user already exists
      const [existingUser] = await db.execute(
        'SELECT id FROM users WHERE email = ? OR phone = ?',
        [email, phone]
      );

      if (existingUser.length > 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'User already exists with this email or phone' 
        });
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Insert new user
      const [result] = await db.execute(
        'INSERT INTO users (name, email, phone, password, address, role) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, phone, hashedPassword, address || '', role]
      );

      const userId = result.insertId;

      // Generate session
      const sessionId = uuidv4();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

      await db.execute(
        'INSERT INTO user_sessions (id, user_id, expires_at) VALUES (?, ?, ?)',
        [sessionId, userId, expiresAt]
      );

      // Generate JWT
      const token = jwt.sign(
        { userId, email, role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '30d' }
      );

      res.json({
        success: true,
        message: 'Registration successful',
        user: {
          id: userId,
          name,
          email,
          phone,
          role,
          address
        },
        token,
        sessionId
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Registration failed' 
      });
    }
  }

  // Login user
  static async login(req, res) {
    try {
      const { identifier, password } = req.body; // identifier can be email or phone

      if (!identifier || !password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email/Phone and password are required' 
        });
      }

      // Find user by email or phone
      const [users] = await db.execute(
        'SELECT * FROM users WHERE (email = ? OR phone = ?) AND is_active = TRUE',
        [identifier, identifier]
      );

      if (users.length === 0) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid credentials' 
        });
      }

      const user = users[0];

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid credentials' 
        });
      }

      // Generate new session
      const sessionId = uuidv4();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

      await db.execute(
        'INSERT INTO user_sessions (id, user_id, expires_at) VALUES (?, ?, ?)',
        [sessionId, user.id, expiresAt]
      );

      // Generate JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '30d' }
      );

      res.json({
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          address: user.address
        },
        token,
        sessionId
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Login failed' 
      });
    }
  }

  // Logout user
  static async logout(req, res) {
    try {
      const { sessionId } = req.body;

      if (sessionId) {
        await db.execute('DELETE FROM user_sessions WHERE id = ?', [sessionId]);
      }

      res.json({
        success: true,
        message: 'Logout successful'
      });

    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Logout failed' 
      });
    }
  }

  // Verify session
  static async verifySession(req, res) {
    try {
      const { sessionId } = req.params;

      const [sessions] = await db.execute(`
        SELECT us.*, u.name, u.email, u.phone, u.role, u.address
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

      const session = sessions[0];
      res.json({
        success: true,
        user: {
          id: session.user_id,
          name: session.name,
          email: session.email,
          phone: session.phone,
          role: session.role,
          address: session.address
        }
      });

    } catch (error) {
      console.error('Session verification error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Session verification failed' 
      });
    }
  }

  // Get user profile
  static async getProfile(req, res) {
    try {
      const { userId } = req.user; // From middleware

      const [users] = await db.execute(
        'SELECT id, name, email, phone, role, address, created_at FROM users WHERE id = ? AND is_active = TRUE',
        [userId]
      );

      if (users.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'User not found' 
        });
      }

      res.json({
        success: true,
        user: users[0]
      });

    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch profile' 
      });
    }
  }

  // Update user profile
  static async updateProfile(req, res) {
    try {
      const { userId } = req.user;
      const { name, phone, address } = req.body;

      await db.execute(
        'UPDATE users SET name = ?, phone = ?, address = ?, updated_at = NOW() WHERE id = ?',
        [name, phone, address, userId]
      );

      res.json({
        success: true,
        message: 'Profile updated successfully'
      });

    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to update profile' 
      });
    }
  }
}

module.exports = AuthController;