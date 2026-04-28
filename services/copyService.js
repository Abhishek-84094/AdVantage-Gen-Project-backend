const { callGroq } = require('./promptService');

const generateCopy = async (prompt, tone = 'Professional') => {
  console.log(`✍️ Generating ad copy with Groq (tone: ${tone})...`);

  const toneInstructions = {
    Professional: 'Use formal, authoritative language that builds trust and credibility.',
    Witty: 'Use clever wordplay, humor, and a light-hearted tone that makes people smile.',
    Urgent: 'Use action-driven language with urgency and scarcity (limited time, act now).',
    Inspirational: 'Use uplifting, motivational language that connects emotionally.',
  };

  const toneGuide = toneInstructions[tone] || toneInstructions['Professional'];

  try {
    const rawText = await callGroq(`You are an expert social media ad copywriter.

Generate ad copy for the following product/idea: "${prompt}"

Tone: ${tone}
Tone Instructions: ${toneGuide}

You MUST return ONLY a valid JSON object with NO markdown, NO backticks, NO extra text.
Just raw JSON exactly like this:
{"headline":"Short punchy headline max 8 words","caption":"Main ad caption 2-3 sentences engaging and on-brand","cta":"Call to action max 4 words","hashtags":["tag1","tag2","tag3","tag4","tag5"]}`);

    // Clean and parse
    const cleaned = rawText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    // Extract JSON if there's extra text around it
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');

    const copy = JSON.parse(jsonMatch[0]);
    console.log('✅ Ad copy generated:', copy.headline);
    return copy;

  } catch (err) {
    console.warn('⚠️ Copy generation failed:', err.message);
    return {
      headline: 'Discover Something Amazing',
      caption: 'Experience the difference with our premium product. Quality you can trust, results you can see.',
      cta: 'Shop Now',
      hashtags: ['product', 'lifestyle', 'quality', 'trending', 'musthave'],
    };
  }
};

module.exports = { generateCopy };