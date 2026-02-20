// backend/controllers/adminController.js
const db = require('../config/database');

class AdminController {
  // Dashboard statistics
  static async getDashboardStats(req, res) {
    try {
      // Get various statistics
      const [productStats] = await db.execute(`
        SELECT 
          COUNT(*) as total_products,
          COUNT(CASE WHEN is_active = TRUE THEN 1 END) as active_products,
          COUNT(CASE WHEN stock <= 5 THEN 1 END) as low_stock_products
        FROM products
      `);

      const [userStats] = await db.execute(`
        SELECT 
          COUNT(*) as total_users,
          COUNT(CASE WHEN role = 'user' THEN 1 END) as customers,
          COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins
        FROM users WHERE is_active = TRUE
      `);

      const [orderStats] = await db.execute(`
        SELECT 
          COUNT(*) as total_orders,
          COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_orders,
          COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN 1 END) as today_orders,
          SUM(total_amount) as total_revenue,
          AVG(total_amount) as avg_order_value
        FROM orders
      `);

      const [supportStats] = await db.execute(`
        SELECT 
          COUNT(*) as total_issues,
          COUNT(CASE WHEN status = 'open' THEN 1 END) as open_issues,
          COUNT(CASE WHEN priority = 'urgent' OR priority = 'high' THEN 1 END) as priority_issues
        FROM support_issues
      `);

      // Recent orders
      const [recentOrders] = await db.execute(`
        SELECT 
          o.id, o.total_amount, o.status, o.customer_name, o.created_at,
          COUNT(oi.id) as item_count
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        GROUP BY o.id
        ORDER BY o.created_at DESC
        LIMIT 10
      `);

      res.json({
        success: true,
        data: {
          products: productStats[0],
          users: userStats[0],
          orders: orderStats[0],
          support: supportStats[0],
          recentOrders
        }
      });

    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard statistics'
      });
    }
  }

  // Product management
  static async getAllProducts(req, res) {
    try {
      const { category = 'all', status = 'all', search = '' } = req.query;
      
      let conditions = [];
      let params = [];

      if (category !== 'all') {
        conditions.push('category = ?');
        params.push(category);
      }

      if (status === 'active') {
        conditions.push('is_active = TRUE');
      } else if (status === 'inactive') {
        conditions.push('is_active = FALSE');
      }

      if (search.trim()) {
        conditions.push('(name LIKE ? OR description LIKE ?)');
        params.push(`%${search}%`, `%${search}%`);
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      const [products] = await db.execute(`
        SELECT 
          p.*,
          u.name as created_by_name
        FROM products p
        LEFT JOIN users u ON p.created_by = u.id
        ${whereClause}
        ORDER BY p.created_at DESC
      `, params);

      res.json({
        success: true,
        data: products
      });

    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products'
      });
    }
  }

  static async createProduct(req, res) {
    try {
      const { name, description, price, category, image, stock } = req.body;
      const adminId = req.user.id;

      // Validation
      if (!name || !price || !category) {
        return res.status(400).json({
          success: false,
          message: 'Name, price, and category are required'
        });
      }

      if (price <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be greater than 0'
        });
      }

      // Check if product with same name exists
      const [existingProduct] = await db.execute(
        'SELECT id FROM products WHERE name = ?',
        [name]
      );

      if (existingProduct.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Product with this name already exists'
        });
      }

      const [result] = await db.execute(`
        INSERT INTO products (name, description, price, category, image, stock, created_by, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
      `, [name, description || '', price, category, image || '', stock || 0, adminId]);

      res.json({
        success: true,
        message: 'Product created successfully',
        productId: result.insertId
      });

    } catch (error) {
      console.error('Error creating product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create product'
      });
    }
  }

  static async updateProduct(req, res) {
    try {
      const { productId } = req.params;
      const { name, description, price, category, image, stock, is_active } = req.body;

      // Validation
      if (price && price <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be greater than 0'
        });
      }

      // Check if product exists
      const [existingProduct] = await db.execute(
        'SELECT id FROM products WHERE id = ?',
        [productId]
      );

      if (existingProduct.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      // Build update query dynamically
      const updateFields = [];
      const updateValues = [];

      if (name !== undefined) {
        updateFields.push('name = ?');
        updateValues.push(name);
      }
      if (description !== undefined) {
        updateFields.push('description = ?');
        updateValues.push(description);
      }
      if (price !== undefined) {
        updateFields.push('price = ?');
        updateValues.push(price);
      }
      if (category !== undefined) {
        updateFields.push('category = ?');
        updateValues.push(category);
      }
      if (image !== undefined) {
        updateFields.push('image = ?');
        updateValues.push(image);
      }
      if (stock !== undefined) {
        updateFields.push('stock = ?');
        updateValues.push(stock);
      }
      if (is_active !== undefined) {
        updateFields.push('is_active = ?');
        updateValues.push(is_active);
      }

      updateFields.push('updated_at = NOW()');
      updateValues.push(productId);

      await db.execute(`
        UPDATE products 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `, updateValues);

      res.json({
        success: true,
        message: 'Product updated successfully'
      });

    } catch (error) {
      console.error('Error updating product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update product'
      });
    }
  }

  static async deleteProduct(req, res) {
    try {
      const { productId } = req.params;
      const { hard_delete = false } = req.body;

      // Check if product exists
      const [existingProduct] = await db.execute(
        'SELECT id, name FROM products WHERE id = ?',
        [productId]
      );

      if (existingProduct.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      // Check if product is in any pending orders
      const [pendingOrders] = await db.execute(`
        SELECT COUNT(*) as count 
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        WHERE oi.product_id = ? AND o.status NOT IN ('delivered', 'cancelled')
      `, [productId]);

      if (pendingOrders[0].count > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete product with pending orders. Deactivate instead.'
        });
      }

      if (hard_delete) {
        // Hard delete - remove from database
        await db.execute('DELETE FROM products WHERE id = ?', [productId]);
      } else {
        // Soft delete - mark as inactive
        await db.execute(
          'UPDATE products SET is_active = FALSE, updated_at = NOW() WHERE id = ?',
          [productId]
        );
      }

      res.json({
        success: true,
        message: hard_delete ? 'Product deleted permanently' : 'Product deactivated successfully'
      });

    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete product'
      });
    }
  }

  // User management
  static async getAllUsers(req, res) {
    try {
      const { role = 'all', status = 'active' } = req.query;
      
      let conditions = [];
      let params = [];

      if (role !== 'all') {
        conditions.push('role = ?');
        params.push(role);
      }

      if (status === 'active') {
        conditions.push('is_active = TRUE');
      } else if (status === 'inactive') {
        conditions.push('is_active = FALSE');
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      const [users] = await db.execute(`
        SELECT 
          u.id, u.name, u.email, u.phone, u.role, u.address, u.created_at, u.is_active,
          COUNT(o.id) as total_orders,
          COALESCE(SUM(o.total_amount), 0) as total_spent
        FROM users u
        LEFT JOIN orders o ON u.id = o.user_id
        ${whereClause}
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `, params);

      res.json({
        success: true,
        data: users
      });

    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users'
      });
    }
  }

  static async updateUserStatus(req, res) {
    try {
      const { userId } = req.params;
      const { is_active } = req.body;

      // Prevent admin from deactivating themselves
      if (userId == req.user.id && !is_active) {
        return res.status(400).json({
          success: false,
          message: 'Cannot deactivate your own account'
        });
      }

      await db.execute(
        'UPDATE users SET is_active = ?, updated_at = NOW() WHERE id = ?',
        [is_active, userId]
      );

      res.json({
        success: true,
        message: `User ${is_active ? 'activated' : 'deactivated'} successfully`
      });

    } catch (error) {
      console.error('Error updating user status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user status'
      });
    }
  }

  // Order management
  static async getAllOrders(req, res) {
    try {
      const { status = 'all', date_from, date_to } = req.query;
      
      let conditions = [];
      let params = [];

      if (status !== 'all') {
        conditions.push('o.status = ?');
        params.push(status);
      }

      if (date_from) {
        conditions.push('DATE(o.created_at) >= ?');
        params.push(date_from);
      }

      if (date_to) {
        conditions.push('DATE(o.created_at) <= ?');
        params.push(date_to);
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      const [orders] = await db.execute(`
        SELECT 
          o.*,
          u.name as user_name,
          u.email as user_email,
          COUNT(oi.id) as item_count
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        ${whereClause}
        GROUP BY o.id
        ORDER BY o.created_at DESC
      `, params);

      res.json({
        success: true,
        data: orders
      });

    } catch (error) {
      console.error('Error fetching orders:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch orders'
      });
    }
  }

  static async updateOrderStatus(req, res) {
    try {
      const { orderId } = req.params;
      const { status, admin_notes } = req.body;

      const validStatuses = ['confirmed', 'being_prepared', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid order status'
        });
      }

      await db.execute(`
        UPDATE orders 
        SET status = ?, updated_at = NOW(),
            actual_delivery_time = CASE WHEN ? = 'delivered' THEN NOW() ELSE actual_delivery_time END
        WHERE id = ?
      `, [status, status, orderId]);

      // If admin notes provided, could be stored in a separate admin_notes table
      // For now, we'll just log it
      if (admin_notes) {
        console.log(`Admin notes for order ${orderId}: ${admin_notes}`);
      }

      res.json({
        success: true,
        message: 'Order status updated successfully'
      });

    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update order status'
      });
    }
  }

  // Category management
  static async getCategories(req, res) {
    try {
      const [categories] = await db.execute(`
        SELECT 
          category,
          COUNT(*) as product_count,
          COUNT(CASE WHEN is_active = TRUE THEN 1 END) as active_products
        FROM products 
        GROUP BY category
        ORDER BY category
      `);

      res.json({
        success: true,
        data: categories
      });

    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch categories'
      });
    }
  }
}

module.exports = AdminController;