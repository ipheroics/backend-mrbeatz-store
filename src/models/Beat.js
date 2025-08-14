import mongoose from 'mongoose';

const beatSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  bpm: Number,
  key: String,
  tags: [String],
  coverUrl: String,
  audioMp3Url: String,
  audioWavUrl: String,
  price: { type: Number, default: 19.99 },
  status: { type: String, enum: ['active', 'draft'], default: 'active' }
}, { timestamps: true });

export default mongoose.models.Beat || mongoose.model('Beat', beatSchema);
