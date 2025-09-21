const express = require('express');
const router = express.Router();

// Mock analytics for demo
router.get('/dashboard', (req, res) => {
  res.json({
    success: true,
    analytics: {
      totalContentGenerated: 247,
      avgEngagementScore: 8.4,
      topPerformingPlatform: 'Instagram',
      contentTypes: {
        'Story-driven': 35,
        'Problem-solving': 28,
        'Value-sharing': 37
      },
      platformDistribution: {
        instagram: 40,
        facebook: 25,
        linkedin: 20,
        twitter: 15
      },
      engagementTrends: [
        { month: 'Sep', score: 8.4 },
        { month: 'Oct', score: 8.7 },
        { month: 'Nov', score: 8.9 }
      ]
    },
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
