const sharp = require('sharp');

const compositeImage = async (imageBuffer, options = {}) => {
  const {
    logoBuffer = null,
    ctaText = 'Shop Now',
    headline = '',
  } = options;

  console.log('🖼️ Starting image compositing...');

  // Get image dimensions first
  const metadata = await sharp(imageBuffer).metadata();
  const width = metadata.width || 1024;
  const height = metadata.height || 1024;

  console.log(`📐 Image size: ${width}x${height}`);

  // Build list of overlays
  const composites = [];

  // ① Dark gradient overlay at bottom (makes text readable)
  const gradientSvg = `
    <svg width="${width}" height="${height}">
      <defs>
        <linearGradient id="grad" x1="0%" y1="60%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:black;stop-opacity:0" />
          <stop offset="100%" style="stop-color:black;stop-opacity:0.75" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grad)" />
    </svg>`;

  composites.push({
    input: Buffer.from(gradientSvg),
    top: 0,
    left: 0,
  });

  // ② Headline text overlay (bottom of image)
  if (headline) {
    const safeHeadline = headline.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const headlineSvg = `
      <svg width="${width}" height="${height}">
        <text
          x="${width / 2}"
          y="${height - 90}"
          font-family="Arial, sans-serif"
          font-size="${Math.floor(width * 0.045)}"
          font-weight="bold"
          fill="white"
          text-anchor="middle"
          dominant-baseline="middle"
        >${safeHeadline}</text>
      </svg>`;

    composites.push({
      input: Buffer.from(headlineSvg),
      top: 0,
      left: 0,
    });
  }

  // ③ CTA Button (bottom center)
  const btnWidth = 200;
  const btnHeight = 50;
  const btnX = Math.floor((width - btnWidth) / 2);
  const btnY = height - 60;

  const ctaSafe = ctaText.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ctaSvg = `
    <svg width="${width}" height="${height}">
      <rect
        x="${btnX}" y="${btnY}"
        width="${btnWidth}" height="${btnHeight}"
        rx="25" ry="25"
        fill="#FF6B35"
      />
      <text
        x="${btnX + btnWidth / 2}"
        y="${btnY + btnHeight / 2 + 1}"
        font-family="Arial, sans-serif"
        font-size="18"
        font-weight="bold"
        fill="white"
        text-anchor="middle"
        dominant-baseline="middle"
      >${ctaSafe}</text>
    </svg>`;

  composites.push({
    input: Buffer.from(ctaSvg),
    top: 0,
    left: 0,
  });

  // ④ Logo overlay (top-right corner) - only if logo provided
  if (logoBuffer) {
    try {
      const logoSize = Math.floor(width * 0.12);
      const resizedLogo = await sharp(logoBuffer)
        .resize(logoSize, logoSize, { fit: 'inside' })
        .png()
        .toBuffer();

      composites.push({
        input: resizedLogo,
        top: 20,
        left: width - logoSize - 20,
      });

      console.log('✅ Logo overlaid successfully');
    } catch (err) {
      console.warn('⚠️ Logo overlay failed, skipping:', err.message);
    }
  }

  // Apply all composites at once
  const finalBuffer = await sharp(imageBuffer)
    .composite(composites)
    .jpeg({ quality: 90 })
    .toBuffer();

  console.log('✅ Compositing complete!');
  return finalBuffer;
};

module.exports = { compositeImage };