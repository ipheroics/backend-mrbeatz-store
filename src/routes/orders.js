import express from 'express';
import Order from '../models/Order.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/my', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).populate('items.beat');
  res.json({ orders });
});

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const orders = await Order.find({}).sort({ createdAt: -1 }).populate('user').populate('items.beat');
  res.json({ orders });
});

export default router;
