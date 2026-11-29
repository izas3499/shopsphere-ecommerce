const crypto = require('crypto');
const mongoose = require('mongoose');
const slugify = require('../../utils/slugify');

const imageSchema = new mongoose.Schema({
  url: { type: String },
  public_id: { type: String },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  discountPrice: {
    type: Number,
    min: 0,
  },
  soldCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  isDeal: {
    type: Boolean,
    default: false,
  },
  isNewArrival: {
    type: Boolean,
    default: false,
  },
  isBestSeller: {
    type: Boolean,
    default: false,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
    index: true,
  },
  brand: {
    type: String,
    trim: true,
    default: '',
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  images: {
    type: [imageSchema],
    default: [],
  },
  ratingsAverage: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  numReviews: {
    type: Number,
    default: 0,
    min: 0,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', brand: 'text' });

productSchema.pre('validate', async function () {
  if (this.discountPrice != null && this.discountPrice >= this.price) {
    this.invalidate('discountPrice', 'Discount price must be less than regular price');
  }

  if (!this.isModified('name') && this.slug) {
    return;
  }

  const baseSlug = slugify(this.name || '');
  const existingProduct = await this.constructor.findOne({
    slug: baseSlug,
    _id: { $ne: this._id },
  }).select('_id');

  this.slug = existingProduct
    ? `${baseSlug}-${crypto.randomBytes(3).toString('hex')}`
    : baseSlug;
});

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
