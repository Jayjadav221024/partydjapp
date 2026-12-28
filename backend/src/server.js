import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const { PORT = 5000, MONGO_URI, JWT_SECRET } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  console.error('Set MONGO_URI and JWT_SECRET in backend/.env (see .env.example).');
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`Party DJ API on http://localhost:${PORT}`));
