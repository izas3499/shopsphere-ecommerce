const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  badge: {
    type: String,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  subtitle: {
    type: String,
    trim: true,
  },
  imageUrl: {
    type: String,
    required: true,
    trim: true,
  },
  ctaText: {
    type: String,
    default: 'Shop Now',
    trim: true,
  },
  ctaLink: {
    type: String,
    default: '/products',
    trim: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

module.exports = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);
