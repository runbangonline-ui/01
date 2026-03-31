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

const memoryProducts = [
  { id: 1, sku: 'DEMO-001', name: 'Demo Part', price: 0.58, stock: 9999, package_spec: '100/ctn', location: 'CN' }
];

app.get('/health', async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'product-service', time: new Date().toISOString() });
  } catch (e) {
    res.json({ status: 'degraded', service: 'product-service', storage: 'memory-fallback', error: e.message });
  }
});

app.get('/products', async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    const [rows] = await pool.query(
      `SELECT id, sku, name, price, stock, package_spec, location, created_at FROM products ORDER BY id DESC`
    );
    res.json({ status: 'ok', products: rows });
  } catch (e) {
    res.json({ status: 'ok', products: memoryProducts, storage: 'memory-fallback' });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    if (!pool) throw new Error('mysql2 unavailable');
    const [rows] = await pool.query('SELECT * FROM products WHERE id=?', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    res.json({ status: 'ok', product: rows[0] });
  } catch (e) {
    const product = memoryProducts.find((p) => Number(p.id) === Number(req.params.id));
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    res.json({ status: 'ok', product, storage: 'memory-fallback' });
  }
});

// Simple protected endpoint to adjust inventory if needed by ops clients
app.post('/products/:id/stock', authMiddleware, async (req, res) => {
  const { stock } = req.body || {};
  try {
    const [result] = await pool.query('UPDATE products SET stock=? WHERE id=?', [stock, req.params.id]);
    res.json({ status: 'ok', updated: result.affectedRows });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

const port = process.env.PORT || 4102;
app.listen(port, () => {
  console.log('RBJT Global product-service listening on port ' + port);
});
