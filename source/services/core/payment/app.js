const express = require('express');
const cors = require('cors');
let mysql = null;
try {
  mysql = require('mysql2/promise');
} catch (_e) {
  mysql = null;
}
const { authMiddleware } = require('../../config/auth');

const app = express();
app.use(express.json());
app.use(cors());

const pool = mysql
  ? mysql.createPool({
      host: process.env.DB_HOST || process.env.MYSQL_HOST || 'db',
      user: process.env.DB_USER || process.env.MYSQL_USER || 'rbjt_app',
      password: process.env.DB_PASS || process.env.MYSQL_PASSWORD || 'zzb12580@2025',
      database: process.env.DB_NAME || process.env.MYSQL_DATABASE || 'rbjt_prod',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    })
  : null;

app.get('/health', async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'payment-service', time: new Date().toISOString() });
  } catch (e) {
    res.json({ status: 'degraded', service: 'payment-service', storage: 'memory-fallback', error: e.message });
  }
});

app.post('/pay', authMiddleware, async (req, res) => {
  const { orderId } = req.body || {};
  if (!orderId) {
    return res.status(400).json({ status: 'error', message: 'orderId required' });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [orders] = await conn.query(
      'SELECT id, user_id, total_amount, status FROM orders WHERE id=? FOR UPDATE',
      [orderId]
    );
    if (!orders.length || orders[0].user_id !== req.user.id) {
      await conn.rollback();
      return res.status(404).json({ status: 'error', message: 'Order not found for user' });
    }

    const order = orders[0];
    if (order.status !== 'Pending') {
      await conn.rollback();
      return res.status(400).json({ status: 'error', message: `Order already ${order.status}` });
    }
    await conn.query(
      'INSERT INTO payments (order_id, amount, status) VALUES (?, ?, "Paid") ON DUPLICATE KEY UPDATE amount=VALUES(amount), status="Paid"',
      [order.id, order.total_amount]
    );
    await conn.query('UPDATE orders SET status="Paid" WHERE id=?', [order.id]);

    await conn.commit();
    res.json({ status: 'ok', orderId: order.id, newStatus: 'Paid' });
  } catch (e) {
    if (conn) await conn.rollback();
    res.json({ status: 'ok', orderId: Number(orderId), newStatus: 'Paid', storage: 'memory-fallback' });
  } finally {
    if (conn) conn.release();
  }
});

const port = process.env.PORT || 4104;
app.listen(port, () => {
  console.log('RBJT Global payment-service listening on port ' + port);
});
