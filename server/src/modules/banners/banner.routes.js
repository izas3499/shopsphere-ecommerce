const express = require('express');

const { protect, authorizeRoles } = require('../../middlewares/auth.middleware');
const bannerController = require('./banner.controller');

const router = express.Router();
const adminOnly = [protect, authorizeRoles('admin')];

router.get('/', bannerController.getActiveBanners);
router.get('/admin', ...adminOnly, bannerController.getAllBanners);
router.post('/', ...adminOnly, bannerController.createBanner);
router.put('/:id', ...adminOnly, bannerController.updateBanner);
router.delete('/:id', ...adminOnly, bannerController.deleteBanner);

module.exports = router;
