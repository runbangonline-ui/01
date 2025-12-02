const express = require('express');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json([
    { id: 'p-1', name: 'Sample Product', price: 49.99 },
    { id: 'p-2', name: 'Another Product', price: 29.99 }
  ]);
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  res.json({ id, name: `product-${id}`, price: 19.99 });
});

router.post('/', (req, res) => {
  const { name, price } = req.body;
  res.status(201).json({
    id: `p-${Date.now()}`,
    name: name || 'new-product',
    price: price || 0
  });
});

module.exports = router;
