const { signToken, verifyToken, hashPassword, verifyPassword, JWT_SECRET } = require('../bff/auth/jwt');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ status: 'error', message: 'Missing token' });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch (_e) {
    return res.status(401).json({ status: 'error', message: 'Invalid token' });
  }
}

module.exports = {
  signToken,
  verifyToken,
  hashPassword,
  verifyPassword,
  authMiddleware,
  JWT_SECRET,
};
