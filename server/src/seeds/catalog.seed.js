require('dotenv').config();

const mongoose = require('mongoose');
const Category = require('../modules/categories/category.model');
const Product = require('../modules/products/product.model');
const slugify = require('../utils/slugify');
const { cleanCategoryName, normalizeCategoryName } = require('../modules/categories/category.utils');

const categories = [
  { name: 'Electronics', description: 'Everyday technology, audio, and smart devices.' },
  { name: 'Fashion', description: 'Comfortable clothing and accessories for every day.' },
  { name: 'Home & Kitchen', description: 'Useful essentials for a more comfortable home.' },
  { name: 'Books & Stationery', description: 'Books and practical tools for learning and work.' },
];

const products = [
  {
    name: 'Wireless Bluetooth Earbuds',
    description: 'Compact wireless earbuds with clear sound, touch controls, and a charging case.',
    price: 2499,
    discountPrice: 1999,
    brand: 'SoundNest',
    stock: 84,
    ratingsAverage: 4.4,
    numReviews: 126,
    isFeatured: true,
    categoryName: 'Electronics',
    image: 'photo-1606220945770-b5b6c2c55bf1',
  },
  {
    name: 'Smartphone 5G 128GB',
    description: 'A vibrant 6.5-inch display, dependable all-day battery, and 5G connectivity.',
    price: 24999,
    discountPrice: 22999,
    brand: 'Astra Mobile',
    stock: 35,
    ratingsAverage: 4.5,
    numReviews: 208,
    isFeatured: true,
    categoryName: 'Electronics',
    image: 'photo-1511707171634-5f897ff02aa9',
  },
  {
    name: 'Portable Bluetooth Speaker',
    description: 'A portable speaker with rich audio, simple pairing, and a splash-resistant design.',
    price: 3499,
    brand: 'SoundNest',
    stock: 57,
    ratingsAverage: 4.2,
    numReviews: 74,
    categoryName: 'Electronics',
    image: 'photo-1608043152269-423dbba4e7e1',
  },
  {
    name: 'Fitness Smartwatch',
    description: 'Track daily activity, workouts, and notifications with a bright color display.',
    price: 4999,
    discountPrice: 4299,
    brand: 'Astra Wear',
    stock: 42,
    ratingsAverage: 4.1,
    numReviews: 91,
    categoryName: 'Electronics',
    image: 'photo-1523275335684-37898b6baf30',
  },
  {
    name: 'Classic Cotton Kurta',
    description: 'A breathable cotton kurta with a clean finish for casual and festive occasions.',
    price: 1499,
    brand: 'IndiWeave',
    stock: 63,
    ratingsAverage: 4.3,
    numReviews: 58,
    isFeatured: true,
    categoryName: 'Fashion',
    image: 'photo-1597983073493-88cd35cf93b0',
  },
  {
    name: 'Everyday Running Shoes',
    description: 'Lightweight cushioned shoes designed for daily walks, training, and commuting.',
    price: 3299,
    discountPrice: 2799,
    brand: 'Stride',
    stock: 48,
    ratingsAverage: 4.2,
    numReviews: 112,
    categoryName: 'Fashion',
    image: 'photo-1542291026-7eec264c27ff',
  },
  {
    name: 'Canvas Laptop Backpack',
    description: 'A durable everyday backpack with a padded laptop sleeve and multiple pockets.',
    price: 1899,
    brand: 'UrbanTrail',
    stock: 71,
    ratingsAverage: 4.0,
    numReviews: 44,
    categoryName: 'Fashion',
    image: 'photo-1553062407-98eeb64c6a62',
  },
  {
    name: 'Stainless Steel Cookware Set',
    description: 'A versatile cookware set for everyday Indian cooking, suitable for gas stoves.',
    price: 4999,
    discountPrice: 4499,
    brand: 'KitchenCraft',
    stock: 26,
    ratingsAverage: 4.5,
    numReviews: 88,
    isFeatured: true,
    categoryName: 'Home & Kitchen',
    image: 'photo-1584990347449-a9a3f19e9a5c',
  },
  {
    name: 'Ceramic Table Lamp',
    description: 'A warm accent lamp with a ceramic base and a soft fabric shade for bedrooms.',
    price: 2299,
    brand: 'Casa Living',
    stock: 31,
    ratingsAverage: 4.1,
    numReviews: 37,
    categoryName: 'Home & Kitchen',
    image: 'photo-1507473885765-e6ed057f782c',
  },
  {
    name: 'Cotton Bedsheet Set',
    description: 'A soft double bedsheet set with two matching pillow covers.',
    price: 1799,
    brand: 'Casa Living',
    stock: 54,
    ratingsAverage: 4.3,
    numReviews: 66,
    categoryName: 'Home & Kitchen',
    image: 'photo-1631049307264-da0ec9d70304',
  },
  {
    name: 'The Indian Kitchen: A Home Cookbook',
    description: 'A practical cookbook with approachable recipes and ideas for everyday meals.',
    price: 699,
    brand: 'PaperTrail',
    stock: 92,
    ratingsAverage: 4.6,
    numReviews: 143,
    categoryName: 'Books & Stationery',
    image: 'photo-1544947950-fa07a98d237f',
  },
  {
    name: 'Premium Fountain Pen Gift Set',
    description: 'A polished fountain pen with a presentation box, refill, and writing accessories.',
    price: 49999,
    brand: 'WriteWell',
    stock: 12,
    ratingsAverage: 4.7,
    numReviews: 29,
    isFeatured: true,
    categoryName: 'Books & Stationery',
    image: 'photo-1583485088034-697b5bc54ccd',
  },
].map(({ categoryName, image, ...product }) => ({
  ...product,
  images: [{
    url: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=80`,
    public_id: `catalog/${image}`,
  }],
  categoryName,
}));

const seedCatalog = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  const categoriesByName = new Map();
  for (const category of categories) {
    const name = cleanCategoryName(category.name);
    const slug = slugify(name);
    const existing = await Category.findOne({
      $or: [{ slug }, { name: normalizeCategoryName(name) }],
    }).collation({ locale: 'en', strength: 2 }).select('_id');
    const categoryFilter = existing ? { _id: existing._id } : { slug };

    await Category.updateOne(categoryFilter, {
      $set: { ...category, name, slug },
    }, { upsert: true, runValidators: true });

    const savedCategory = await Category.findOne({ slug }).select('_id');
    if (!savedCategory) {
      throw new Error(`Failed to upsert category "${name}".`);
    }
    categoriesByName.set(normalizeCategoryName(name), savedCategory._id);
  }

  const productDocuments = products.map(({ categoryName, ...product }) => {
    const category = categoriesByName.get(normalizeCategoryName(categoryName));
    if (!category) throw new Error(`Missing seeded category "${categoryName}".`);
    return { ...product, category, slug: slugify(product.name) };
  });
  for (const product of productDocuments) {
    const existing = await Product.findOne({
      $or: [{ slug: product.slug }, { name: product.name }],
    }).collation({ locale: 'en', strength: 2 }).select('_id');
    const productFilter = existing ? { _id: existing._id } : { slug: product.slug };

    await Product.updateOne(productFilter, {
      $set: product,
    }, { upsert: true, runValidators: true });
  }

  console.log(`Catalog seeded: ${categories.length} categories, ${productDocuments.length} products.`);
};

seedCatalog()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Catalog seed failed:', error);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
