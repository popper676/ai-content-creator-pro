const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

class BedrockService {
    constructor() {
        // Initialize Bedrock client
        this.client = new BedrockRuntimeClient({
            region: process.env.BEDROCK_REGION || 'ap-southeast-1',
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        });
        
        // Available models to try
        this.availableModels = [
            'amazon.nova-lite-v1:0',
            'amazon.nova-micro-v1:0', 
            'anthropic.claude-3-haiku-20240307-v1:0',
            'amazon.titan-text-express-v1'
        ];
        
        this.currentModelIndex = 0;
    }

    async generateSocialMediaContent(brandProfile, campaignGoals, platform = 'instagram') {
        const prompts = this.buildDiversePrompts(brandProfile, campaignGoals, platform);
        const results = [];
        
        for (let i = 0; i < 3; i++) {
            try {
                const content = await this.generateSingleContent(prompts[i], i);
                
                results.push({
                    content: content,
                    hashtags: this.generateSmartHashtags(brandProfile, campaignGoals, platform, i),
                    platform_tips: this.getPlatformTips(platform, i),
                    engagement_score: this.calculateEngagementScore(content, platform),
                    content_type: ['Story-driven', 'Problem-solving', 'Value-sharing'][i],
                    call_to_action: this.generateCTA(campaignGoals.objective, platform)
                });
                
                await new Promise(resolve => setTimeout(resolve, 500));
                
            } catch (error) {
                console.error(`Content generation ${i + 1} failed:`, error.message);
                results.push(this.createFallbackContent(brandProfile, campaignGoals, platform, i));
            }
        }

        return {
            success: true,
            platform: platform,
            generatedContent: results,
            timestamp: new Date().toISOString(),
            source: `AWS Bedrock ${this.availableModels[this.currentModelIndex]}`,
            model_used: this.availableModels[this.currentModelIndex]
        };
    }

    async generateSingleContent(prompt, attemptIndex) {
        let lastError = null;
        
        for (let modelIndex = 0; modelIndex < this.availableModels.length; modelIndex++) {
            try {
                const modelId = this.availableModels[modelIndex];
                console.log(`🤖 Trying model: ${modelId}`);
                
                let requestBody;
                
                if (modelId.includes('amazon.nova')) {
                    requestBody = {
                        messages: [{
                            role: "user",
                            content: [{
                                type: "text",
                                text: prompt
                            }]
                        }],
                        max_tokens: 300,
                        temperature: 0.8
                    };
                } else if (modelId.includes('anthropic.claude')) {
                    requestBody = {
                        anthropic_version: "bedrock-2023-05-31",
                        max_tokens: 300,
                        temperature: 0.8,
                        messages: [{
                            role: "user",
                            content: prompt
                        }]
                    };
                } else if (modelId.includes('amazon.titan')) {
                    requestBody = {
                        inputText: prompt,
                        textGenerationConfig: {
                            maxTokenCount: 300,
                            temperature: 0.8,
                            topP: 0.9
                        }
                    };
                }

                const response = await this.client.send(new InvokeModelCommand({
                    modelId: modelId,
                    contentType: 'application/json',
                    accept: 'application/json',
                    body: JSON.stringify(requestBody)
                }));

                const result = JSON.parse(new TextDecoder().decode(response.body));
                
                let content;
                if (result.content && result.content[0] && result.content[0].text) {
                    content = result.content[0].text.trim();
                } else if (result.completion) {
                    content = result.completion.trim();
                } else if (result.results && result.results[0] && result.results[0].outputText) {
                    content = result.results[0].outputText.trim();
                } else {
                    throw new Error('Unexpected response format');
                }
                
                this.currentModelIndex = modelIndex;
                console.log(`✅ Content generated successfully with ${modelId}`);
                return content;
                
            } catch (error) {
                console.log(`❌ Model ${this.availableModels[modelIndex]} failed: ${error.message}`);
                lastError = error;
                continue;
            }
        }
        
        throw new Error(`All Bedrock models failed. Last error: ${lastError?.message}`);
    }

    buildDiversePrompts(brandProfile, campaignGoals, platform) {
        return [
            `Write a compelling ${platform} post for ${brandProfile.companyName} that tells a customer success story. Company: ${brandProfile.companyName}, Industry: ${brandProfile.industry}, Voice: ${brandProfile.brandVoice}, Audience: ${brandProfile.targetAudience}, Goal: ${campaignGoals.objective}, Message: "${campaignGoals.keyMessage}". Make it authentic and engaging.`,
            
            `Create a ${platform} post that addresses a problem ${brandProfile.targetAudience} faces and shows how ${brandProfile.companyName} solves it. Use ${brandProfile.brandVoice} tone, include "${campaignGoals.keyMessage}", make it helpful not sales-y.`,
            
            `Write an authentic ${platform} post showcasing ${brandProfile.companyName}'s expertise. Show values: ${brandProfile.brandValues}, speak to ${brandProfile.targetAudience}, include "${campaignGoals.keyMessage}" naturally.`
        ];
    }

    createFallbackContent(brandProfile, campaignGoals, platform, index) {
        const fallbackContents = [
            `At ${brandProfile.companyName}, we're passionate about serving ${brandProfile.targetAudience} with excellence. ${campaignGoals.keyMessage} - that's what drives us every day. Our commitment to ${brandProfile.brandValues.toLowerCase()} shows in everything we do.`,
            
            `Here's what we've learned: ${brandProfile.targetAudience} deserve the best. That's why ${brandProfile.companyName} focuses on ${campaignGoals.keyMessage.toLowerCase()}. We're not just another ${brandProfile.industry.toLowerCase()} company - we're your partners in success.`,
            
            `Behind ${brandProfile.companyName} is a team that truly cares. Our ${brandProfile.brandVoice} approach means ${campaignGoals.keyMessage.toLowerCase()}. When you choose us, you're joining a community that values ${brandProfile.brandValues.toLowerCase()}.`
        ];
        
        return {
            content: fallbackContents[index],
            hashtags: this.generateSmartHashtags(brandProfile, campaignGoals, platform, index),
            platform_tips: this.getPlatformTips(platform, index),
            engagement_score: 7 + Math.floor(Math.random() * 3),
            content_type: ['Story-driven', 'Problem-solving', 'Value-sharing'][index],
            call_to_action: this.generateCTA(campaignGoals.objective, platform),
            note: "Fallback content - Bedrock unavailable"
        };
    }

    generateSmartHashtags(brandProfile, campaignGoals, platform, postIndex) {
        const brandHashtag = `#${brandProfile.companyName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '')}`;
        const industryHashtag = `#${brandProfile.industry.replace(/\s+/g, '').replace(/&/g, 'And').replace(/[^a-zA-Z0-9]/g, '')}`;
        
        const platformHashtags = {
            instagram: [
                ['#SmallBusiness', '#Innovation', '#Community'],
                ['#LocalBusiness', '#Growth', '#Success'],
                ['#Entrepreneur', '#Quality', '#Results']
            ],
            facebook: [
                ['#LocalBusiness', '#CommunityFirst', '#Quality'],
                ['#BusinessGrowth', '#Innovation', '#Success'],
                ['#CustomerFirst', '#Excellence', '#Results']
            ]
        };

        const baseHashtags = [brandHashtag, industryHashtag];
        const platformSpecific = platformHashtags[platform] ? platformHashtags[platform][postIndex] : ['#Business', '#Growth', '#Success'];
        
        return [...baseHashtags, ...platformSpecific].slice(0, 6);
    }

    getPlatformTips(platform, postIndex) {
        const tips = {
            instagram: [
                'Post during peak hours (11 AM-1 PM, 7-9 PM) for maximum reach',
                'Use Instagram Stories and Reels to boost engagement',
                'Ask questions in your caption to increase comments'
            ],
            facebook: [
                'Longer posts perform better on Facebook',
                'Native video content gets more shares',
                'Post when your audience is most active'
            ]
        };

        return tips[platform] ? tips[platform][postIndex] : 'Post consistently and engage with your audience';
    }

    calculateEngagementScore(content, platform) {
        let score = 5;
        if (content.includes('?')) score += 1;
        if (content.match(/\b(you|your)\b/gi)?.length > 2) score += 1;
        return Math.min(Math.round(score + Math.random() * 2), 10);
    }

    generateCTA(objective, platform) {
        const ctas = {
            'increase sales': {
                instagram: 'Shop now - link in bio! 🛒',
                facebook: 'Visit our website to learn more!'
            },
            'brand awareness': {
                instagram: 'Follow us for more insights! 📱',
                facebook: 'Like and share if this resonates!'
            }
        };

        return ctas[objective.toLowerCase()]?.[platform] || 'Learn more about how we can help!';
    }
}

module.exports = new BedrockService();
