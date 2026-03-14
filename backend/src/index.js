const express = require('express');
const cors = require('cors');
require('dotenv').config();

const generateRoutes = require('./routes/generate');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes - Now only acts as a proxy for the AI generation
app.use('/api/generate', generateRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TestAI AI Proxy Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`🔥 Running in Firebase Mode — Database & Auth handled by frontend`);
});
