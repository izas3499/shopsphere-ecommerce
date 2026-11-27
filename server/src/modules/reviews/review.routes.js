const express = require('express');

const { protect } = require('../../middlewares/auth.middleware');
const reviewController = require('./review.controller');

const router = express.Router();

router.get('/product/:productId', reviewController.getProductReviews);
router.post('/product/:productId', protect, reviewController.createOrUpdateReview);
router.delete('/:reviewId', protect, reviewController.deleteReview);

module.exports = router;
