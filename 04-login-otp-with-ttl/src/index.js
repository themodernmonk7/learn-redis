import express from 'express';
import Redis from 'ioredis';

const app = express();

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

function otpKey(phone) {
  return `otp:${phone}`;
}

app.post('/otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return 'Enter a phone number';

  const OTP = Math.floor(100000 + Math.random() * 900000).toString();

  await redis.set(otpKey(phone), OTP, 'EX', 30); // OTP is valid for 30 seconds
  res.json({ message: 'OTP sent', OTP });
});

app.post('/otp/verify', async (req, res) => {
  const { otp, phone } = req.body;
  if (!otp) return 'Enter a OTP';
  if (!phone) return 'Enter a Phone number';

  const savedOTP = await redis.get(otpKey(phone));
  if (!savedOTP) {
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  if (savedOTP !== otp) {
    return res.status(400).json({ message: 'Invalid OTP' });
  }

  await redis.del(otpKey(phone));
  res.json({ success: true });
});

app.get('/otp/:phone/ttl', async (req, res) => {
  const ttl = await redis.ttl(otpKey(req.params.phone));
  res.json({ ttl });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
