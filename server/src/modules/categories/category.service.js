const Category = require('./category.model');
const ApiError = require('../../utils/ApiError');

const createSlug = (name) => String(name)
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const duplicateCategoryError = (error) => {
  if (error.code === 11000) {
    throw new ApiError(409, 'Category name or slug already exists');
  }
  throw error;
};

const getAllCategories = async () => Category.find().sort({ name: 1 });

const createCategory = async (categoryData) => {
  const name = typeof categoryData.name === 'string' ? categoryData.name.trim() : '';
  const slug = createSlug(name);
  const duplicate = await Category.findOne({ $or: [{ name }, { slug }] });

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
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }

  if (typeof updates.name === 'string') {
    const name = updates.name.trim();
    const slug = createSlug(name);
    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      $or: [{ name }, { slug }],
    });

    if (duplicate) {
      throw new ApiError(409, 'Category name or slug already exists');
    }

    category.name = name;
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'description')) {
    category.description = updates.description;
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

  await category.deleteOne();
  return category;
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
