const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
  prompt: {
    type: String,
    required: true,
  },
  enhancedPrompt: {
    type: String,
  },
  tone: {
    type: String,
    default: 'Professional',
  },
  imageUrl: {
    type: String,
    required: true,
  },
  copy: {
    headline: String,
    caption: String,
    cta: String,
    hashtags: [String],
  },
  credits: {
    type: Number,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Campaign', CampaignSchema);