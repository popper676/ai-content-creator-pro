const express = require('express');
const router = express.Router();

// Try to load services, but handle failures gracefully
let bedrockService = null;
let s3Service = null;

try {
    bedrockService = require('../services/bedrockService');
    console.log('✅ Bedrock service loaded');
} catch (error) {
    console.log('⚠️ Bedrock service not available:', error.message);
}

try {
    s3Service = require('../services/s3ContentService');
    console.log('✅ S3 service loaded');
} catch (error) {
    console.log('⚠️ S3 service not available:', error.message);
}

// Fallback content generator
const generateFallbackContent = (brandProfile, campaignGoals, platform) => {
    const contents = [
        `At ${brandProfile.companyName}, we understand that ${brandProfile.targetAudience} are looking for ${campaignGoals.keyMessage.toLowerCase()}. Our ${brandProfile.brandVoice} approach in the ${brandProfile.industry} industry focuses on delivering ${brandProfile.brandValues.toLowerCase()}. Let us show you the difference quality makes.`,
        
        `Every day, ${brandProfile.targetAudience} face challenges that require the right solution. That's where ${brandProfile.companyName} comes in. ${campaignGoals.keyMessage} - this is more than just our promise, it's our commitment to excellence in ${brandProfile.industry}.`,
        
        `What sets ${brandProfile.companyName} apart in ${brandProfile.industry}? Our dedication to ${brandProfile.brandValues.toLowerCase()} and our ${brandProfile.brandVoice} approach. We believe ${campaignGoals.keyMessage.toLowerCase()}, and our ${brandProfile.targetAudience} can see the difference in everything we do.`
    ];

    return contents.map((content, index) => ({
        content: content,
        hashtags: [
            `#${brandProfile.companyName.replace(/\s+/g, '')}`,
            `#${brandProfile.industry.replace(/\s+/g, '').replace(/&/g, 'And')}`,
            '#SmallBusiness',
            '#Quality',
            '#Innovation',
            '#Success'
        ].slice(0, 6),
        platform_tips: `Optimize your ${platform} posts for maximum engagement`,
        engagement_score: 7 + Math.floor(Math.random() * 3),
        content_type: ['Story-driven', 'Problem-solving', 'Value-sharing'][index],
        call_to_action: 'Learn more about how we can help your business grow!'
    }));
};

// Generate social media content
router.post('/generate', async (req, res) => {
    try {
        const { brandProfile, campaignGoals, platform, userId, campaignId } = req.body;
        
        if (!brandProfile || !campaignGoals) {
            return res.status(400).json({
                error: 'Brand profile and campaign goals are required',
                required: ['brandProfile', 'campaignGoals']
            });
        }

        console.log(`🎯 Generating content for ${brandProfile.companyName} on ${platform || 'instagram'}`);

        let result;
        
        // Try Bedrock first, fallback to mock content
        if (bedrockService) {
            try {
                result = await bedrockService.generateSocialMediaContent(
                    brandProfile, campaignGoals, platform || 'instagram'
                );
                console.log('✅ Used Bedrock service');
            } catch (bedrockError) {
                console.log('⚠️ Bedrock failed, using fallback:', bedrockError.message);
                result = {
                    success: true,
                    platform: platform || 'instagram',
                    generatedContent: generateFallbackContent(brandProfile, campaignGoals, platform || 'instagram'),
                    timestamp: new Date().toISOString(),
                    source: 'Fallback Content Generator',
                    note: 'Bedrock service unavailable'
                };
            }
        } else {
            result = {
                success: true,
                platform: platform || 'instagram',
                generatedContent: generateFallbackContent(brandProfile, campaignGoals, platform || 'instagram'),
                timestamp: new Date().toISOString(),
                source: 'Fallback Content Generator',
                note: 'Bedrock service not loaded'
            };
        }

        // Try S3 storage if available
        let storageResult = null;
        if (s3Service && userId && campaignId) {
            try {
                storageResult = await s3Service.storeGeneratedContent(userId, campaignId, result);
                console.log(`💾 S3 Storage: ${storageResult.success ? '✅ Success' : '❌ Failed'}`);
            } catch (storageError) {
                console.log('⚠️ S3 storage optional, continuing:', storageError.message);
            }
        }

        // Enhanced response
        const response = {
            ...result,
            storage: storageResult,
            analytics: {
                contentVariations: result.generatedContent.length,
                avgEngagementScore: Math.round(
                    result.generatedContent.reduce((sum, content) => sum + content.engagement_score, 0) / 
                    result.generatedContent.length * 10
                ) / 10,
                platforms: [platform || 'instagram'],
                generatedAt: result.timestamp
            }
        };

        console.log(`✅ Content generated successfully`);
        res.json(response);

    } catch (error) {
        console.error('❌ Content generation error:', error);
        res.status(500).json({
            error: 'Failed to generate content',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Health check
router.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'AI Content Generation Service',
        version: '2.0.0',
        services: {
            bedrock: bedrockService ? 'Available' : 'Not loaded',
            s3: s3Service ? 'Available' : 'Not loaded'
        },
        timestamp: new Date().toISOString()
    });
});

// Demo endpoint
router.post('/demo', async (req, res) => {
    try {
        const demoBrand = {
            companyName: "Hsu Beverages",
            industry: "Food & Beverage",
            brandVoice: "innovative",
            targetAudience: "Young professionals aged 25-35",
            brandValues: "Quality, Innovation, Community"
        };

        const demoCampaign = {
            objective: "increase sales",
            keyMessage: "Premium beverages for modern lifestyles"
        };

        const result = {
            success: true,
            platform: req.body.platform || 'instagram',
            generatedContent: generateFallbackContent(demoBrand, demoCampaign, req.body.platform || 'instagram'),
            timestamp: new Date().toISOString(),
            source: 'Demo Content Generator',
            demo: true
        };

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Demo failed', message: error.message });
    }
});

module.exports = router;
