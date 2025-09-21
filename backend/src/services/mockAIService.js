class MockAIService {
    constructor() {
        this.templates = {
            instagram: [
                {
                    template: "🌟 {keyMessage} at {companyName}! Perfect for {targetAudience} who value {brandValues}. ✨",
                    hashtags: ["#quality", "#community", "#lifestyle"],
                    tips: "Instagram loves visual content and emojis"
                },
                {
                    template: "Ready to {objective}? {companyName} brings you {keyMessage} with our {brandVoice} approach! 🚀",
                    hashtags: ["#innovation", "#growth", "#success"],
                    tips: "Use stories and reels for better engagement"
                },
                {
                    template: "Join {targetReach} others who choose {companyName} for {brandValues}. {keyMessage} 💪",
                    hashtags: ["#community", "#trusted", "#results"],
                    tips: "User-generated content performs well"
                }
            ],
            facebook: [
                {
                    template: "At {companyName}, we understand {targetAudience} need {keyMessage}. That's why our {brandVoice} approach focuses on {brandValues}.",
                    hashtags: ["#{industry}", "#community"],
                    tips: "Facebook favors longer, story-driven content"
                }
            ],
            linkedin: [
                {
                    template: "Professional insight: {keyMessage} is crucial for {targetAudience}. {companyName} delivers {brandValues} with our {brandVoice} approach.",
                    hashtags: ["#Business", "#Growth"],
                    tips: "LinkedIn prefers professional, value-driven content"
                }
            ]
        };
    }

    async generateSocialMediaContent(brandProfile, campaignGoals, platform = 'general') {
        try {
            const platformTemplates = this.templates[platform] || this.templates.instagram;
            const posts = [];

            for (let i = 0; i < 3; i++) {
                const template = platformTemplates[i % platformTemplates.length];
                const content = this.fillTemplate(template.template, brandProfile, campaignGoals);
                
                posts.push({
                    content: content,
                    hashtags: this.generateHashtags(template.hashtags, brandProfile, campaignGoals),
                    platform_tips: template.tips,
                    engagement_score: Math.floor(Math.random() * 3) + 7
                });
            }

            return {
                success: true,
                platform: platform,
                generatedContent: posts,
                timestamp: new Date().toISOString(),
                source: "AI-Powered Content Generator"
            };

        } catch (error) {
            throw new Error('Failed to generate content: ' + error.message);
        }
    }

    fillTemplate(template, brandProfile, campaignGoals) {
        return template
            .replace(/{companyName}/g, brandProfile.companyName)
            .replace(/{industry}/g, brandProfile.industry)
            .replace(/{brandVoice}/g, brandProfile.brandVoice)
            .replace(/{targetAudience}/g, brandProfile.targetAudience)
            .replace(/{brandValues}/g, brandProfile.brandValues)
            .replace(/{objective}/g, campaignGoals.objective)
            .replace(/{targetReach}/g, campaignGoals.targetReach)
            .replace(/{keyMessage}/g, campaignGoals.keyMessage);
    }

    generateHashtags(baseHashtags, brandProfile, campaignGoals) {
        const customHashtags = [
            `#${brandProfile.companyName.replace(/\s+/g, '')}`,
            `#${brandProfile.industry.replace(/\s+/g, '')}`,
            `#${campaignGoals.objective.replace(/\s+/g, '').toLowerCase()}`
        ];
        
        return [...baseHashtags, ...customHashtags].slice(0, 8);
    }
}

module.exports = new MockAIService();
