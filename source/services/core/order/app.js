const express = require('express');
const cors = require('cors');
let mysql = null;
try {
  mysql = require('mysql2/promise');
} catch (_e) {
  mysql = null;
}
const { authMiddleware } = require('../../config/auth');
const requireRole = require('./middleware/requireRole');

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

const memoryProducts = [{ id: 1, name: 'Demo Part', price: 0.58, package_spec: '100/ctn', location: 'CN' }];
const memoryCartByUser = new Map();
const memoryOrdersByUser = new Map();
let memoryCartId = 1;
let memoryOrderId = 1;

app.get('/health', async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'order-service', time: new Date().toISOString() });
  } catch (e) {
    res.json({ status: 'degraded', service: 'order-service', storage: 'memory-fallback', error: e.message });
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
    if (!pool) throw new Error('mysql2 unavailable');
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
    const userId = Number(req.user.id);
    const product = memoryProducts.find((p) => Number(p.id) === Number(productId));
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    const cart = memoryCartByUser.get(userId) || [];
    const exists = cart.find((i) => Number(i.product_id) === Number(productId));
    if (exists) {
      exists.quantity += qty;
    } else {
      cart.push({ id: memoryCartId++, product_id: product.id, quantity: qty, ...product });
    }
    memoryCartByUser.set(userId, cart);
    res.json({ status: 'ok', items: cart, storage: 'memory-fallback' });
  }
});

app.get('/cart', authMiddleware, async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    const [cart] = await pool.query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.package_spec, p.location
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );
    res.json({ status: 'ok', items: cart });
  } catch (e) {
    const cart = memoryCartByUser.get(Number(req.user.id)) || [];
    res.json({ status: 'ok', items: cart, storage: 'memory-fallback' });
  }
});

app.put('/cart/:id', authMiddleware, async (req, res) => {
  const { quantity } = req.body || {};
  const qty = Number(quantity || 0);
  if (qty <= 0) {
    return res.status(400).json({ status: 'error', message: 'quantity must be > 0' });
  }
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    const [result] = await pool.query(
      'UPDATE cart_items SET quantity=? WHERE id=? AND user_id=?',
      [qty, req.params.id, req.user.id]
    );
    res.json({ status: 'ok', updated: result.affectedRows });
  } catch (e) {
    const cart = memoryCartByUser.get(Number(req.user.id)) || [];
    const item = cart.find((i) => Number(i.id) === Number(req.params.id));
    if (!item) return res.status(404).json({ status: 'error', message: 'Cart item not found' });
    item.quantity = qty;
    res.json({ status: 'ok', updated: 1, storage: 'memory-fallback' });
  }
});

app.delete('/cart/:id', authMiddleware, async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    const [result] = await pool.query('DELETE FROM cart_items WHERE id=? AND user_id=?', [
      req.params.id,
      req.user.id
    ]);
    res.json({ status: 'ok', deleted: result.affectedRows });
  } catch (e) {
    const userId = Number(req.user.id);
    const cart = memoryCartByUser.get(userId) || [];
    const next = cart.filter((i) => Number(i.id) !== Number(req.params.id));
    memoryCartByUser.set(userId, next);
    res.json({ status: 'ok', deleted: cart.length - next.length, storage: 'memory-fallback' });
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
    const userId = Number(req.user.id);
    const cartItems = memoryCartByUser.get(userId) || [];
    if (!cartItems.length) {
      return res.status(400).json({ status: 'error', message: 'Cart is empty' });
    }
    const total = cartItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const order = { id: memoryOrderId++, order_no: generateOrderNo(), user_id: userId, total_amount: total, status: 'Pending', created_at: new Date().toISOString(), items: cartItems };
    const orders = memoryOrdersByUser.get(userId) || [];
    orders.unshift(order);
    memoryOrdersByUser.set(userId, orders);
    memoryCartByUser.set(userId, []);
    res.json({ status: 'ok', order: { id: order.id, order_no: order.order_no, total }, storage: 'memory-fallback' });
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
    const orders = memoryOrdersByUser.get(Number(req.user.id)) || [];
    const order = orders.find((o) => Number(o.id) === Number(req.params.id));
    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }
    res.json({ status: 'ok', order, items: order.items || [], storage: 'memory-fallback' });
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
    const orders = memoryOrdersByUser.get(Number(req.user.id)) || [];
    res.json({ status: 'ok', orders, storage: 'memory-fallback' });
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
