const Groq = require('groq-sdk');

const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is missing from .env file');
  }
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
};

const callGroq = async (prompt) => {
  const groq = getGroqClient();

  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    max_tokens: 1000,
  });

  return completion.choices[0].message.content;
};

const enhancePrompt = async (userPrompt) => {
  console.log('✍️ Enhancing prompt with Groq...');
  try {
    const text = await callGroq(`You are an expert at writing prompts for AI image generators.

Take the user's simple idea and rewrite it into a highly detailed, vivid, 
and descriptive image generation prompt.

Rules:
- Add lighting details (e.g., "golden hour lighting", "soft studio light")
- Add style details (e.g., "photorealistic", "cinematic", "4K")  
- Add composition details (e.g., "centered subject", "shallow depth of field")
- Keep it under 200 words
- Return ONLY the enhanced prompt, nothing else

User's idea: "${userPrompt}"`);

    console.log('✅ Prompt enhanced successfully');
    return text.trim();
  } catch (err) {
    console.warn('⚠️ Groq failed, using original prompt:', err.message);
    return userPrompt;
  }
};

module.exports = { enhancePrompt, callGroq };