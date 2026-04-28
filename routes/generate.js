const express = require('express');
const router = express.Router();
const multer = require('multer');
const { enhancePrompt } = require('../services/promptService');
const { generateImage } = require('../services/imageService');
const { generateCopy } = require('../services/copyService');
const { compositeImage } = require('../services/compositingService');
const Campaign = require('../models/Campaign');

// Multer - store logo in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// POST /api/generate/image
router.post('/image', upload.single('logo'), async (req, res) => {
  try {
    const { prompt, tone = 'Professional' } = req.body;
    const logoBuffer = req.file ? req.file.buffer : null;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    console.log('\n🚀 Starting full generation pipeline...');
    console.log('📝 Prompt:', prompt);
    console.log('🎨 Tone:', tone);
    console.log('🖼️ Logo provided:', !!logoBuffer);

    // Step 1: Enhance prompt
    const enhancedPrompt = await enhancePrompt(prompt);

    // Step 2: Generate image AND copy IN PARALLEL
    console.log('\n⚡ Running image + copy generation in parallel...');
    const [imageBuffer, copy] = await Promise.all([
      generateImage(enhancedPrompt),
      generateCopy(prompt, tone),
    ]);
    console.log('✅ Both image and copy ready!');

    // Step 3: Composite image
    const finalImageBuffer = await compositeImage(imageBuffer, {
      logoBuffer,
      ctaText: copy.cta,
      headline: copy.headline,
    });

    // Step 4: Convert to base64
    const base64Image = finalImageBuffer.toString('base64');
    const imageUrl = `data:image/jpeg;base64,${base64Image}`;

    // Step 5: Save to MongoDB
    let savedCampaign = null;
    try {
      savedCampaign = await Campaign.create({
        prompt,
        enhancedPrompt,
        tone,
        imageUrl,
        copy,
        credits: 1,
      });
      console.log('💾 Campaign saved to MongoDB:', savedCampaign._id);
    } catch (dbError) {
      console.warn('⚠️ Could not save to MongoDB:', dbError.message);
    }

    res.json({
      success: true,
      campaignId: savedCampaign?._id || null,
      originalPrompt: prompt,
      enhancedPrompt,
      imageUrl,
      copy,
    });

  } catch (error) {
    console.error('❌ Pipeline error:', error.message);
    res.status(500).json({
      error: 'Generation failed',
      details: error.message,
    });
  }
});

module.exports = router;