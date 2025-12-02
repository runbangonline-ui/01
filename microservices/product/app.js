const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { authMiddleware } = require('../../config/auth');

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
    res.json({ status: 'ok', service: 'product-service', time: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
});

app.get('/products', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, sku, name, price, stock, package_spec, location, created_at FROM products ORDER BY id DESC`
    );
    res.json({ status: 'ok', products: rows });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id=?', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }
    res.json({ status: 'ok', product: rows[0] });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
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

const port = process.env.PORT || 4100;
app.listen(port, () => {
  console.log('RBJT Global product-service listening on port ' + port);
});
