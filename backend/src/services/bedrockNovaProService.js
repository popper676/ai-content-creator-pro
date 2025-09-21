'use strict';

const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

class BedrockNovaProService {
  constructor() {
    const region = process.env.BEDROCK_REGION || process.env.AWS_REGION || 'us-east-1';
    this.client = new BedrockRuntimeClient({ region });
    this.novaProModelId = process.env.BEDROCK_NOVA_PRO_MODEL_ID || 'amazon.nova-pro-v1:0';
    this.inferenceProfileId = process.env.BEDROCK_INFERENCE_PROFILE_ID || process.env.INFERENCE_PROFILE_ID;
    this.haikuModelId = process.env.BEDROCK_HAIKU_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0';
  }

  buildPrompt(brandProfile, campaignGoals, platform) {
    const bp = JSON.stringify(brandProfile || {});
    const cg = JSON.stringify(campaignGoals || {});
    return (
      'You are an elite social media strategist and copywriter. Generate high-quality, natural, human-like content (avoid robotic tone) tailored to the given brand profile, campaign goals, and platform.\n' +
      'Return STRICTLY and ONLY valid JSON with the following schema (no extra text):\n' +
      '{\n' +
      '  "variations": [\n' +
      '    {\n' +
      '      "content": string,\n' +
      '      "caption": string,\n' +
      '      "hashtags": string[],\n' +
      '      "call_to_action": string,\n' +
      '      "engagement_hook": string,\n' +
      '      "additional_info": {\n' +
      '        "best_time_to_post": string[],\n' +
      '        "content_pillars": string[],\n' +
      '        "engagement_tactics": string[],\n' +
      '        "cross_platform_adaptations": { "instagram": string, "facebook": string, "linkedin": string, "twitter": string }\n' +
      '      },\n' +
      '      "posting_tips": string[]\n' +
      '    }\n' +
      '  ]\n' +
      '}\n' +
      `Platform: ${platform}. \n` +
      `BrandProfile: ${bp}. \n` +
      `CampaignGoals: ${cg}. \n` +
      'Write 5 distinct, long-form, engaging, non-repetitive variations optimized for this platform. Use natural language, avoid templates and repetition.'
    );
  }

  async generateLongFormVariations(brandProfile, campaignGoals, platform) {
    const prompt = this.buildPrompt(brandProfile, campaignGoals, platform);

    // Try Nova Pro via inference profile (required for Nova models)
    try {
      const text = await this.invokeNovaPro(prompt);
      const json = this.extractJson(text);
      if (json && Array.isArray(json.variations)) {
        return json.variations;
      }
      throw new Error('Nova Pro returned non-JSON or missing variations');
    } catch (err) {
      // Fallback to Claude 3 Haiku (on-demand)
      try {
        const text = await this.invokeClaudeHaiku(prompt);
        const json = this.extractJson(text);
        if (json && Array.isArray(json.variations)) {
          return json.variations;
        }
        throw new Error('Claude Haiku returned non-JSON or missing variations');
      } catch (fallbackErr) {
        // Final fallback: rule-based generation so the app keeps working
        return this.buildRuleBasedVariations(brandProfile, campaignGoals, platform);
      }
    }
  }

  async invokeNovaPro(prompt) {
    const body = {
      messages: [
        { role: 'user', content: [{ text: prompt }] }
      ],
      system: [
        { text: 'You write like a top-tier human social media strategist. Output only valid JSON as requested.' }
      ],
      inferenceConfig: {
        maxTokens: 2200,
        temperature: 0.9,
        topP: 0.95
      }
    };

    const input = {
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(body)
    };

    if (this.inferenceProfileId) {
      input.inferenceProfileId = this.inferenceProfileId;
    } else {
      // Nova Pro requires an inference profile. Without it, most accounts will fail.
      input.modelId = this.novaProModelId;
    }

    const command = new InvokeModelCommand(input);
    const response = await this.client.send(command);
    const decoded = new TextDecoder('utf-8').decode(response.body);
    const parsed = JSON.parse(decoded);

    // Nova response shape
    const text = parsed?.output?.message?.content?.[0]?.text
      || parsed?.outputText
      || decoded;
    return text;
  }

  async invokeClaudeHaiku(prompt) {
    const body = {
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 2200,
      temperature: 0.8,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt }
          ]
        }
      ]
    };

    const command = new InvokeModelCommand({
      modelId: this.haikuModelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(body)
    });

    const response = await this.client.send(command);
    const decoded = new TextDecoder('utf-8').decode(response.body);
    const parsed = JSON.parse(decoded);
    const text = parsed?.content?.[0]?.text || parsed?.outputText || decoded;
    return text;
  }

  extractJson(text) {
    if (!text) return null;
    // Try direct JSON parse first
    try {
      const direct = JSON.parse(text);
      return direct;
    } catch (_) {}

    // Try to find a JSON block within the text
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      const candidate = text.slice(start, end + 1);
      try {
        return JSON.parse(candidate);
      } catch (_) {}
    }
    // Try code fence ```json ... ```
    const fenceMatch = text.match(/```json[\s\S]*?```/i);
    if (fenceMatch) {
      const inner = fenceMatch[0].replace(/```json/i, '').replace(/```/g, '').trim();
      try {
        return JSON.parse(inner);
      } catch (_) {}
    }
    return null;
  }

  buildRuleBasedVariations(brandProfile = {}, campaignGoals = {}, platform = 'instagram') {
    const company = brandProfile.companyName || 'Your Brand';
    const industry = brandProfile.industry || 'your industry';
    const voice = brandProfile.brandVoice || 'friendly';
    const audience = brandProfile.targetAudience || 'your audience';
    const values = brandProfile.brandValues || 'quality, innovation, community';
    const keyMsg = campaignGoals.keyMessage || 'our core promise';

    const base = (style) => ({
      content: `${style} content about ${company} in ${industry}, written for ${audience}. Key message: ${keyMsg}. Voice: ${voice}. Values: ${values}.` ,
      caption: `${company} — ${keyMsg}.`,
      hashtags: [
        `#${company.replace(/\s+/g, '')}`,
        `#${industry.replace(/\s+/g, '')}`,
        '#Quality',
        '#Innovation',
        '#Community'
      ],
      call_to_action: 'Tell us your thoughts below and share with a friend!',
      engagement_hook: 'What resonates most with you?'
    });

    const variations = [
      base('Story-driven'),
      base('Educational'),
      base('Behind-the-scenes'),
      base('Community-first'),
      base('Trend-optimized')
    ].map(v => ({
      ...v,
      additional_info: {
        best_time_to_post: ['12:00', '18:00', '20:00'],
        content_pillars: ['Education', 'Story', 'Community', 'Innovation'],
        engagement_tactics: ['Ask a question', 'Encourage shares', 'Use carousels'],
        cross_platform_adaptations: {
          instagram: 'Use carousel with bold hooks',
          facebook: 'Longer narrative, add community angle',
          linkedin: 'Professional tone with insights',
          twitter: 'Thread with key takeaways'
        }
      },
      posting_tips: [
        `Optimize for ${platform} formatting`,
        'Reply to comments quickly',
        'Include 1 strong CTA',
        'Keep visuals on-brand'
      ]
    }));

    return variations;
  }
}

module.exports = new BedrockNovaProService();


