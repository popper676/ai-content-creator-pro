const express = require('express');
const router = express.Router();
const SocialMediaIntegrator = require('../services/social_media_integrator');

const socialIntegrator = new SocialMediaIntegrator();

// Post to multiple platforms
router.post('/post-multi', async (req, res) => {
    try {
        const { platforms, content, credentials } = req.body;
        
        const result = await socialIntegrator.postToMultiplePlatforms(
            platforms || ['instagram', 'facebook'],
            content,
            credentials || {}
        );
        
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Auto-generate and post
router.post('/auto-generate-post', async (req, res) => {
    try {
        const { brandProfile, campaignGoals, platforms } = req.body;
        
        // Simulate complete workflow
        const results = {};
        
        for (const platform of platforms || ['instagram', 'facebook']) {
            results[platform] = {
                content_generated: {
                    success: true,
                    text: `🚀 ${brandProfile?.companyName || 'Your Brand'} brings you ${campaignGoals?.keyMessage || 'amazing products'}!`,
                    hashtags: ['#Innovation', '#Quality', '#Business'],
                    engagement_prediction: 8.5
                },
                posting_result: {
                    success: true,
                    platform: platform,
                    post_id: `demo_${platform}_${Date.now()}`,
                    post_url: `https://${platform}.com/demo/post/${Date.now()}`,
                    estimated_reach: Math.floor(Math.random() * 3000) + 1000
                }
            };
        }
        
        res.json({
            success: true,
            platforms: platforms || ['instagram', 'facebook'],
            results,
            summary: {
                total_platforms: (platforms || ['instagram', 'facebook']).length,
                content_generated: (platforms || ['instagram', 'facebook']).length,
                posts_scheduled: (platforms || ['instagram', 'facebook']).length
            },
            note: "Demo mode - connect real accounts for actual posting",
            generated_at: new Date().toISOString()
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get supported platforms
router.get('/platforms', (req, res) => {
    const platformInfo = socialIntegrator.getSupportedPlatforms();
    res.json({
        success: true,
        ...platformInfo,
        features: ['automated_posting', 'multi_platform_support', 'optimal_scheduling']
    });
});

// Demo endpoint
router.post('/demo', async (req, res) => {
    try {
        const { platforms = ['instagram', 'facebook', 'linkedin'] } = req.body;
        
        const results = {};
        for (const platform of platforms) {
            results[platform] = {
                content_generated: {
                    success: true,
                    text: `🚀 Hsu Beverages is revolutionizing Food & Beverage! Premium beverages for modern lifestyles!`,
                    hashtags: ['#HsuBeverages', '#Innovation', '#Quality'],
                    engagement_prediction: 8.5
                },
                posting_result: {
                    success: true,
                    platform: platform,
                    post_id: `demo_${platform}_${Date.now()}`,
                    estimated_reach: Math.floor(Math.random() * 3000) + 1000
                }
            };
        }
        
        res.json({
            success: true,
            demo: true,
            platforms,
            results,
            summary: {
                total_platforms: platforms.length,
                estimated_total_reach: Object.values(results).reduce((sum, r) => sum + r.posting_result.estimated_reach, 0)
            },
            generated_at: new Date().toISOString()
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
