const cleanCategoryName = (value) => String(value || '')
  .normalize('NFKC')
  .trim()
  .replace(/\s+/g, ' ');

const normalizeCategoryName = (value) => cleanCategoryName(value).toLowerCase();

module.exports = { cleanCategoryName, normalizeCategoryName };
