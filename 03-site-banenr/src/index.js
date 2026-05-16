import express from 'express';
import Redis from 'ioredis';

const app = express();

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

/**
 * First. Create the banner by setting key in the redis
 * Get the banner by checking key in the redis
 * Delete the banner
 * Does banner exits
 */

const BANNER_KEY = 'app:banner';

app.post('/banner', async (req, res) => {
  await redis.set(BANNER_KEY, req.body.message || 'Welcome to Redis world');
  res.json({ success: true });
});

app.get('/banner', async (req, res) => {
  const message = await redis.get(BANNER_KEY);
  res.json(message);
});

app.delete('/banner', async (req, res) => {
  await redis.del(BANNER_KEY);
  res.json({ success: true });
});

app.get('/banner/exists', async (req, res) => {
  const exists = await redis.exists(BANNER_KEY);
  res.json({ exists: Boolean(exists) });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
