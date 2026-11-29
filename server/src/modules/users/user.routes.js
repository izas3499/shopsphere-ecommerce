const express = require('express');

const { protect } = require('../../middlewares/auth.middleware');
const userController = require('./user.controller');

const router = express.Router();

router.use(protect);
router.get('/wishlist', userController.getWishlist);
router.post('/wishlist/:productId', userController.toggleWishlistItem);

module.exports = router;
