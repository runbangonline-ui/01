const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { authMiddleware } = require('../../config/auth');
const requireRole = require('./middleware/requireRole');

const app = express();
app.use(express.json());
app.use(cors());

const pool = mysql.createPool({
  host: process.env.DB_HOST || process.env.MYSQL_HOST || 'db',
  user: process.env.DB_USER || process.env.MYSQL_USER || 'rbjt_app',
  password: process.env.DB_PASS || process.env.MYSQL_PASSWORD || 'zzb12580@2025',
  database: process.env.DB_NAME || process.env.MYSQL_DATABASE || 'rbjt_prod',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'order-service', time: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
});

// ---- Cart operations ----
app.post('/cart/add', authMiddleware, async (req, res) => {
  const { productId, quantity } = req.body || {};
  const qty = Number(quantity || 1);
  if (!productId || qty <= 0) {
    return res.status(400).json({ status: 'error', message: 'productId and positive quantity required' });
  }

  try {
    const [products] = await pool.query('SELECT id, price FROM products WHERE id=?', [productId]);
    if (!products.length) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [req.user.id, productId, qty]
    );
    const [cart] = await pool.query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.package_spec, p.location
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );
    res.json({ status: 'ok', items: cart });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.get('/cart', authMiddleware, async (req, res) => {
  try {
    const [cart] = await pool.query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.package_spec, p.location
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );
    res.json({ status: 'ok', items: cart });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.put('/cart/:id', authMiddleware, async (req, res) => {
  const { quantity } = req.body || {};
  const qty = Number(quantity || 0);
  if (qty <= 0) {
    return res.status(400).json({ status: 'error', message: 'quantity must be > 0' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE cart_items SET quantity=? WHERE id=? AND user_id=?',
      [qty, req.params.id, req.user.id]
    );
    res.json({ status: 'ok', updated: result.affectedRows });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.delete('/cart/:id', authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM cart_items WHERE id=? AND user_id=?', [
      req.params.id,
      req.user.id
    ]);
    res.json({ status: 'ok', deleted: result.affectedRows });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

function generateOrderNo() {
  return `RBJT-${Date.now()}`;
}

// ---- Order operations ----
app.post('/orders/submit', authMiddleware, async (req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [cartItems] = await conn.query(
      `SELECT ci.product_id, ci.quantity, p.price
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ? FOR UPDATE`,
      [req.user.id]
    );

    if (!cartItems.length) {
      await conn.rollback();
      return res.status(400).json({ status: 'error', message: 'Cart is empty' });
    }

    const total = cartItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const orderNo = generateOrderNo();

    const [orderResult] = await conn.query(
      `INSERT INTO orders (order_no, user_id, total_amount, status)
       VALUES (?, ?, ?, 'Pending')`,
      [orderNo, req.user.id, total]
    );
    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    await conn.query('DELETE FROM cart_items WHERE user_id=?', [req.user.id]);

    await conn.commit();
    res.json({ status: 'ok', order: { id: orderId, order_no: orderNo, total } });
  } catch (e) {
    if (conn) await conn.rollback();
    res.status(500).json({ status: 'error', message: e.message });
  } finally {
    if (conn) conn.release();
  }
});

app.get('/orders/:id', authMiddleware, async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT id, order_no, user_id, total_amount, status, created_at FROM orders WHERE id=? AND user_id=?',
      [req.params.id, req.user.id]
    );
    if (!orders.length) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }
    const [items] = await pool.query(
      `SELECT oi.product_id, oi.quantity, oi.price, p.name
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id=?`,
      [req.params.id]
    );
    res.json({ status: 'ok', order: orders[0], items });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.get('/orders', authMiddleware, async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT id, order_no, total_amount, status, created_at FROM orders WHERE user_id=? ORDER BY id DESC',
      [req.user.id]
    );
    res.json({ status: 'ok', orders });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.post('/orders/status', authMiddleware, async (req, res) => {
  const { orderId, status } = req.body || {};
  const allowed = ['Pending', 'Paid', 'Shipped', 'Completed'];
  if (!orderId || !allowed.includes(status)) {
    return res.status(400).json({ status: 'error', message: 'orderId & valid status required' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE orders SET status=? WHERE id=? AND user_id=?',
      [status, orderId, req.user.id]
    );
    res.json({ status: 'ok', updated: result.affectedRows });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

// Internal operations: rely on Gateway 注入的 X-User-Role 做 RBAC
app.get('/internal/orders', requireRole(['staff', 'admin', 'root']), (req, res) => {
  res.json({ items: [] });
});

const port = process.env.PORT || 4103;
app.listen(port, () => {
  console.log('RBJT Global order-service listening on port ' + port);
});
