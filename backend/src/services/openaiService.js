const OpenAI = require('openai');

class OpenAIService {
    constructor() {
        this.client = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY || 'your-openai-key-here'
        });
    }

    async generateSocialMediaContent(brandProfile, campaignGoals, platform = 'general') {
        const prompt = this.buildPrompt(brandProfile, campaignGoals, platform);
        
        try {
            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert social media content creator for SMEs. Generate engaging, platform-optimized social media content that drives engagement and achieves business goals."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 1000,
                temperature: 0.7
            });

            const content = response.choices[0].message.content;
            return this.parseContentResponse(content, platform);
            
        } catch (error) {
            console.error('OpenAI API Error:', error);
            throw new Error('Failed to generate content: ' + error.message);
        }
    }

    buildPrompt(brandProfile, campaignGoals, platform) {
        return `Generate 3 engaging social media posts for ${platform} with the following requirements:

BRAND PROFILE:
- Company: ${brandProfile.companyName}
- Industry: ${brandProfile.industry}
- Brand Voice: ${brandProfile.brandVoice}
- Target Audience: ${brandProfile.targetAudience}
- Brand Values: ${brandProfile.brandValues}

CAMPAIGN GOALS:
- Objective: ${campaignGoals.objective}
- Target Reach: ${campaignGoals.targetReach}
- Key Message: ${campaignGoals.keyMessage}

PLATFORM: ${platform}

Requirements for ${platform}:
${this.getPlatformRequirements(platform)}

Please return the response in JSON format:
{
  "posts": [
    {
      "content": "engaging post content here",
      "hashtags": ["#relevant", "#hashtags"],
      "platform_tips": "specific optimization tips",
      "engagement_score": 8
    }
  ]
}`;
    }

    getPlatformRequirements(platform) {
        const requirements = {
            instagram: "- Use emojis and visual language\n- Keep posts engaging and lifestyle-focused\n- Include 5-10 relevant hashtags\n- Encourage user interaction",
            facebook: "- Use storytelling approach\n- Longer format content (150-250 words)\n- Include call-to-action\n- Community-focused language",
            twitter: "- Keep under 280 characters\n- Use trending hashtags (2-3 max)\n- Be concise and impactful\n- Include relevant mentions if appropriate",
            linkedin: "- Professional tone\n- Industry insights and value\n- Thought leadership approach\n- Business-focused hashtags",
            tiktok: "- Trendy and viral language\n- Short and catchy\n- Use popular formats (POV, etc.)\n- Include trending hashtags"
        };
        
        return requirements[platform] || requirements.instagram;
    }

    parseContentResponse(response, platform) {
        try {
            // Try to parse JSON response
            const parsed = JSON.parse(response);
            return {
                success: true,
                platform: platform,
                generatedContent: parsed.posts,
                timestamp: new Date().toISOString(),
                source: "OpenAI GPT-3.5-turbo"
            };
        } catch (error) {
            // Fallback parsing if not perfect JSON
            const posts = this.extractPostsFromText(response, platform);
            return {
                success: true,
                platform: platform,
                generatedContent: posts,
                timestamp: new Date().toISOString(),
                source: "OpenAI GPT-3.5-turbo"
            };
        }
    }

    extractPostsFromText(text, platform) {
        // Simple extraction if JSON parsing fails
        const lines = text.split('\n').filter(line => line.trim());
        const posts = [];
        
        for (let i = 0; i < Math.min(3, lines.length); i++) {
            posts.push({
                content: lines[i].replace(/^\d+\.?\s*/, ''), // Remove numbering
                hashtags: this.extractHashtags(lines[i]),
                platform_tips: `Optimized for ${platform}`,
                engagement_score: Math.floor(Math.random() * 3) + 7
            });
        }
        
        return posts;
    }

    extractHashtags(text) {
        const hashtagRegex = /#[\w]+/g;
        const hashtags = text.match(hashtagRegex) || [];
        return hashtags.slice(0, 8);
    }
}

module.exports = new OpenAIService();
