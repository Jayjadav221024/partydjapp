// Checks that every starter song still exists and can be embedded.
import songs from './songs.js';
import { lookupVideo } from '../services/youtube.js';

const queue = [...songs];
const broken = [];
async function worker() {
  for (let song = queue.shift(); song; song = queue.shift()) {
    const video = await lookupVideo(song.videoId).catch(() => null);
    if (!video) broken.push(song);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
for (const s of broken) console.log('BROKEN', s.videoId, s.title);
console.log(`${songs.length - broken.length} ok, ${broken.length} broken`);
process.exitCode = broken.length ? 1 : 0;
