import mongoose from 'mongoose';

const songSchema = new mongoose.Schema(
  {
    videoId: { type: String, required: true, match: /^[\w-]{11}$/ },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    artists: { type: [String], default: [] },
    language: { type: String, required: true, index: true },
    genres: { type: [String], default: [] },
    energy: { type: Number, min: 1, max: 10, default: 6 },
    // The part of the song that gets played, in seconds.
    cueIn: { type: Number, min: 0, default: 30 },
    cueOut: { type: Number, min: 1, default: 105 },
    // Start points hosts dragged to. Their median becomes cueIn.
    cueSamples: { type: [Number], default: [], select: false },
    // null = shared library. Otherwise only this user sees the song.
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

songSchema.index({ videoId: 1, addedBy: 1 }, { unique: true });

export default mongoose.model('Song', songSchema);
