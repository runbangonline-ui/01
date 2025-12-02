const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { signToken, authMiddleware, hashPassword, verifyPassword } = require('../../config/auth');

const app = express();
app.use(express.json());
app.use(cors());
app.use('/auth', require('./routes/auth'));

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
    res.json({ status: 'ok', service: 'user-service', time: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
});

app.post('/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'email & password required' });
  }

  const conn = await pool.getConnection();
  try {
    const [exists] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) {
      return res.status(400).json({ status: 'error', message: 'Email already registered' });
    }

    const passwordHash = hashPassword(password);
    const [result] = await conn.query(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email, passwordHash]
    );

    const user = { id: result.insertId, email };
    const token = signToken(user);
    res.json({ status: 'ok', token, user });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  } finally {
    conn.release();
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'email & password required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (!rows.length) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }
    const user = rows[0];
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    const token = signToken(user);
    res.json({ status: 'ok', token, user: { id: user.id, email: user.email } });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.get('/me', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, email, created_at FROM users WHERE id=?', [
      req.user.id
    ]);
    if (!rows.length) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.json({ status: 'ok', user: rows[0] });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

const port = process.env.PORT || 4100;
app.listen(port, () => {
  console.log('RBJT Global user-service listening on port ' + port);
});
