import express from 'express';
import Beat from '../models/Beat.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const { search, tag, status = 'active' } = req.query;
  const q = {};
  if (status) q.status = status;
  if (tag) q.tags = { $in: [tag] };
  if (search) q.title = { $regex: search, $options: 'i' };
  const beats = await Beat.find(q).sort({ createdAt: -1 });
  res.json({ beats });
});

router.get('/:id', async (req, res) => {
  const beat = await Beat.findById(req.params.id);
  if (!beat) return res.status(404).json({ error: 'Not found' });
  res.json({ beat });
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const beat = await Beat.create(req.body);
  res.status(201).json({ beat });
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const beat = await Beat.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!beat) return res.status(404).json({ error: 'Not found' });
  res.json({ beat });
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const beat = await Beat.findByIdAndDelete(req.params.id);
  if (!beat) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
});

export default router;
