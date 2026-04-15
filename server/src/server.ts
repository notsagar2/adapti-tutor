// Server entrypoint: connects to MongoDB then starts Express.
import dotenv from 'dotenv';
import { resolve } from 'path';
// Load env from project root (../.env) with fallback to server/.env.
dotenv.config({ path: resolve(__dirname, '../../.env') });
dotenv.config();

import app from './app';
import { connectDB } from './config/db';

const PORT = Number(process.env.PORT) || 5000;

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Adapti Tutor API listening on port ${PORT}`);
  });
})();
// touch 1776217135
// reload 1776217562
