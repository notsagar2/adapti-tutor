// Server entrypoint: connects to MongoDB then starts Express.
import dotenv from 'dotenv';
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
