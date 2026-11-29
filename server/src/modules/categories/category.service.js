const Category = require('./category.model');
const Product = require('../products/product.model');
const ApiError = require('../../utils/ApiError');
const slugify = require('../../utils/slugify');
const { cleanCategoryName, normalizeCategoryName } = require('./category.utils');

const duplicateCategoryError = (error) => {
  if (error.code === 11000) {
    throw new ApiError(409, 'Category name or slug already exists');
  }
  throw error;
};

const findDuplicateCategory = async (name, slug, excludeId) => {
  const filter = {
    $or: [
      { name: normalizeCategoryName(name) },
      { slug },
    ],
  };
  if (excludeId) filter._id = { $ne: excludeId };

  return Category.findOne(filter).collation({ locale: 'en', strength: 2 });
};

const getAllCategories = async () => Category.find().sort({ name: 1 });

const createCategory = async (categoryData) => {
  if (!categoryData || typeof categoryData !== 'object' || Array.isArray(categoryData)) {
    throw new ApiError(400, 'Category details are required');
  }

  const name = typeof categoryData.name === 'string' ? cleanCategoryName(categoryData.name) : '';
  const slug = slugify(name);
  if (!name || !slug) {
    throw new ApiError(400, 'A valid category name is required');
  }

  const duplicate = await findDuplicateCategory(name, slug);

  if (duplicate) {
    throw new ApiError(409, 'Category name or slug already exists');
  }

  try {
    return await Category.create({ ...categoryData, name });
  } catch (error) {
    duplicateCategoryError(error);
  }
};

const updateCategory = async (id, updates) => {
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    throw new ApiError(400, 'Category updates are required');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  if (typeof updates.name === 'string') {
    const name = cleanCategoryName(updates.name);
    const slug = slugify(name);
    if (!name || !slug) {
      throw new ApiError(400, 'A valid category name is required');
    }

    const duplicate = await findDuplicateCategory(name, slug, category._id);

    if (duplicate) {
      throw new ApiError(409, 'Category name or slug already exists');
    }

    category.name = name;
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'description')) {
    category.description = updates.description;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'icon')) {
    category.icon = updates.icon;
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'isActive')) {
    category.isActive = updates.isActive;
  }

  try {
    return await category.save();
  } catch (error) {
    duplicateCategoryError(error);
  }
};

const deleteCategory = async (id) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  const productsInCategory = await Product.countDocuments({ category: category._id });
  if (productsInCategory > 0) {
    throw new ApiError(409, "Move or delete this category's products before deleting the category");
  }

  await category.deleteOne();
  return category;
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
