const slugify = (value) => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

module.exports = slugify;
