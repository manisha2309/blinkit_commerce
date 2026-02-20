// backend/controllers/deliveryController.js
const db = require('../config/database');

class DeliveryController {
  // Get all available delivery partners
  static async getAvailablePartners(req, res) {
    try {
      const [partners] = await db.execute(`
        SELECT dp.* 
        FROM delivery_partners dp
        WHERE dp.is_active = TRUE
        AND dp.id NOT IN (
          SELECT pa.delivery_partner_id 
          FROM partner_availability pa 
          WHERE pa.busy_until > NOW()
        )
        ORDER BY dp.rating DESC
      `);
      
      res.json({ success: true, data: partners });
    } catch (error) {
      console.error('Error fetching available partners:', error);
      res.status(500).json({ error: 'Failed to fetch available partners' });
    }
  }

  // Assign delivery partner to order
  static async assignPartner(req, res) {
    try {
      const { orderId } = req.params;
      
      // Call stored procedure to assign partner
      const [result] = await db.execute(
        'CALL AssignDeliveryPartner(?, @partner_id, @estimated_delivery)'
      , [orderId]);
      
      // Get the output parameters
      const [output] = await db.execute(
        'SELECT @partner_id as partner_id, @estimated_delivery as estimated_delivery'
      );
      
      const { partner_id, estimated_delivery } = output[0];
      
      if (partner_id) {
        // Get partner details
        const [partnerDetails] = await db.execute(
          'SELECT * FROM delivery_partners WHERE id = ?',
          [partner_id]
        );
        
        res.json({
          success: true,
          data: {
            partnerId: partner_id,
            partnerDetails: partnerDetails[0],
            estimatedDelivery: estimated_delivery
          }
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'No delivery partners available at the moment'
        });
      }
    } catch (error) {
      console.error('Error assigning delivery partner:', error);
      res.status(500).json({ error: 'Failed to assign delivery partner' });
    }
  }

  // Update delivery status
  static async updateDeliveryStatus(req, res) {
    try {
      const { orderId } = req.params;
      const { status, location, notes } = req.body;
      
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();
        
        // Update order delivery status
        await connection.execute(
          'UPDATE orders SET delivery_status = ? WHERE id = ?',
          [status, orderId]
        );
        
        // Update delivery assignment
        if (status === 'picked_up') {
          await connection.execute(
            'UPDATE delivery_assignments SET status = ?, pickup_time = NOW() WHERE order_id = ?',
            [status, orderId]
          );
        } else if (status === 'delivered') {
          await connection.execute(
            `UPDATE delivery_assignments 
             SET status = ?, delivery_time = NOW(), actual_delivery = NOW() 
             WHERE order_id = ?`,
            [status, orderId]
          );
          
          // Free up delivery partner
          await connection.execute(
            'DELETE FROM partner_availability WHERE order_id = ?',
            [orderId]
          );
        } else {
          await connection.execute(
            'UPDATE delivery_assignments SET status = ? WHERE order_id = ?',
            [status, orderId]
          );
        }
        
        // Add tracking event
        await connection.execute(
          'INSERT INTO order_tracking_events (order_id, event_type, notes, location) VALUES (?, ?, ?, ?)',
          [orderId, status, notes || '', location || '']
        );
        
        await connection.commit();
        
        res.json({ success: true, message: 'Delivery status updated' });
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Error updating delivery status:', error);
      res.status(500).json({ error: 'Failed to update delivery status' });
    }
  }

  // Get order tracking details
  static async getOrderTracking(req, res) {
    try {
      const { orderId } = req.params;
      
      const [orderDetails] = await db.execute(`
        SELECT 
          o.id,
          o.total_amount,
          o.delivery_status,
          o.estimated_delivery_time,
          o.actual_delivery_time,
          o.customer_name,
          o.customer_phone,
          o.delivery_address,
          dp.name as partner_name,
          dp.phone as partner_phone,
          dp.rating as partner_rating,
          da.assigned_at,
          da.pickup_time,
          da.delivery_time
        FROM orders o
        LEFT JOIN delivery_partners dp ON o.delivery_partner_id = dp.id
        LEFT JOIN delivery_assignments da ON o.id = da.order_id
        WHERE o.id = ?
      `, [orderId]);
      
      if (orderDetails.length === 0) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      // Get tracking events
      const [events] = await db.execute(`
        SELECT event_type, event_time, notes, location
        FROM order_tracking_events
        WHERE order_id = ?
        ORDER BY event_time ASC
      `, [orderId]);
      
      // Get order items
      const [items] = await db.execute(`
        SELECT oi.quantity, oi.price, p.name, p.image
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [orderId]);
      
      res.json({
        success: true,
        data: {
          order: orderDetails[0],
          events: events,
          items: items
        }
      });
    } catch (error) {
      console.error('Error fetching order tracking:', error);
      res.status(500).json({ error: 'Failed to fetch order tracking' });
    }
  }

  // Get delivery partner current orders
  static async getPartnerOrders(req, res) {
    try {
      const { partnerId } = req.params;
      
      const [orders] = await db.execute(`
        SELECT 
          o.id,
          o.total_amount,
          o.delivery_status,
          o.estimated_delivery_time,
          o.customer_name,
          o.customer_phone,
          o.delivery_address,
          da.assigned_at,
          da.status as delivery_status
        FROM orders o
        JOIN delivery_assignments da ON o.id = da.order_id
        WHERE da.delivery_partner_id = ?
        AND da.status IN ('assigned', 'picked_up', 'in_transit')
        ORDER BY da.assigned_at DESC
      `, [partnerId]);
      
      res.json({ success: true, data: orders });
    } catch (error) {
      console.error('Error fetching partner orders:', error);
      res.status(500).json({ error: 'Failed to fetch partner orders' });
    }
  }

  // Complete delivery
  static async completeDelivery(req, res) {
    try {
      const { orderId } = req.params;
      const { deliveryNotes } = req.body;
      
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();
        
        // Update order as delivered
        await connection.execute(
          'UPDATE orders SET delivery_status = ?, actual_delivery_time = NOW() WHERE id = ?',
          ['delivered', orderId]
        );
        
        // Update delivery assignment
        await connection.execute(
          `UPDATE delivery_assignments 
           SET status = 'delivered', delivery_time = NOW(), actual_delivery = NOW(), delivery_notes = ?
           WHERE order_id = ?`,
          [deliveryNotes || '', orderId]
        );
        
        // Free up delivery partner
        await connection.execute(
          'DELETE FROM partner_availability WHERE order_id = ?',
          [orderId]
        );
        
        // Add final tracking event
        await connection.execute(
          'INSERT INTO order_tracking_events (order_id, event_type, notes) VALUES (?, ?, ?)',
          [orderId, 'delivered', deliveryNotes || 'Order delivered successfully']
        );
        
        await connection.commit();
        
        res.json({ success: true, message: 'Delivery completed successfully' });
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Error completing delivery:', error);
      res.status(500).json({ error: 'Failed to complete delivery' });
    }
  }

  // Get delivery statistics
  static async getDeliveryStats(req, res) {
    try {
      const [stats] = await db.execute(`
        SELECT 
          COUNT(*) as total_deliveries,
          COUNT(CASE WHEN delivery_status = 'delivered' THEN 1 END) as completed_deliveries,
          COUNT(CASE WHEN delivery_status IN ('assigned', 'picked_up', 'in_transit') THEN 1 END) as active_deliveries,
          AVG(CASE WHEN actual_delivery_time IS NOT NULL THEN 
            TIMESTAMPDIFF(MINUTE, created_at, actual_delivery_time) END) as avg_delivery_time
        FROM orders 
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
      `);
      
      const [partnerStats] = await db.execute(`
        SELECT 
          dp.name,
          dp.rating,
          COUNT(da.id) as total_assignments,
          COUNT(CASE WHEN da.status = 'delivered' THEN 1 END) as completed_deliveries,
          AVG(CASE WHEN da.actual_delivery IS NOT NULL THEN 
            TIMESTAMPDIFF(MINUTE, da.assigned_at, da.actual_delivery) END) as avg_delivery_time
        FROM delivery_partners dp
        LEFT JOIN delivery_assignments da ON dp.id = da.delivery_partner_id
        WHERE da.assigned_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR) OR da.assigned_at IS NULL
        GROUP BY dp.id, dp.name, dp.rating
        ORDER BY dp.rating DESC
      `);
      
      res.json({
        success: true,
        data: {
          overall: stats[0],
          partners: partnerStats
        }
      });
    } catch (error) {
      console.error('Error fetching delivery stats:', error);
      res.status(500).json({ error: 'Failed to fetch delivery statistics' });
    }
  }
}

module.exports = DeliveryController;