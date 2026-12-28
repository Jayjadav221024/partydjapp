// Adds or updates the starter library. Never touches user songs or learned cues.
import 'dotenv/config';
import mongoose from 'mongoose';
import Song from '../models/Song.js';
import songs from './songs.js';

await mongoose.connect(process.env.MONGO_URI);
await Song.init();
const { upsertedCount } = await Song.bulkWrite(
  songs.map(({ cueIn, cueOut, videoId, ...rest }) => ({
    updateOne: {
      filter: { videoId, addedBy: null },
      update: { $set: rest, $setOnInsert: { cueIn, cueOut } },
      upsert: true,
    },
  }))
);
console.log(`${songs.length} songs in the starter library (${upsertedCount} new).`);
await mongoose.disconnect();
