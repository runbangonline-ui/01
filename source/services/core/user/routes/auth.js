const express = require('express');
const router = express.Router();
const { signToken } = require('../../../config/auth');

const USERS = [
  { id: 1, email: 'customer@test.com', role: 'customer', password: '123456' },
  { id: 2, email: 'staff@test.com', role: 'staff', password: '123456' },
  { id: 3, email: 'admin@test.com', role: 'admin', password: '123456' },
  { id: 99, email: 'root@test.com', role: 'root', password: 'root123' }
];

router.post('/login', (req, res) => {
  const { email, pwd, password } = req.body || {};
  const rawPassword = pwd || password;
  const user = USERS.find((u) => u.email === email && u.password === rawPassword);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = signToken(user);

  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    token
  });
});

module.exports = router;
