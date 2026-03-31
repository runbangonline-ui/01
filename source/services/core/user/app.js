const express = require('express');
const cors = require('cors');
let mysql = null;
try {
  mysql = require('mysql2/promise');
} catch (_e) {
  mysql = null;
}
const { signToken, authMiddleware, hashPassword, verifyPassword } = require('../../config/auth');

const app = express();
app.use(express.json());
app.use(cors());
app.use('/auth', require('./routes/auth'));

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
  : {
      query: async () => {
        throw new Error('mysql2 unavailable');
      },
      getConnection: async () => {
        throw new Error('mysql2 unavailable');
      }
    };

const memoryUsersByEmail = new Map();
const memoryUsersById = new Map();
let memoryAutoId = 100000;

function addMemoryUser(email, password) {
  if (memoryUsersByEmail.has(email)) return null;
  const user = { id: memoryAutoId++, email, password_hash: hashPassword(password), created_at: new Date().toISOString() };
  memoryUsersByEmail.set(email, user);
  memoryUsersById.set(user.id, user);
  return user;
}

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'user-service', storage: 'mysql', time: new Date().toISOString() });
  } catch (_e) {
    res.json({ status: 'degraded', service: 'user-service', storage: 'memory-fallback', time: new Date().toISOString() });
  }
});

app.post('/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'email & password required' });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    const [exists] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) {
      return res.status(400).json({ status: 'error', message: 'Email already registered' });
    }

    const passwordHash = hashPassword(password);
    const [result] = await conn.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, passwordHash]);
    const user = { id: result.insertId, email };
    const token = signToken(user);
    res.json({ status: 'ok', token, user, storage: 'mysql' });
  } catch (_e) {
    const user = addMemoryUser(email, password);
    if (!user) {
      return res.status(400).json({ status: 'error', message: 'Email already registered' });
    }
    const token = signToken(user);
    res.json({ status: 'ok', token, user: { id: user.id, email: user.email }, storage: 'memory-fallback' });
  } finally {
    if (conn) conn.release();
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'email & password required' });
  }

  try {
    const [rows] = await pool.query('SELECT id, email, password_hash FROM users WHERE email = ? LIMIT 1', [email]);
    if (!rows.length) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }
    const user = rows[0];
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    const token = signToken(user);
    res.json({ status: 'ok', token, user: { id: user.id, email: user.email }, storage: 'mysql' });
  } catch (_e) {
    const user = memoryUsersByEmail.get(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }
    const token = signToken(user);
    res.json({ status: 'ok', token, user: { id: user.id, email: user.email }, storage: 'memory-fallback' });
  }
});

app.get('/me', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, email, created_at FROM users WHERE id=?', [req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.json({ status: 'ok', user: rows[0], storage: 'mysql' });
  } catch (_e) {
    const user = memoryUsersById.get(Number(req.user.id));
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }
    res.json({ status: 'ok', user: { id: user.id, email: user.email, created_at: user.created_at }, storage: 'memory-fallback' });
  }
});

const port = process.env.PORT || 4101;
app.listen(port, () => {
  console.log('RBJT Global user-service listening on port ' + port);
});
