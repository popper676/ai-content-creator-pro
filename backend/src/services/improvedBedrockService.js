const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

class ImprovedBedrockService {
    constructor() {
        this.client = new BedrockRuntimeClient({
            region: 'ap-southeast-1'
        });
    }

    async generateSocialMediaContent(brandProfile, campaignGoals, platform = 'instagram') {
        const prompts = this.buildDiversePrompts(brandProfile, campaignGoals, platform);
        const results = [];
        
        try {
            // Generate 3 different posts with varied approaches
            for (let i = 0; i < 3; i++) {
                const response = await this.client.send(new InvokeModelCommand({
                    modelId: 'amazon.nova-lite-v1:0', // Using Nova Lite instead of Claude
                    contentType: 'application/json',
                    accept: 'application/json',
                    body: JSON.stringify({
                        messages: [{
                            role: "user",
                            content: [{
                                type: "text",
                                text: prompts[i]
                            }]
                        }],
                        max_tokens: 300,
                        temperature: 0.8
                    })
                }));

                const result = JSON.parse(new TextDecoder().decode(response.body));
                const content = result.content[0].text.trim();
                
                results.push({
                    content: content,
                    hashtags: this.generateSmartHashtags(brandProfile, campaignGoals, platform, i),
                    platform_tips: this.getPlatformTips(platform, i),
                    engagement_score: Math.floor(Math.random() * 3) + 7
                });
                
                // Add small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            return {
                success: true,
                platform: platform,
                generatedContent: results,
                timestamp: new Date().toISOString(),
                source: "AWS Bedrock Amazon Nova Lite - Enhanced"
            };
            
        } catch (error) {
            console.error('Bedrock API Error:', error);
            throw new Error('Failed to generate content: ' + error.message);
        }
    }

    buildDiversePrompts(brandProfile, campaignGoals, platform) {
        return [
            // Prompt 1: Storytelling approach
            `You are a creative social media expert. Write a compelling ${platform} post for ${brandProfile.companyName} that tells a story.

Company: ${brandProfile.companyName}
Industry: ${brandProfile.industry}
Brand Voice: ${brandProfile.brandVoice}
Target Audience: ${brandProfile.targetAudience}
Values: ${brandProfile.brandValues}
Goal: ${campaignGoals.objective}
Key Message: ${campaignGoals.keyMessage}

Create a post that:
- Tells a relatable, engaging story
- Connects emotionally with ${brandProfile.targetAudience}
- Naturally includes "${campaignGoals.keyMessage}"
- Uses ${brandProfile.brandVoice} tone
- Sounds conversational and human
- Is optimized for ${platform}

Write only the post content, no hashtags.`,

            // Prompt 2: Problem-solution approach
            `Create a ${platform} post for ${brandProfile.companyName} that addresses a problem your audience faces.

Company: ${brandProfile.companyName}
Industry: ${brandProfile.industry}
Brand Voice: ${brandProfile.brandVoice}
Target Audience: ${brandProfile.targetAudience}
Values: ${brandProfile.brandValues}
Goal: ${campaignGoals.objective}
Key Message: ${campaignGoals.keyMessage}

Write a post that:
- Identifies a real problem for ${brandProfile.targetAudience}
- Shows how ${brandProfile.companyName} solves it
- Naturally incorporates "${campaignGoals.keyMessage}"
- Uses ${brandProfile.brandVoice} tone
- Includes a compelling call-to-action
- Sounds authentic, not sales-y

Write only the post content, no hashtags.`,

            // Prompt 3: Behind-the-scenes approach
            `Write an authentic ${platform} post that shows the human side of ${brandProfile.companyName}.

Company: ${brandProfile.companyName}
Industry: ${brandProfile.industry}
Brand Voice: ${brandProfile.brandVoice}
Target Audience: ${brandProfile.targetAudience}
Values: ${brandProfile.brandValues}
Goal: ${campaignGoals.objective}
Key Message: ${campaignGoals.keyMessage}

Create a post that:
- Gives a behind-the-scenes glimpse
- Shows company values: ${brandProfile.brandValues}
- Speaks directly to ${brandProfile.targetAudience}
- Naturally weaves in "${campaignGoals.keyMessage}"
- Uses ${brandProfile.brandVoice} tone
- Feels personal and genuine

Write only the post content, no hashtags.`
        ];
    }

    generateSmartHashtags(brandProfile, campaignGoals, platform, postIndex) {
        const brandHashtag = `#${brandProfile.companyName.replace(/\s+/g, '')}`;
        const industryHashtag = `#${brandProfile.industry.replace(/\s+/g, '').replace(/&/g, 'And')}`;
        
        const platformHashtags = {
            instagram: [
                ['#InstaDaily', '#Authentic', '#BrandStory'],
                ['#SmallBusiness', '#Innovation', '#Community'],
                ['#BehindTheScenes', '#RealTalk', '#Genuine']
            ],
            facebook: [
                ['#CommunityFirst', '#LocalBusiness', '#Authentic'],
                ['#BusinessGrowth', '#CustomerFirst', '#Quality'],
                ['#TeamSpirit', '#Values', '#Genuine']
            ],
            twitter: [
                ['#MondayMotivation', '#BusinessTip', '#Authentic'],
                ['#Innovation', '#Growth', '#Community'],
                ['#Leadership', '#Values', '#RealTalk']
            ],
            linkedin: [
                ['#Leadership', '#BusinessInsight', '#Growth'],
                ['#ProfessionalGrowth', '#Innovation', '#Success'],
                ['#Entrepreneurship', '#TeamWork', '#Values']
            ],
            tiktok: [
                ['#SmallBiz', '#Authentic', '#BehindTheScenes'],
                ['#Entrepreneur', '#Innovation', '#Community'],
                ['#RealTalk', '#Genuine', '#Growth']
            ]
        };

        const baseHashtags = [brandHashtag, industryHashtag];
        const platformSpecific = platformHashtags[platform] ? platformHashtags[platform][postIndex] : ['#Content', '#Social', '#Authentic'];
        
        return [...baseHashtags, ...platformSpecific].slice(0, 6);
    }

    getPlatformTips(platform, postIndex) {
        const tips = {
            instagram: [
                'Use high-quality visuals and post during peak hours (7-9 PM)',
                'Stories and Reels get higher engagement than regular posts',
                'Ask questions in captions to boost comments and engagement'
            ],
            facebook: [
                'Longer posts (1,500+ characters) perform better on Facebook',
                'Native video content gets 10x more shares than links',
                'Post when your audience is online (check Page Insights)'
            ],
            twitter: [
                'Tweet during commute hours (7-9 AM, 5-7 PM) for best engagement',
                'Use relevant trending hashtags to increase visibility',
                'Engage with replies within the first hour for algorithm boost'
            ],
            linkedin: [
                'Post during business hours (Tuesday-Thursday, 8 AM-2 PM)',
                'Ask for opinions to encourage professional discussions',
                'Share industry insights to establish thought leadership'
            ],
            tiktok: [
                'Post during evening hours when users are most active',
                'Use trending sounds and participate in challenges',
                'Keep videos under 30 seconds for maximum completion rate'
            ]
        };

        return tips[platform] ? tips[platform][postIndex] : 'Engage authentically with your audience for best results';
    }
}

module.exports = new ImprovedBedrockService();
