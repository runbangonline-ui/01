const express = require('express');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json([
    { id: 'ord-1001', status: 'pending', total: 99.99 },
    { id: 'ord-1002', status: 'shipped', total: 149.5 }
  ]);
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  res.json({ id, status: 'pending', total: 99.99 });
});

router.post('/', (req, res) => {
  const { items, total } = req.body;
  res.status(201).json({
    id: `ord-${Date.now()}`,
    items: items || [],
    status: 'pending',
    total: total || 0
  });
});

module.exports = router;
