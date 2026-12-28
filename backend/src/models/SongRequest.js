import mongoose from 'mongoose';

const songRequestSchema = new mongoose.Schema(
  { text: { type: String, required: true, trim: true, maxlength: 200 } },
  { timestamps: true }
);

export default mongoose.model('SongRequest', songRequestSchema);
