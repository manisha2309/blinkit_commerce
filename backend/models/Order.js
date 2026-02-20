// const db = require('../config/database');

// class Order {
//   static async create(sessionId, totalAmount, cartItems) {
//     const connection = await db.getConnection();
//     try {
//       await connection.beginTransaction();

//       // Create order
//       const [orderResult] = await connection.execute(
//         'INSERT INTO orders (session_id, total_amount, status) VALUES (?, ?, ?)',
//         [sessionId, totalAmount, 'pending']
//       );

//       const orderId = orderResult.insertId;

//       // Add order items
//       for (const item of cartItems) {
//         await connection.execute(
//           'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
//           [orderId, item.product_id, item.quantity, item.price]
//         );
//       }

//       await connection.commit();
//       return { orderId, success: true };
//     } catch (error) {
//       await connection.rollback();
//       throw error;
//     } finally {
//       connection.release();
//     }
//   }

//   static async updateDeliveryPerson(orderId, deliveryPerson) {
//     try {
//       await db.execute(
//         'UPDATE orders SET delivery_person = ? WHERE id = ?',
//         [deliveryPerson, orderId]
//       );
//       return { success: true };
//     } catch (error) {
//       throw error;
//     }
//   }

//   static async getById(orderId) {
//     try {
//       const [rows] = await db.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
//       return rows[0];
//     } catch (error) {
//       throw error;
//     }
//   }
// }

// module.exports = Order;




// backend/models/Order.js
const db = require('../config/database');

class Order {
  static async create(sessionId, totalAmount, cartItems, customerInfo = null) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // Create order with customer info
      const [orderResult] = await connection.execute(
        `INSERT INTO orders (
          session_id, 
          total_amount, 
          status, 
          customer_name, 
          customer_phone, 
          delivery_address,
          estimated_delivery_time,
          delivery_status
        ) VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), ?)`,
        [
          sessionId, 
          totalAmount, 
          'confirmed',
          customerInfo?.name || null,
          customerInfo?.phone || null, 
          customerInfo?.address || null,
          'pending'
        ]
      );

      const orderId = orderResult.insertId;

      // Add order items
      for (const item of cartItems) {
        await connection.execute(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
          [orderId, item.product_id || item.id, item.quantity, item.price]
        );
      }

      // Add initial tracking event
      await connection.execute(
        'INSERT INTO order_tracking_events (order_id, event_type, notes) VALUES (?, ?, ?)',
        [orderId, 'order_placed', 'Order has been successfully placed']
      );

      await connection.commit();
      
      // Auto-assign delivery partner after 30 seconds
      setTimeout(async () => {
        try {
          await this.autoAssignDeliveryPartner(orderId);
        } catch (error) {
          console.error('Error auto-assigning delivery partner:', error);
        }
      }, 30000);

      return { 
        orderId, 
        success: true,
        estimatedDelivery: new Date(Date.now() + 10 * 60 * 1000).toISOString()
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async autoAssignDeliveryPartner(orderId) {
    try {
      // Call stored procedure to assign partner
      const [result] = await db.execute(
        'CALL AssignDeliveryPartner(?, @partner_id, @estimated_delivery)',
        [orderId]
      );
      
      // Get the output parameters
      const [output] = await db.execute(
        'SELECT @partner_id as partner_id, @estimated_delivery as estimated_delivery'
      );
      
      const { partner_id } = output[0];
      
      if (partner_id) {
        // Add tracking event for partner assignment
        await db.execute(
          'INSERT INTO order_tracking_events (order_id, event_type, notes) VALUES (?, ?, ?)',
          [orderId, 'order_confirmed', 'Delivery partner has been assigned']
        );
        
        console.log(`Delivery partner ${partner_id} assigned to order ${orderId}`);
        return { success: true, partnerId: partner_id };
      } else {
        console.log(`No available delivery partner for order ${orderId}`);
        return { success: false, message: 'No available delivery partners' };
      }
    } catch (error) {
      console.error('Error in auto-assign delivery partner:', error);
      throw error;
    }
  }

  static async updateDeliveryPerson(orderId, deliveryPersonName) {
    try {
      // Find delivery partner by name
      const [partner] = await db.execute(
        'SELECT id FROM delivery_partners WHERE name = ?',
        [deliveryPersonName]
      );
      
      if (partner.length > 0) {
        await db.execute(
          'UPDATE orders SET delivery_partner_id = ? WHERE id = ?',
          [partner[0].id, orderId]
        );
        
        // Add tracking event
        await db.execute(
          'INSERT INTO order_tracking_events (order_id, event_type, notes) VALUES (?, ?, ?)',
          [orderId, 'order_confirmed', `Delivery partner ${deliveryPersonName} assigned manually`]
        );
      }
      
      return { success: true };
    } catch (error) {
      throw error;
    }
  }

  static async getById(orderId) {
    try {
      const [rows] = await db.execute(`
        SELECT 
          o.*,
          dp.name as delivery_partner_name,
          dp.phone as delivery_partner_phone,
          dp.rating as delivery_partner_rating
        FROM orders o
        LEFT JOIN delivery_partners dp ON o.delivery_partner_id = dp.id
        WHERE o.id = ?
      `, [orderId]);
      
      if (rows.length === 0) return null;
      
      // Get order items
      const [items] = await db.execute(`
        SELECT oi.*, p.name, p.image
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [orderId]);
      
      // Get tracking events
      const [events] = await db.execute(`
        SELECT * FROM order_tracking_events
        WHERE order_id = ?
        ORDER BY event_time ASC
      `, [orderId]);
      
      return {
        ...rows[0],
        items,
        events
      };
    } catch (error) {
      throw error;
    }
  }

  static async getActiveOrders(sessionId = null) {
    try {
      let query = `
        SELECT 
          o.*,
          dp.name as delivery_partner_name,
          dp.phone as delivery_partner_phone,
          dp.rating as delivery_partner_rating
        FROM orders o
        LEFT JOIN delivery_partners dp ON o.delivery_partner_id = dp.id
        WHERE o.delivery_status IN ('pending', 'assigned', 'picked_up', 'in_transit')
      `;
      
      let params = [];
      if (sessionId) {
        query += ' AND o.session_id = ?';
        params.push(sessionId);
      }
      
      query += ' ORDER BY o.created_at DESC';
      
      const [orders] = await db.execute(query, params);
      
      // Get items for each order
      for (const order of orders) {
        const [items] = await db.execute(`
          SELECT oi.*, p.name, p.image
          FROM order_items oi
          JOIN products p ON oi.product_id = p.id
          WHERE oi.order_id = ?
        `, [order.id]);
        order.items = items;
      }
      
      return orders;
    } catch (error) {
      throw error;
    }
  }

  static async updateStatus(orderId, status, notes = null) {
    try {
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();
        
        // Update order status
        await connection.execute(
          'UPDATE orders SET delivery_status = ? WHERE id = ?',
          [status, orderId]
        );
        
        // Add tracking event
        await connection.execute(
          'INSERT INTO order_tracking_events (order_id, event_type, notes) VALUES (?, ?, ?)',
          [orderId, status, notes || `Order status updated to ${status}`]
        );
        
        // If delivered, free up delivery partner
        if (status === 'delivered') {
          await connection.execute(
            'UPDATE orders SET actual_delivery_time = NOW() WHERE id = ?',
            [orderId]
          );
          
          await connection.execute(
            'DELETE FROM partner_availability WHERE order_id = ?',
            [orderId]
          );
        }
        
        await connection.commit();
        return { success: true };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      throw error;
    }
  }

  static async getDeliveryStats() {
    try {
      const [stats] = await db.execute(`
        SELECT 
          COUNT(*) as total_orders,
          COUNT(CASE WHEN delivery_status = 'delivered' THEN 1 END) as delivered_orders,
          COUNT(CASE WHEN delivery_status IN ('assigned', 'picked_up', 'in_transit') THEN 1 END) as active_orders,
          AVG(CASE WHEN actual_delivery_time IS NOT NULL THEN 
            TIMESTAMPDIFF(MINUTE, created_at, actual_delivery_time) END) as avg_delivery_time_minutes
        FROM orders 
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
      `);
      
      return stats[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Order;