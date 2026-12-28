import mongoose from 'mongoose';

const savedSetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  },
  { timestamps: true }
);

export default mongoose.model('SavedSet', savedSetSchema);
