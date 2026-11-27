const mongoose = require('mongoose');

const Product = require('../products/product.model');
const Review = require('./review.model');
const ApiError = require('../../utils/ApiError');

const ensureProductExists = async (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(404, 'Product not found');
  }

  const product = await Product.findById(productId).select('_id');
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
};

const getProductReviews = async (productId) => {
  await ensureProductExists(productId);
  return Review.find({ product: productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
};

const createOrUpdateReview = async (userId, productId, reviewData = {}) => {
  await ensureProductExists(productId);

  let review = await Review.findOne({ product: productId, user: userId });
  if (review) {
    review.rating = reviewData.rating;
    review.comment = reviewData.comment;
    await review.save();
  } else {
    review = await Review.create({
      product: productId,
      user: userId,
      rating: reviewData.rating,
      comment: reviewData.comment,
    });
  }

  return review.populate('user', 'name');
};

const deleteReview = async (reviewId, user) => {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new ApiError(404, 'Review not found');
  }

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  const isOwner = user?._id && review.user.equals(user._id);
  if (!isOwner && user?.role !== 'admin') {
    throw new ApiError(403, 'Not authorized');
  }

  const deletedReview = await Review.findOneAndDelete({ _id: reviewId });
  if (!deletedReview) {
    throw new ApiError(404, 'Review not found');
  }

  return deletedReview;
};

module.exports = {
  getProductReviews,
  createOrUpdateReview,
  deleteReview,
};
