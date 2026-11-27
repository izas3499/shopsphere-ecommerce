const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const reviewService = require('./review.service');

const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewService.getProductReviews(req.params.productId);
  res.status(200).json(new ApiResponse(200, { reviews }, 'Reviews retrieved successfully'));
});

const createOrUpdateReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createOrUpdateReview(
    req.user._id,
    req.params.productId,
    req.body,
  );
  res.status(200).json(new ApiResponse(200, { review }, 'Review submitted successfully'));
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await reviewService.deleteReview(req.params.reviewId, req.user);
  res.status(200).json(new ApiResponse(200, { review }, 'Review deleted successfully'));
});

module.exports = {
  getProductReviews,
  createOrUpdateReview,
  deleteReview,
};
