const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const bannerService = require('./banner.service');

const getActiveBanners = asyncHandler(async (req, res) => {
  const banners = await bannerService.getActiveBanners();
  res.status(200).json(new ApiResponse(200, { banners }, 'Banners retrieved successfully'));
});

const getAllBanners = asyncHandler(async (req, res) => {
  const banners = await bannerService.getAllBanners();
  res.status(200).json(new ApiResponse(200, { banners }, 'Banners retrieved successfully'));
});

const createBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.createBanner(req.body);
  res.status(201).json(new ApiResponse(201, { banner }, 'Banner created successfully'));
});

const updateBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.updateBanner(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, { banner }, 'Banner updated successfully'));
});

const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await bannerService.deleteBanner(req.params.id);
  res.status(200).json(new ApiResponse(200, { banner }, 'Banner deleted successfully'));
});

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
