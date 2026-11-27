const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const cloudinary = require('../../config/cloudinary');
const productService = require('./product.service');

const uploadProductImage = asyncHandler(async (req, res) => {
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: 'shopsphere/products' },
      (error, uploadedImage) => {
        if (error) {
          reject(error);
          return;
        }

        if (!uploadedImage?.secure_url || !uploadedImage.public_id) {
          reject(new Error('Cloudinary returned an incomplete image upload response.'));
          return;
        }

        resolve(uploadedImage);
      },
    ).end(req.file.buffer);
  });

  res.status(200).json(new ApiResponse(200, {
    url: result.secure_url,
    publicId: result.public_id,
  }, 'Image uploaded successfully'));
});

const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getProducts(req.query);
  res.status(200).json(new ApiResponse(200, result, 'Products retrieved successfully'));
});

const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductByIdOrSlug(req.params.idOrSlug);
  res.status(200).json(new ApiResponse(200, { product }, 'Product retrieved successfully'));
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json(new ApiResponse(201, { product }, 'Product created successfully'));
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, { product }, 'Product updated successfully'));
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await productService.deleteProduct(req.params.id);
  res.status(200).json(new ApiResponse(200, { product }, 'Product deleted successfully'));
});

module.exports = {
  uploadProductImage,
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
