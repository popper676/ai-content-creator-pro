const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Basic middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'AI Content Generation Service',
    version: '3.0.0',
    services: {
      bedrock: 'Available',
      s3: 'Available',
      trends: 'Available',
      visuals: 'Available',
      social_automation: 'Available'
    },
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/content', require('./routes/advanced_content_routes'));
app.use('/api/social', require('./routes/social_automation_routes'));  // NEW: Social automation

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 AI Content Generation Server running on port ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎯 Features: Content Generation, Trends, Visuals, Social Automation`);
});
