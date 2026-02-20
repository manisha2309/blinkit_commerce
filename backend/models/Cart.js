const db = require('../config/database');

class Cart {
  static async addItem(sessionId, productId, quantity) {
    try {
      // Check if item already exists in cart
      const [existing] = await db.execute(
        'SELECT * FROM cart WHERE session_id = ? AND product_id = ?',
        [sessionId, productId]
      );

      if (existing.length > 0) {
        // Update quantity
        await db.execute(
          'UPDATE cart SET quantity = quantity + ? WHERE session_id = ? AND product_id = ?',
          [quantity, sessionId, productId]
        );
      } else {
        // Add new item
        await db.execute(
          'INSERT INTO cart (session_id, product_id, quantity) VALUES (?, ?, ?)',
          [sessionId, productId, quantity]
        );
      }
      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  static async getItems(sessionId) {
    try {
      const [rows] = await db.execute(`
        SELECT c.id, c.quantity, p.name, p.price, p.image 
        FROM cart c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.session_id = ?
      `, [sessionId]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async updateQuantity(cartId, quantity) {
    try {
      await db.execute('UPDATE cart SET quantity = ? WHERE id = ?', [quantity, cartId]);
      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  static async removeItem(cartId) {
    try {
      await db.execute('DELETE FROM cart WHERE id = ?', [cartId]);
      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  static async clearCart(sessionId) {
    try {
      await db.execute('DELETE FROM cart WHERE session_id = ?', [sessionId]);
      return { success: true };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Cart;