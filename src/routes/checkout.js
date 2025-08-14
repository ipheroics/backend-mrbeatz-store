import express from 'express';
import Stripe from 'stripe';
import Beat from '../models/Beat.js';
import { requireAuth } from '../middleware/auth.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

router.post('/session', requireAuth, async (req, res) => {
  const { beatIds = [] } = req.body;
  if (!Array.isArray(beatIds) || beatIds.length === 0) return res.status(400).json({ error: 'No items' });

  const beats = await Beat.find({ _id: { $in: beatIds } });
  const line_items = beats.map((b) => ({
    price_data: {
      currency: 'usd',
      unit_amount: Math.round((b.price || 19.99) * 100),
      product_data: { name: b.title }
    },
    quantity: 1
  }));

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items,
    success_url: `${process.env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/checkout/cancel`,
    customer_email: req.user.email,
    metadata: {
      userId: String(req.user._id),
      beatIds: beats.map((b) => String(b._id)).join(',')
    }
  });

  res.json({ id: session.id, url: session.url });
});

export default router;
