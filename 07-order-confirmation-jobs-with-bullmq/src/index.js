import express from 'express';
import { emailQueue } from './queue';

const app = express();

app.post('/welcome-email', async (req, res) => {
  const { to, name } = req.body;

  const job = emailQueue.add(
    'send-welcome-email',
    {
      to,
      name,
    },
    {
      attempt: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    },
  );

  res.json({ message: 'Welcome email job added to the queue!', jobId: job.id });
});
