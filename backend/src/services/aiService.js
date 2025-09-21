const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

class AIContentService {
  constructor() {
    this.bedrockClient = new BedrockRuntimeClient({ 
      region: process.env.AWS_REGION || 'us-east-1' 
    });
  }

  async generateSocialMediaPost(prompt, platform, tone = 'engaging') {
    const modelId = 'anthropic.claude-3-sonnet-20240229-v1:0';
    
    const systemPrompt = `You are an expert social media content creator. Generate ${platform} posts that are ${tone}, engaging, and optimized for maximum reach. Include relevant hashtags and call-to-actions.`;
    
    const input = {
      modelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
    })
    };

    try {
      const command = new InvokeModelCommand(input);
      const response = await this.bedrockClient.send(command);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));
      return responseBody.content[0].text;
    } catch (error) {
      console.error('AI Content Generation Error:', error);
      throw error;
    }
  }

  async generateCaptions(imageDescription, platform) {
    const prompt = `Create engaging captions for a ${platform} post featuring: ${imageDescription}. Make it compelling and include relevant hashtags.`;
    return await this.generateSocialMediaPost(prompt, platform);
  }

  async analyzeTrends(industry, targetAudience) {
    const prompt = `Analyze current social media trends for ${industry} targeting ${targetAudience}. Provide 5 content ideas with explanations.`;
    return await this.generateSocialMediaPost(prompt, 'general', 'analytical');
  }
}

module.exports = new AIContentService();
