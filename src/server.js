import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import serverless from 'serverless-http';
import './utils/asyncErrors.js';

import authRoutes from './routes/auth.js';
import beatRoutes from './routes/beats.js';
import orderRoutes from './routes/orders.js';
import checkoutRoutes from './routes/checkout.js';
import webhookRoutes from './routes/webhooks.js';

const app = express();

// Stripe webhooks need raw body
app.use('/api/webhooks/stripe', bodyParser.raw({ type: 'application/json' }));
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(helmet());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// DB connect on cold start
const mongoUri = process.env.MONGODB_URI;
let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  if (!mongoUri) throw new Error('MONGODB_URI missing');
  const conn = await mongoose.connect(mongoUri);
  isConnected = conn.connections[0].readyState === 1;
}
connectDB().catch((e) => console.error('Mongo connection error:', e));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/beats', beatRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/webhooks', webhookRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

if (process.env.VERCEL === '1') {
  export const handler = serverless(app);
  export default app;
} else {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log('API listening on ' + port));
}
