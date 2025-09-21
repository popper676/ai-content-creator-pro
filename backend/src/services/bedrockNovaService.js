const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

class BedrockNovaProService {
  constructor() {
    this.client = new BedrockRuntimeClient({
      region: process.env.BEDROCK_REGION || process.env.AWS_REGION || 'ap-southeast-1',
      credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY ? {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
      } : undefined
    });

    this.modelId = 'amazon.nova-pro-v1:0';
  }

  async generateLongFormVariations(brandProfile, campaignGoals, platform, variationCount = 5) {
    const prompt = this.buildPrompt(brandProfile, campaignGoals, platform, variationCount);

    const body = {
      messages: [{
        role: 'user',
        content: [{ type: 'text', text: prompt }]
      }],
      max_tokens: 2400,
      temperature: 0.7
    };

    const cmd = new InvokeModelCommand({
      modelId: this.modelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(body)
    });

    const resp = await this.client.send(cmd);
    const parsed = JSON.parse(new TextDecoder().decode(resp.body));

    const text =
      parsed?.content?.[0]?.text ||
      parsed?.outputText ||
      parsed?.results?.[0]?.outputText ||
      JSON.stringify(parsed);

    // Try to extract JSON block
    const json = this.extractJson(text);
    if (!json?.variations?.length) throw new Error('No variations returned by model');

    // Normalize fields to the expected schema
    const normalized = json.variations.map(v => ({
      content_type: v.content_type || v.type || 'Long-form',
      content: v.content || '',
      caption: v.caption || '',
      hashtags: Array.isArray(v.hashtags) ? v.hashtags : [],
      engagement_hook: v.engagement_hook || v.hook || '',
      call_to_action: v.call_to_action || v.cta || '',
      trend_integration_score: typeof v.trend_integration_score === 'number' ? v.trend_integration_score : 9.0,
      platform_optimized: true,
      posting_tips: Array.isArray(v.posting_tips) ? v.posting_tips : [],
      additional_info: v.additional_info || {}
    }));

    return normalized;
  }

  buildPrompt(brand, goals, platform, count) {
    return `
You are Nova Pro. Generate ${count} long-form social media content variations for ${platform}.

Return STRICT JSON only (no prose) in the following shape:
{
  "variations": [
    {
      "content_type": "Story-driven Long-form | Educational & Informative | Behind-the-Scenes Deep Dive | Community & Value-Focused | Trend-Optimized Viral",
      "content": "MULTI-PARAGRAPH long-form post (500-1200 words) with line breaks",
      "caption": "Social caption supporting the post (2-5 lines)",
      "hashtags": ["#Brand", "#Industry", "..."],
      "engagement_hook": "A direct, thoughtful question or prompt",
      "call_to_action": "A practical CTA",
      "posting_tips": ["tip1","tip2","tip3"],
      "additional_info": {
        "best_time_to_post": ["HH:MM","HH:MM","HH:MM"],
        "content_pillars": ["pillar1","pillar2"],
        "engagement_tactics": ["tactic1","tactic2"],
        "cross_platform_adaptations": {
          "instagram": "advice",
          "facebook": "advice",
          "linkedin": "advice",
          "twitter": "advice"
        }
      }
    }
  ]
}

BRAND CONTEXT:
- Company: ${brand.companyName}
- Industry: ${brand.industry}
- Voice: ${brand.brandVoice}
- Target Audience: ${brand.targetAudience}
- Values: ${brand.brandValues}

CAMPAIGN:
- Objective: ${goals.objective}
- Key Message: ${goals.keyMessage}

REQUIREMENTS:
- Each variation must be distinct (tone, structure, angle).
- Use the brand voice. Keep it professional, human, non-generic.
- Include concrete details and practical value.
- Respect ${platform} best practices.
- Absolutely no leading or trailing text outside the JSON.
`;
  }

  extractJson(text) {
    try {
      // If it’s pure JSON
      return JSON.parse(text);
    } catch (_) {
      // Try to find a JSON block inside the text
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start >= 0 && end > start) {
        const slice = text.slice(start, end + 1);
        try { return JSON.parse(slice); } catch {}
      }
    }
    return null;
  }
}

module.exports = new BedrockNovaProService();
