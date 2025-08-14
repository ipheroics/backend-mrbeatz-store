import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ beat: { type: mongoose.Schema.Types.ObjectId, ref: 'Beat' }, price: Number }],
  total: Number,
  stripeSessionId: String,
  licensePdfUrl: String,
  email: String,
  status: { type: String, enum: ['paid', 'failed', 'pending'], default: 'pending' }
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
