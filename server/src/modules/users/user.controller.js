const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const userService = require('./user.service');

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await userService.getWishlist(req.user._id);
  res.status(200).json(new ApiResponse(200, { wishlist }, 'Wishlist retrieved successfully'));
});

const toggleWishlistItem = asyncHandler(async (req, res) => {
  const wishlist = await userService.toggleWishlistItem(req.user._id, req.params.productId);
  res.status(200).json(new ApiResponse(200, { wishlist }, 'Wishlist updated successfully'));
});

module.exports = {
  getWishlist,
  toggleWishlistItem,
};
