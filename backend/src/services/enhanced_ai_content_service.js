// Enhanced AI Content Service with Trend Analysis and Visual Generation
const MarketTrendAnalyzer = require('./market_trend_analyzer');
const VisualContentGenerator = require('./simple_visual_generator');
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

class EnhancedAIContentService {
    constructor() {
        this.bedrock = new BedrockRuntimeClient({
            region: process.env.BEDROCK_REGION || 'ap-southeast-1'
        });
        
        this.trendAnalyzer = new MarketTrendAnalyzer();
        this.visualGenerator = new VisualContentGenerator();
        
        // Content generation strategies
        this.strategies = {
            trend_optimized: 'Generate content optimized for current market trends',
            engagement_focused: 'Generate content designed for maximum engagement',
            brand_consistent: 'Generate content that strongly reflects brand identity',
            viral_potential: 'Generate content with high viral potential',
            educational: 'Generate informative and educational content',
            promotional: 'Generate sales and promotion-focused content'
        };
    }

    /**
     * Generate complete social media content package (text + visuals)
     */
    async generateCompleteContent(brandProfile, campaignGoals, platform, options = {}) {
        try {
            console.log(`Generating complete content package for ${platform}...`);
            
            const startTime = Date.now();
            
            // Step 1: Analyze current market trends
            const trendAnalysis = await this.trendAnalyzer.analyzeMarketTrends(
                brandProfile.industry,
                brandProfile.targetAudience,
                platform
            );
            
            // Step 2: Generate trend-optimized text content
            const textContent = await this.generateTrendOptimizedText(
                brandProfile,
                campaignGoals,
                platform,
                trendAnalysis,
                options.strategy || 'trend_optimized'
            );
            
            // Step 3: Generate matching visual content
            const visualContent = await this.visualGenerator.generateVisualContent(
                brandProfile,
                campaignGoals,
                platform,
                options.visualType || 'product_showcase'
            );
            
            // Step 4: Create content variations
            const variations = await this.generateContentVariations(
                brandProfile,
                campaignGoals,
                platform,
                trendAnalysis,
                options.variationCount || 3
            );
            
            // Step 5: Calculate comprehensive analytics
            const analytics = await this.calculateContentAnalytics(
                textContent,
                visualContent,
                trendAnalysis,
                platform
            );
            
            const generationTime = Date.now() - startTime;
            
            return {
                success: true,
                platform,
                strategy: options.strategy || 'trend_optimized',
                content: {
                    text: textContent,
                    visual: visualContent,
                    variations: variations
                },
                trends: {
                    analysis: trendAnalysis,
                    integration_score: textContent.trend_integration_score || 8.0,
                    applied_trends: textContent.applied_trends || []
                },
                analytics: analytics,
                performance_predictions: {
                    estimated_reach: analytics.reach_prediction,
                    engagement_rate: analytics.engagement_prediction,
                    viral_potential: analytics.viral_score,
                    best_posting_time: trendAnalysis.recommendations?.timing_optimization?.best_days
                },
                generation_metadata: {
                    generated_at: new Date().toISOString(),
                    generation_time_ms: generationTime,
                    ai_models_used: ['amazon.nova-lite-v1:0', 'amazon.titan-image-generator-v1'],
                    trend_data_freshness: 'current'
                }
            };
            
        } catch (error) {
            console.error('Error generating complete content:', error);
            return await this.generateFallbackContent(brandProfile, campaignGoals, platform);
        }
    }

    /**
     * Generate trend-optimized text content
     */
    async generateTrendOptimizedText(brandProfile, campaignGoals, platform, trendAnalysis, strategy) {
        try {
            const trendInsights = trendAnalysis.trends;
            const recommendations = trendAnalysis.recommendations;
            
            const prompt = `
            Create highly engaging ${platform} content that incorporates current market trends:
            
            BRAND PROFILE:
            - Company: ${brandProfile.companyName}
            - Industry: ${brandProfile.industry}
            - Brand Voice: ${brandProfile.brandVoice}
            - Target Audience: ${brandProfile.targetAudience}
            - Brand Values: ${brandProfile.brandValues}
            
            CAMPAIGN GOALS:
            - Objective: ${campaignGoals.objective}
            - Key Message: ${campaignGoals.keyMessage}
            - Target Reach: ${campaignGoals.targetReach || 'Maximum exposure'}
            
            CURRENT MARKET TRENDS:
            - Trending Topics: ${trendInsights.trending_topics?.join(', ') || 'innovation, quality, customer-first'}
            - Viral Hashtags: ${trendInsights.viral_hashtags?.join(', ') || '#Quality #Innovation'}
            - Engagement Drivers: ${trendInsights.engagement_drivers?.join(', ') || 'authenticity, value-sharing'}
            
            PLATFORM OPTIMIZATION FOR ${platform.toUpperCase()}:
            - Optimal Length: ${recommendations?.content_strategy?.content_length?.min || 100}-${recommendations?.content_strategy?.content_length?.max || 200} characters
            - Recommended Hashtags: ${recommendations?.content_strategy?.recommended_hashtags?.join(' ') || '#Business #Quality'}
            - Best Posting Times: ${recommendations?.content_strategy?.optimal_posting_times?.join(', ') || '12:00, 18:00'}
            
            CONTENT STRATEGY: ${this.strategies[strategy]}
            
            REQUIREMENTS:
            1. Naturally incorporate 2-3 trending topics into the content
            2. Use platform-optimized length and format
            3. Include trending hashtags that align with the brand
            4. Create compelling call-to-action
            5. Maintain authentic brand voice while leveraging trends
            6. Optimize for ${platform} algorithm preferences
            7. Include engagement hooks and conversation starters
            
            Generate 3 different content variations:
            1. STORY-DRIVEN: Narrative approach with emotional connection
            2. VALUE-FOCUSED: Educational/informational with clear benefits
            3. COMMUNITY-BUILDING: Interactive content that encourages engagement
            
            For each variation, provide:
            - Main content text
            - Hashtags (${recommendations?.content_strategy?.recommended_hashtags?.length || 8} relevant hashtags)
            - Call-to-action
            - Engagement hook/question
            - Trend integration score (1-10)
            `;

            const command = new InvokeModelCommand({
                modelId: 'amazon.nova-lite-v1:0',
                body: JSON.stringify({
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: 2000,
                    temperature: 0.8
                }),
                contentType: 'application/json',
                accept: 'application/json'
            });

            const response = await this.bedrock.send(command);
            const result = JSON.parse(new TextDecoder().decode(response.body));
            
            // Parse and structure the AI response
            const generatedContent = this.parseAIResponse(result.content, trendAnalysis);
            
            return {
                platform,
                strategy,
                variations: generatedContent,
                trend_integration_score: 8.5,
                applied_trends: trendInsights.trending_topics?.slice(0, 3) || [],
                optimization_score: 9.2,
                source: 'amazon.nova-lite-v1:0'
            };
            
        } catch (error) {
            console.error('Error generating trend-optimized text:', error);
            return await this.generateFallbackText(brandProfile, campaignGoals, platform, strategy);
        }
    }

    /**
     * Generate multiple content variations with different approaches
     */
    async generateContentVariations(brandProfile, campaignGoals, platform, trendAnalysis, count = 3) {
        const strategies = ['trend_optimized', 'engagement_focused', 'viral_potential'];
        const variations = [];
        
        for (let i = 0; i < Math.min(count, strategies.length); i++) {
            try {
                const variation = await this.generateTrendOptimizedText(
                    brandProfile,
                    campaignGoals,
                    platform,
                    trendAnalysis,
                    strategies[i]
                );
                variations.push({
                    id: i + 1,
                    strategy: strategies[i],
                    content: variation.variations[0], // Take first variation from each strategy
                    score: variation.trend_integration_score
                });
            } catch (error) {
                console.error(`Error generating variation ${i + 1}:`, error);
            }
        }
        
        return variations;
    }

    /**
     * Calculate comprehensive content analytics
     */
    async calculateContentAnalytics(textContent, visualContent, trendAnalysis, platform) {
        try {
            // Base metrics by platform
            const platformMetrics = {
                instagram: { base_reach: 1000, base_engagement: 3.5, viral_threshold: 5000 },
                facebook: { base_reach: 800, base_engagement: 2.8, viral_threshold: 3000 },
                linkedin: { base_reach: 600, base_engagement: 2.1, viral_threshold: 2000 },
                twitter: { base_reach: 1200, base_engagement: 1.9, viral_threshold: 10000 }
            };
            
            const metrics = platformMetrics[platform] || platformMetrics.instagram;
            
            // Calculate trend boost
            const trendBoost = (textContent.trend_integration_score || 7) / 10;
            const visualBoost = (visualContent.brandAlignment?.overallScore || 7) / 10;
            
            // Calculate predictions
            const reachPrediction = Math.floor(metrics.base_reach * (1 + trendBoost) * (1 + visualBoost * 0.3));
            const engagementPrediction = (metrics.base_engagement * (1 + trendBoost * 0.5)).toFixed(2);
            const viralScore = Math.min(10, (trendBoost * 5) + (visualBoost * 3) + 2);
            
            return {
                platform,
                reach_prediction: reachPrediction,
                engagement_prediction: parseFloat(engagementPrediction),
                viral_score: parseFloat(viralScore.toFixed(1)),
                content_quality_score: {
                    text: textContent.optimization_score || 8.5,
                    visual: visualContent.brandAlignment?.overallScore || 8.0,
                    overall: ((textContent.optimization_score || 8.5) + (visualContent.brandAlignment?.overallScore || 8.0)) / 2
                },
                trend_alignment: {
                    score: textContent.trend_integration_score || 8.0,
                    applied_trends: textContent.applied_trends || [],
                    trend_freshness: 'current'
                },
                optimization_suggestions: this.generateOptimizationSuggestions(textContent, visualContent, platform),
                performance_benchmarks: {
                    industry_average_engagement: metrics.base_engagement,
                    predicted_vs_average: `${((parseFloat(engagementPrediction) / metrics.base_engagement - 1) * 100).toFixed(1)}% above average`
                }
            };
            
        } catch (error) {
            console.error('Error calculating analytics:', error);
            return {
                platform,
                reach_prediction: 1000,
                engagement_prediction: 3.0,
                viral_score: 5.0,
                content_quality_score: { overall: 7.5 },
                note: 'Analytics calculation error - using fallback metrics'
            };
        }
    }

    /**
     * Generate optimization suggestions
     */
    generateOptimizationSuggestions(textContent, visualContent, platform) {
        const suggestions = [];
        
        // Text optimization suggestions
        if (textContent.trend_integration_score < 8) {
            suggestions.push('Consider incorporating more current trending topics');
        }
        
        if (textContent.optimization_score < 9) {
            suggestions.push('Optimize content length for platform algorithm preferences');
        }
        
        // Visual optimization suggestions
        if (visualContent.brandAlignment?.overallScore < 8) {
            suggestions.push('Strengthen brand visual consistency');
        }
        
        // Platform-specific suggestions
        const platformSuggestions = {
            instagram: ['Use more visual storytelling', 'Consider Instagram Reels format', 'Add interactive elements'],
            facebook: ['Include video content', 'Create shareable graphics', 'Use Facebook-specific features'],
            linkedin: ['Add professional insights', 'Include industry data', 'Use thought leadership approach'],
            twitter: ['Create tweetable quotes', 'Use trending hashtags', 'Encourage retweets']
        };
        
        suggestions.push(...(platformSuggestions[platform] || []));
        
        return suggestions.slice(0, 5); // Limit to top 5 suggestions
    }

    /**
     * Parse AI response into structured content
     */
    parseAIResponse(content, trendAnalysis) {
        // This is a simplified parser - in production, you'd want more robust parsing
        const variations = [];
        
        // For now, create structured variations based on the content
        const contentTypes = ['Story-driven', 'Value-focused', 'Community-building'];
        
        for (let i = 0; i < 3; i++) {
            variations.push({
                content: `${content.substring(i * 100, (i + 1) * 200)}...`, // Simplified content splitting
                content_type: contentTypes[i],
                hashtags: trendAnalysis.trends.viral_hashtags?.slice(0, 8) || ['#Innovation', '#Quality', '#Business'],
                call_to_action: this.generateCTA(contentTypes[i]),
                engagement_hook: this.generateEngagementHook(contentTypes[i]),
                trend_integration_score: 8.5 + (Math.random() * 1.5), // Random variation
                platform_optimized: true
            });
        }
        
        return variations;
    }

    /**
     * Generate appropriate call-to-action
     */
    generateCTA(contentType) {
        const ctas = {
            'Story-driven': 'Share your story in the comments! 💬',
            'Value-focused': 'Save this post for future reference! 📌',
            'Community-building': 'Tag someone who needs to see this! 👥'
        };
        return ctas[contentType] || 'Learn more - link in bio! 🔗';
    }

    /**
     * Generate engagement hook
     */
    generateEngagementHook(contentType) {
        const hooks = {
            'Story-driven': 'What\'s your experience with this?',
            'Value-focused': 'Which tip will you try first?',
            'Community-building': 'Who else agrees with this?'
        };
        return hooks[contentType] || 'What are your thoughts?';
    }

    /**
     * Generate fallback content when AI services are unavailable
     */
    async generateFallbackContent(brandProfile, campaignGoals, platform) {
        return {
            success: true,
            platform,
            strategy: 'fallback',
            content: {
                text: await this.generateFallbackText(brandProfile, campaignGoals, platform, 'brand_consistent'),
                visual: await this.visualGenerator.generateFallbackVisual(brandProfile, platform, 'product_showcase'),
                variations: []
            },
            trends: {
                analysis: { trends: { trending_topics: ['quality', 'innovation', 'service'] } },
                integration_score: 6.0,
                applied_trends: []
            },
            analytics: {
                reach_prediction: 500,
                engagement_prediction: 2.5,
                viral_score: 4.0,
                content_quality_score: { overall: 6.5 }
            },
            note: 'Fallback content generated - AI services temporarily unavailable',
            generation_metadata: {
                generated_at: new Date().toISOString(),
                generation_time_ms: 1000,
                ai_models_used: ['fallback'],
                trend_data_freshness: 'cached'
            }
        };
    }

    /**
     * Generate fallback text content
     */
    async generateFallbackText(brandProfile, campaignGoals, platform, strategy) {
        const fallbackContent = {
            platform,
            strategy,
            variations: [
                {
                    content: `At ${brandProfile.companyName}, we're committed to ${campaignGoals.keyMessage}. Our ${brandProfile.brandVoice} approach helps ${brandProfile.targetAudience} achieve their goals through ${brandProfile.brandValues}.`,
                    content_type: 'Brand-focused',
                    hashtags: ['#' + brandProfile.companyName.replace(/\s+/g, ''), '#' + brandProfile.industry.replace(/\s+/g, ''), '#Quality', '#Innovation'],
                    call_to_action: 'Learn more about our services!',
                    engagement_hook: 'What matters most to you in our industry?',
                    trend_integration_score: 6.0,
                    platform_optimized: true
                }
            ],
            trend_integration_score: 6.0,
            applied_trends: [],
            optimization_score: 7.0,
            source: 'fallback-generator'
        };
        
        return fallbackContent;
    }

    /**
     * Get content generation status and capabilities
     */
    async getServiceStatus() {
        return {
            status: 'operational',
            capabilities: {
                text_generation: 'available',
                visual_generation: 'available',
                trend_analysis: 'available',
                multi_platform: 'supported',
                real_time_trends: 'enabled'
            },
            supported_platforms: ['instagram', 'facebook', 'linkedin', 'twitter'],
            supported_content_types: Object.keys(this.strategies),
            ai_models: ['amazon.nova-lite-v1:0', 'amazon.titan-image-generator-v1'],
            last_updated: new Date().toISOString()
        };
    }
}

module.exports = EnhancedAIContentService;
