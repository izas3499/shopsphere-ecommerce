const mongoose = require('mongoose');

const User = require('./user.model');
const Product = require('../products/product.model');
const ApiError = require('../../utils/ApiError');

const populateWishlist = (user) => user.populate({
  path: 'wishlist',
  match: { isActive: true },
  populate: { path: 'category', select: 'name slug' },
});

const getWishlist = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await populateWishlist(user);
  return user.wishlist;
};

const toggleWishlistItem = async (userId, productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product id');
  }

  const [user, product] = await Promise.all([
    User.findById(userId),
    Product.findOne({ _id: productId, isActive: true }).select('_id'),
  ]);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const wishlist = user.wishlist || [];
  const existingIndex = wishlist.findIndex((item) => item.equals(product._id));
  if (existingIndex >= 0) {
    wishlist.splice(existingIndex, 1);
  } else {
    wishlist.push(product._id);
  }
  user.wishlist = wishlist;
  await user.save();

  await populateWishlist(user);
  return user.wishlist;
};

module.exports = {
  getWishlist,
  toggleWishlistItem,
};
