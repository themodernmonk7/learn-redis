import express, { json } from 'express';
import Redis from 'ioredis';

const app = express();

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const QUEUE_KEY = 'queue:emails';

/**
 * Drawback of using redis as a queue system
 * 1. If somehow system doesn't able to send the email the Job will be loss
 * 2. No retry mechanism
 * 3. No parallel workers
 */

app.post('/emails', async (req, res) => {
  const { to, subject, body } = req.body;
  const job = {
    to,
    subject,
    body,
    createdAt: new Date().toISOString(),
  };

  await redis.lpush(QUEUE_KEY, JSON.stringify(job));
  res.json({ message: 'Email job added to the queue', job });
});

app.get('/emails/process-one', async (req, res) => {
  const rawJob = await redis.rpop(QUEUE_KEY);
  if (!rawJob) {
    return res.json({ message: 'No jobs in the queue' });
  }

  const job = JSON.parse(rawJob);
  res.json({ message: 'Email sent', job });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
