const axios = require('axios');

const generateImage = async (prompt) => {
  console.log('🎨 Generating image via Pollinations AI...');

  // Encode prompt for URL
  const encodedPrompt = encodeURIComponent(prompt);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true`;

  console.log('🔗 Fetching from:', imageUrl);

  const response = await axios({
    method: 'get',
    url: imageUrl,
    responseType: 'arraybuffer',
    timeout: 120000,
  });

  console.log('✅ Image received from Pollinations!');
  return Buffer.from(response.data);
};

module.exports = { generateImage };