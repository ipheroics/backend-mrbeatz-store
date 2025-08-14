import express from 'express';
import Stripe from 'stripe';
import User from '../models/User.js';
import Beat from '../models/Beat.js';
import Order from '../models/Order.js';
import { createAndUploadLicensePDF } from '../utils/pdf.js';
import { sendOrderEmail } from '../utils/email.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post('/stripe', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature failed', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    try {
      const userId = session.metadata.userId;
      const beatIds = (session.metadata.beatIds || '').split(',').filter(Boolean);
      const user = await User.findById(userId);
      const beats = await Beat.find({ _id: { $in: beatIds } });
      const items = beats.map((b) => ({ beat: b._id, price: b.price || 19.99 }));
      const total = items.reduce((sum, it) => sum + it.price, 0);

      const order = await Order.create({
        user: user._id,
        items,
        total,
        email: session.customer_details?.email || user.email,
        stripeSessionId: session.id,
        status: 'paid'
      });

      const populated = { items: items.map((it, i) => ({ ...it, beat: beats[i] })) };
      const pdfUrl = await createAndUploadLicensePDF({
        orderId: order._id,
        buyerName: user.name,
        buyerEmail: user.email,
        items: populated.items
      });

      order.licensePdfUrl = pdfUrl;
      await order.save();

      const list = beats.map((b) => `<li>${b.title} - $${(b.price || 19.99).toFixed(2)}</li>`).join('');
      await sendOrderEmail({
        to: user.email,
        subject: 'Your Beat Order & License',
        html: `<p>Thanks for your purchase!</p>
               <p>Order #${order._id}</p>
               <ul>${list}</ul>
               <p>Download your license: <a href="${order.licensePdfUrl}" target="_blank">License PDF</a></p>`
      });
    } catch (e) {
      console.error('Order fulfillment error:', e);
    }
  }

  res.json({ received: true });
});

export default router;
