const express = require('express');
const router = express.Router();

/**
 * Generate COMPLETE long-form content (text + caption + metadata)
 * POST /api/content/generate-complete
 * body: { brandProfile, campaignGoals, platform }
 */
router.post('/generate-complete', async (req, res) => {
  try {
    const { brandProfile, campaignGoals, platform } = req.body || {};
    if (!brandProfile || !campaignGoals || !platform) {
      return res.status(400).json({ success: false, error: 'Missing brandProfile, campaignGoals, platform' });
    }

   // const variations = buildLongFormVariations(brandProfile, campaignGoals, platform);
    let variations;
        try {
          variations = await bedrockNovaPro.generateLongFormVariations(brandProfile, campaignGoals, platform);
        } catch (e) {
          variations = buildLongFormVariations(brandProfile, campaignGoals, platform); // fallback
        }
    const analytics = {
      reach_prediction: randomInt(4200, 9800),
      engagement_prediction: +(randomFloat(3.8, 6.2).toFixed(2)),
      viral_score: +(randomFloat(7.4, 9.3).toFixed(1))
    };

    res.json({
      success: true,
      platform,
      content: {
        text: { variations },
        visual: {
          success: true,
          images: {
            original: `https://via.placeholder.com/1080x1080/111827/FFD700?text=${encodeURIComponent(brandProfile.companyName)}+${platform}`,
            thumbnail: `https://via.placeholder.com/300x300/111827/FFD700?text=${encodeURIComponent(platform)}`
          },
          brandAlignment: { overallScore: 8.7 }
        }
      },
      trends: {
        analysis: buildTrendPack(brandProfile.industry),
        integration_score: 9.1
      },
      analytics,
      generation_metadata: {
        generated_at: new Date().toISOString(),
        content_style: 'long_form_multi_paragraph',
        engine: 'offline-rule-based-longform'
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: 'Internal error generating content' });
  }
});

/**
 * Market trend analysis (kept for frontend)
 * POST /api/content/analyze-trends
 */
router.post('/analyze-trends', async (req, res) => {
  try {
    const { industry = 'General', platform = 'all' } = req.body || {};
    res.json({
      success: true,
      industry,
      platform,
      analysis: buildTrendPack(industry),
      generated_at: new Date().toISOString()
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: 'Trend analysis failed' });
  }
});

/* ---------- Helpers ---------- */

function buildLongFormVariations(brand, goals, platform) {
  const brandName = brand.companyName;
  const industry = brand.industry;
  const voice = brand.brandVoice;
  const audience = brand.targetAudience;
  const values = brand.brandValues;
  const keyMsg = goals.keyMessage;

  return [
    // 1) Story-driven Long-form
    pack(
      'Story-driven Long-form',
      `🌟 A moment changed everything for ${brandName}.

Years ago, we noticed something subtle but important in ${industry}: ${audience} were choosing speed over substance—quick fixes over considered quality. That tradeoff didn’t reflect real aspirations. It didn’t reflect yours.

So we built a different path. We started with conversations—thousands of them—listening for patterns that most brands skip. We heard a desire for ${keyMsg}, a request for clarity, and a preference for design that gets out of the way. Then we combined that with a ${voice} approach grounded in ${values}.

Today, ${brandName} is the sum of those conversations. We don’t chase trends—we refine what already works and elevate what truly matters. Every release is pressure-tested with real people, in real routines, for real outcomes. If it doesn’t earn a place in your day, it doesn’t ship.

The result? Products that feel inevitable the first time you use them—like the missing piece you were always meant to have. Not louder. Not busier. Just better, where it counts.

If you’ve been waiting for ${industry} done with craft, care, and purpose, this is your invitation to join us. This is ${brandName}. This is ${keyMsg}.`,
      `We didn’t set out to be the biggest—we set out to be the most useful. If that sounds like your kind of brand, you’re in the right place. ✨`,
      hash(brandName, industry, ['QualityFirst','BuiltForYou','RefineDon’tRush','EveryDetailMatters']),
      `👋 Tell us: what’s one daily frustration in ${industry} you wish brands actually fixed?`,
      `Explore the collection. Bookmark what resonates. Share this with someone who cares about quality.`,
      {
        best_time_to_post: bestTimes(platform),
        content_pillars: ['Origin Story', 'Values in Action', 'Proof via Process', 'Member Wins'],
        engagement_tactics: ['Ask for pain points', 'Invite replies', 'Quote comments next post'],
        cross_platform_adaptations: adviceByPlatform()
      },
      tips()
    ),

    // 2) Educational Deep-dive
    pack(
      'Educational & Informative',
      `📚 A practical guide to choosing well in ${industry}

Most “advice” is noise. Here’s a signal-first checklist you can actually use:
1) Sourcing you can audit: look for brands that publish supplier standards, not slogans.
2) Decisions over declarations: do they explain why a material, ratio, or process was chosen?
3) Iteration cadence: real builders ship improvements; marketers ship adjectives.
4) Honest tradeoffs: nothing is perfect—trust the brand that tells you what they prioritized.
5) Community feedback loop: can you see customer requests reflected in updates within 90 days?

How ${brandName} applies this:
• We maintain a living spec for every product decision and update it publicly.
• We allocate time each week to close the loop with testers from ${audience}.
• We measure success by adoption and retention—not clicks.

Save this checklist. Use it on us. Use it on everyone. Good brands don’t fear scrutiny—they invite it.`,
      `Save this for your next purchase decision. If it helps, pass it forward. 🔖`,
      hash(brandName, industry, ['Buyer’sGuide','TransparentByDesign','SmartDecisions','ThinkLongTerm']),
      `What’s the most overrated “feature” you’ve seen in ${industry}?`,
      `Grab the checklist as a PDF—DM “GUIDE” and we’ll send it.`,
      {
        educational_value: 'High',
        shareability_score: 9.2,
        save_rate_prediction: '18–24%',
        content_series_potential: 'Great as a 4-part carousel series'
      },
      tips()
    ),

    // 3) Behind-the-Scenes Narrative
    pack(
      'Behind-the-Scenes Deep Dive',
      `🎬 What a build day looks like at ${brandName}

05:40 — Lights on, standards first. A short stand-up to align on outcomes, not outputs.
07:10 — Field testing with real users from ${audience}. We watch for friction nobody mentions.
09:30 — Architecture review: if it adds complexity without meaningfully improving ${keyMsg}, it’s out.
12:15 — Founder support hour: every week we call customers, not just dashboards.
14:50 — Sustain check: materials, lifecycle, packaging—does it match our ${values} bar?
17:20 — Change log shipped. Small, honest, continuous. That’s how dependable products happen.

This is the quiet work behind the visible wins. Not hype. Not shortcuts. Just the compounding advantage of showing up with intention—every single day.`,
      `If you like this view, tell us what part you want to see in more detail—lab, sourcing, or support. We’ll film it next. 🎥`,
      hash(brandName, industry, ['CraftOverHype','DailyDiscipline','BuildInPublic','ChangeLog']),
      `Which step would you want every brand in ${industry} to adopt tomorrow?`,
      `Comment your pick. We’ll turn the top answer into next week’s behind-the-scenes post.`,
      {
        authenticity_score: 9.7,
        trust_building_value: 'Very High',
        video_content_opportunity: 'Shot-list included for reels/stories',
        cross_platform_adaptations: adviceByPlatform()
      },
      tips()
    ),

    // 4) Community & Value
    pack(
      'Community & Value-Focused',
      `🤝 The strongest part of ${brandName}? The people using it.

We’ve seen morning routines rebuilt, workflows simplified, and teams rally around higher standards. When community leads, products improve faster—and stay useful longer.

This quarter we:
• Shipped three member-requested refinements within 60 days.
• Open-sourced a small tool the whole ${industry} can use.
• Funded community pilots that proved ${keyMsg} at real-world scale.

If you’ve been shaping this with us, thank you. If you’re new, welcome in—your perspective can become the next improvement we ship.`,
      `Tag someone who raises the bar for everyone around them. They deserve the spotlight. 🌟`,
      hash(brandName, industry, ['CommunityFirst','UsersNotAudiences','RealWorldWins','MemberLed']),
      `What’s one small improvement that would create outsized value for you?`,
      `Drop it below. We log every suggestion and report back once it ships.`,
      {
        community_engagement_score: 9.6,
        ugc_potential: 'High',
        referral_prompt: 'Built-in (tagging/thanks posts)'
      },
      tips()
    ),

    // 5) Trend-Optimized Long-form
    pack(
      'Trend-Optimized Viral',
      `🔥 What’s working right now in ${industry}—and how we apply it responsibly

• Signal > novelty: formats trend, but clarity compounds. We edit until the message survives without effects.
• Pace with purpose: short where it helps, long where it matters. This post is long—because decisions deserve context.
• Proof-in-public: we publish change logs, not just claims. You can track ${keyMsg} as it improves.

At ${brandName}, the “trend” isn’t to chase momentum. It’s to earn it by being relentlessly useful to ${audience}. That’s how you get reach that lasts beyond the week a format peaks.`,
      `If you’re here for durable results over fleeting spikes, you’re our people. Let’s build. 🚀`,
      hash(brandName, industry, ['TrendWithIntegrity','DurableReach','ClarityWins','ProofNotPromises']),
      `Hot take: what common tactic in ${industry} looks big but delivers small?`,
      `Reply with your take. We’ll aggregate the best insights into a community brief.`,
      {
        viral_potential_score: 9.3,
        trend_alignment: 'Current, platform-agnostic',
        best_time_to_post: bestTimes(platform)
      },
      tips()
    )
  ];
}

function pack(type, main, caption, hashtags, hook, cta, additional_info, posting_tips) {
  return {
    content_type: type,
    content: main,
    caption,
    hashtags,
    engagement_hook: hook,
    call_to_action: cta,
    trend_integration_score: +(randomFloat(8.3, 9.6).toFixed(1)),
    platform_optimized: true,
    additional_info,
    posting_tips
  };
}

function hash(brandName, industry, extra = []) {
  const base = [
    `#${brandName.replace(/\s+/g, '')}`,
    `#${industry.replace(/\s+|&/g, '')}`,
    '#Quality',
    '#Innovation'
  ];
  return [...base, ...extra.map(h => `#${h}`)];
}

function bestTimes(platform) {
  const map = {
    instagram: ['11:00', '13:00', '19:00'],
    facebook: ['09:00', '13:00', '15:00'],
    linkedin: ['08:00', '12:00', '18:00'],
    twitter: ['09:00', '12:00', '15:00', '18:00']
  };
  return map[platform] || ['12:00', '18:00'];
}

function tips() {
  return [
    'Lead with a strong first line; earn the scroll.',
    'Break paragraphs for breath; long-form ≠ dense.',
    'Pin comments that model desired replies.',
    'Reply within 2 hours to compound reach.',
    'Repost best community insights within 48 hours.'
  ];
}

function adviceByPlatform() {
  return {
    instagram: 'Carousel or Reel + pinned comment with key takeaway.',
    facebook: 'Long caption + link preview; ask a direct question.',
    linkedin: 'Structured paragraphs; bold lead; data points.',
    twitter: 'Thread with a clear through-line; 1 visual per 2–3 tweets.'
  };
}

function buildTrendPack(industry) {
  const packs = {
    'Food & Beverage': {
      trending_topics: [
        'sustainable sourcing', 'functional ingredients', 'premium experiences',
        'zero-waste packaging', 'local partnerships', 'wellness routines'
      ],
      viral_hashtags: [
        '#SustainableLiving', '#PremiumQuality', '#Wellness', '#LocalFirst',
        '#ZeroWaste', '#MindfulChoices'
      ],
      engagement_drivers: [
        'behind-the-scenes', 'ingredient transparency', 'member recipes',
        'routine building', 'before/after narratives'
      ]
    },
    Technology: {
      trending_topics: [
        'AI in the real world', 'privacy by design', 'useful automation',
        'performance over features', 'developer experience', 'sustainable compute'
      ],
      viral_hashtags: ['#AI', '#BuildInPublic', '#DevEx', '#Privacy', '#Performance'],
      engagement_drivers: ['change logs', 'benchmarks', 'open roadmaps', 'community RFCs']
    }
  };
  return packs[industry] || packs.Technology;
}

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomFloat(min, max) { return Math.random() * (max - min) + min; }

module.exports = router;
