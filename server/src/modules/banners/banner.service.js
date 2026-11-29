const mongoose = require('mongoose');

const Banner = require('./banner.model');
const ApiError = require('../../utils/ApiError');

const bannerFields = [
  'badge',
  'title',
  'subtitle',
  'imageUrl',
  'ctaText',
  'ctaLink',
  'order',
  'isActive',
];

const pickBannerFields = (data) => {
  const source = data && typeof data === 'object' ? data : {};
  return bannerFields.reduce((fields, field) => {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      fields[field] = source[field];
    }
    return fields;
  }, {});
};

const throwInvalidBannerError = (error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    throw new ApiError(400, error.message);
  }
  throw error;
};

const getActiveBanners = async () => Banner.find({ isActive: true })
  .sort({ order: 1, createdAt: -1 });

const getAllBanners = async () => Banner.find()
  .sort({ order: 1, createdAt: -1 });

const createBanner = async (bannerData) => {
  try {
    return await Banner.create(pickBannerFields(bannerData));
  } catch (error) {
    throwInvalidBannerError(error);
  }
};

const updateBanner = async (id, updates) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid banner id');
  }

  const banner = await Banner.findById(id);
  if (!banner) {
    throw new ApiError(404, 'Banner not found');
  }

  Object.assign(banner, pickBannerFields(updates));
  try {
    await banner.save();
    return banner;
  } catch (error) {
    throwInvalidBannerError(error);
  }
};

const deleteBanner = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid banner id');
  }

  const banner = await Banner.findByIdAndDelete(id);
  if (!banner) {
    throw new ApiError(404, 'Banner not found');
  }
  return banner;
};

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
