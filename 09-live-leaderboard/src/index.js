import express from 'express';
import Redis from 'ioredis';
const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Increment the view count of the post
app.post('/post/:id/view', async (req, res) => {
  const newCount = await redis.incr(`post:${req.params.id}:views`);
  res.json({ success: true, views: newCount });
});

// add points to the user score
app.post('/leaderboard/score', async (req, res) => {
  const { userId, points } = req.body;
  const newScore = await redis.zincrby('global_leaderboard', points, userId);
  res.json({ success: true, userId, score: parseFloat(newScore) });
});

// Get to 10 leaders
app.get('/leaderboard', async (req, res) => {
  const leaderboardData = await redis.zrevrange(
    'global_leaderboard',
    0,
    9,
    'WITHSCORES',
  );
  const leaders = [];

  for (let i = 0; i < leaderboardData.length; i += 2) {
    leaders.push({
      rank: i / 2 + 1,
      userId: leaderboardData[i],
      score: parseFloat(leaderboardData[i + 1]),
    });
  }
  res.json({ leaders });
});

// Get a rank of user
app.get('/leaderboard/:userId/rank', async (req, res) => {
  const rank = await redis.zrevrank(
    'global_leaderboard',
    `${req.params.userId}`,
  );

  res.json({ rank: rank + 1, userId: req.params.userId });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
