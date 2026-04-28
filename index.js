const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
const generateRoute = require('./routes/generate');
const campaignsRoute = require('./routes/campaigns');

app.use('/api/generate', generateRoute);
app.use('/api/campaigns', campaignsRoute);

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'AdVantage Gen API is running!' });
});

// Test Groq
app.get('/test-groq', async (req, res) => {
  const { callGroq } = require('./services/promptService');
  try {
    const text = await callGroq('Say hello in one sentence.');
    res.json({ success: true, response: text });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});