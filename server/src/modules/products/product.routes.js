const express = require('express');

const { protect, authorizeRoles } = require('../../middlewares/auth.middleware');
const uploadSingleImage = require('../../middlewares/upload.middleware');
const productController = require('./product.controller');

const router = express.Router();
const adminOnly = [protect, authorizeRoles('admin')];

router.get('/', productController.getProducts);
router.get('/:idOrSlug', productController.getProductByIdOrSlug);
router.post('/upload-image', ...adminOnly, uploadSingleImage, productController.uploadProductImage);
router.post('/', ...adminOnly, productController.createProduct);
router.put('/:id', ...adminOnly, productController.updateProduct);
router.delete('/:id', ...adminOnly, productController.deleteProduct);

module.exports = router;
