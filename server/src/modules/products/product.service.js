const mongoose = require('mongoose');

const Category = require('../categories/category.model');
const Product = require('./product.model');
const ApiError = require('../../utils/ApiError');
const {
  getDiscountedPriceExpression,
  getEffectivePriceExpression,
} = require('./productPricing');

const parseNumberParam = (value, name) => {
  if (value === undefined) {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new ApiError(400, `${name} must be a non-negative number`);
  }
  return parsed;
};

const parsePositiveInteger = (value, name, fallback) => {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new ApiError(400, `${name} must be a positive integer`);
  }
  return parsed;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validateCategory = async (categoryId) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new ApiError(400, 'Invalid category');
  }

  const category = await Category.findById(categoryId).select('_id');
  if (!category) {
    throw new ApiError(400, 'Category not found');
  }
};

const getProducts = async (queryParams) => {
  const {
    search,
    category,
    featured,
    deals,
    onSale,
    sort = 'newest',
  } = queryParams;
  const page = parsePositiveInteger(queryParams.page, 'page', 1);
  const limit = parsePositiveInteger(queryParams.limit, 'limit', 12);
  const minPrice = parseNumberParam(queryParams.minPrice, 'minPrice');
  const maxPrice = parseNumberParam(queryParams.maxPrice, 'maxPrice');

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new ApiError(400, 'minPrice cannot be greater than maxPrice');
  }

  const filter = { isActive: true };
  if (search && String(search).trim()) {
    const expression = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [
      { name: expression },
      { brand: expression },
      { description: expression },
    ];
  }
  if (category) {
    if (!mongoose.isValidObjectId(category)) {
      throw new ApiError(400, 'Invalid category');
    }
    filter.category = new mongoose.Types.ObjectId(category);
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (featured !== undefined) {
    if (featured !== 'true' && featured !== 'false') {
      throw new ApiError(400, 'featured must be true or false');
    }
    filter.isFeatured = featured === 'true';
  }
  if (deals !== undefined && onSale !== undefined && deals !== onSale) {
    throw new ApiError(400, 'deals and onSale filters must match');
  }
  const saleFilter = deals ?? onSale;
  if (saleFilter !== undefined) {
    if (saleFilter !== 'true' && saleFilter !== 'false') {
      throw new ApiError(400, 'deals must be true or false');
    }
    if (saleFilter === 'true') {
      filter.$and = [{
        $or: [
          { isDeal: true },
          { $expr: getDiscountedPriceExpression() },
        ],
      }];
    }
  }

  const sortOptions = {
    price_asc: 'price-asc',
    price_desc: 'price-desc',
    'price-asc': 'price-asc',
    'price-desc': 'price-desc',
    rating: { ratingsAverage: -1, numReviews: -1 },
    newest: { isNewArrival: -1, createdAt: -1 },
    'best-selling': { isBestSeller: -1, soldCount: -1, numReviews: -1, ratingsAverage: -1 },
    popular: { isBestSeller: -1, soldCount: -1, numReviews: -1, ratingsAverage: -1 },
  };
  if (!Object.prototype.hasOwnProperty.call(sortOptions, sort)) {
    throw new ApiError(400, 'Invalid sort option');
  }

  const sortOption = sortOptions[sort];
  const productsQuery = typeof sortOption === 'string'
    ? Product.aggregate([
      { $match: filter },
      {
        $addFields: {
          effectivePrice: getEffectivePriceExpression(),
        },
      },
      { $sort: { effectivePrice: sortOption === 'price-asc' ? 1 : -1, _id: 1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { effectivePrice: 0 } },
    ]).then((products) => Product.populate(products, { path: 'category', select: 'name slug' }))
    : Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit);
  const [products, total] = await Promise.all([
    productsQuery,
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit,
    },
  };
};

const getProductByIdOrSlug = async (identifier) => {
  const product = mongoose.isValidObjectId(identifier)
    ? await Product.findById(identifier).populate('category', 'name slug')
    : await Product.findOne({ slug: identifier }).populate('category', 'name slug');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
};

const createProduct = async (productData) => {
  await validateCategory(productData.category);
  const product = await Product.create(productData);
  return product.populate('category', 'name slug');
};

const updateProduct = async (id, updates) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid product id');
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'category')) {
    await validateCategory(updates.category);
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const updatableFields = [
    'name',
    'description',
    'price',
    'discountPrice',
    'isDeal',
    'isNewArrival',
    'isBestSeller',
    'category',
    'brand',
    'stock',
    'images',
    'ratingsAverage',
    'numReviews',
    'isFeatured',
    'isActive',
  ];
  updatableFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      product[field] = updates[field];
    }
  });

  await product.save();
  return product.populate('category', 'name slug');
};

const deleteProduct = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid product id');
  }

  const product = await Product.findByIdAndDelete(id).populate('category', 'name slug');
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
};

module.exports = {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
