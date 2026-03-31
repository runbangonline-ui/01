const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { authMiddleware } = require('../config/auth');


const httpJson = {
  get: async (url, options = {}) => {
    const res = await fetch(url, { method: 'GET', headers: options.headers || {} });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.message || 'Request failed');
      err.response = { status: res.status, data };
      throw err;
    }
    return { data };
  },
  post: async (url, body, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body || {}) });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.message || 'Request failed');
      err.response = { status: res.status, data };
      throw err;
    }
    return { data };
  },
  put: async (url, body, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(body || {}) });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.message || 'Request failed');
      err.response = { status: res.status, data };
      throw err;
    }
    return { data };
  },
  delete: async (url, options = {}) => {
    const res = await fetch(url, { method: 'DELETE', headers: options.headers || {} });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.message || 'Request failed');
      err.response = { status: res.status, data };
      throw err;
    }
    return { data };
  }
};

const app = express();
app.use(express.json());
app.use("/admin/devops/logs", require("./routes/devops_logs"));
app.use(cors());
app.use(morgan('combined'));
app.use("/ops", require("./routes/ops"));
app.use("/admin/devops", require("./routes/devops"));

// ============================
// Microservice URLs
// ============================
const SERVICES = {
  user: process.env.USER_URL || 'http://127.0.0.1:4101',
  product: process.env.PRODUCT_URL || 'http://127.0.0.1:4102',
  order: process.env.ORDER_URL || 'http://127.0.0.1:4103',
  payment: process.env.PAYMENT_URL || 'http://127.0.0.1:4104',
  quotation: process.env.QUOTATION_URL || 'http://127.0.0.1:4105'
};

// ============================
// Helpers
// ============================
const authHeader = (req) => ({
  Authorization: req.headers['authorization'] || ''
});

const forwardError = (res, e) => {
  if (e.response) {
    return res
      .status(e.response.status || 500)
      .json(e.response.data || { status: 'error' });
  }
  res.status(500).json({ status: 'error', message: e.message });
};

// ============================
// Auth
// ============================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { data } = await httpJson.post(`${SERVICES.user}/register`, req.body);
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { data } = await httpJson.post(`${SERVICES.user}/login`, req.body);
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.get('/api/me', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.get(`${SERVICES.user}/me`, {
      headers: authHeader(req),
    });
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

// ============================
// Products
// ============================
app.get('/api/products', async (req, res) => {
  try {
    const { data } = await httpJson.get(`${SERVICES.product}/products`);
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const { data } = await httpJson.get(`${SERVICES.product}/products/${req.params.id}`);
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

// ============================
// Cart
// ============================
app.post('/api/cart/add', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.post(`${SERVICES.order}/cart/add`, req.body, {
      headers: authHeader(req)
    });
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.get('/api/cart', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.get(`${SERVICES.order}/cart`, {
      headers: authHeader(req)
    });
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.put('/api/cart/:id', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.put(
      `${SERVICES.order}/cart/${req.params.id}`,
      req.body,
      { headers: authHeader(req) }
    );
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.delete('/api/cart/:id', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.delete(
      `${SERVICES.order}/cart/${req.params.id}`,
      { headers: authHeader(req) }
    );
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

// ============================
// Orders
// ============================
app.post('/api/order/submit', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.post(`${SERVICES.order}/orders/submit`, req.body, {
      headers: authHeader(req)
    });
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.get('/api/order/:id', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.get(
      `${SERVICES.order}/orders/${req.params.id}`,
      { headers: authHeader(req) }
    );
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.get(`${SERVICES.order}/orders`, {
      headers: authHeader(req)
    });
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

// ============================
// Payment
// ============================
app.post('/api/payment/pay', authMiddleware, async (req, res) => {
  try {
    const { data } = await httpJson.post(`${SERVICES.payment}/pay`, req.body, {
      headers: authHeader(req)
    });
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

// ============================
// Quote
// ============================
app.post('/api/quotes/calculate', async (req, res) => {
  try {
    const { data } = await httpJson.post(`${SERVICES.quotation}/quotes/calculate`, req.body);
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

app.get('/api/quotes/:requestNo', async (req, res) => {
  try {
    const { data } = await httpJson.get(`${SERVICES.quotation}/quotes/${req.params.requestNo}`);
    res.json(data);
  } catch (e) {
    forwardError(res, e);
  }
});

// ============================
// Health Check
// ============================
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    bff: 'running',
    version: '4.0',
    time: new Date().toISOString()
  });
});

// ============================
// Start Server
// ============================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`RBJT Global BFF running on port ${PORT}`);
});
