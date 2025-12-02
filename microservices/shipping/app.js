const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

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

// 健康检查
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'shipping-service', time: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
});

/**
 * 创建发货记录
 * body: { orderId, carrier, trackingNo }
 */
app.post('/create', async (req, res) => {
  const { orderId, carrier, trackingNo } = req.body || {};
  if (!orderId || !carrier) {
    return res.status(400).json({ status: 'error', message: 'orderId & carrier required' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO shipping (order_id, carrier, tracking_no, status)
       VALUES (?, ?, ?, 'preparing')`,
      [orderId, carrier, trackingNo || null]
    );
    res.json({
      status: 'ok',
      shipmentId: result.insertId,
      message: 'Shipment created, waiting for pickup.'
    });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

// 按订单号查询物流
app.get('/track/:orderId', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, order_id, carrier, tracking_no, status, created_at
       FROM shipping
       WHERE order_id=? ORDER BY id DESC LIMIT 1`,
      [req.params.orderId]
    );
    if (!rows.length) {
      return res.status(404).json({ status: 'error', message: 'Shipment not found' });
    }
    res.json({ status: 'ok', shipment: rows[0] });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

const port = process.env.PORT || 4100;
app.listen(port, () => {
  console.log('RBJT Global shipping-service listening on port ' + port);
});
