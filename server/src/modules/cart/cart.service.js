const mongoose = require('mongoose');

const Cart = require('./cart.model');
const Product = require('../products/product.model');
const { getEffectiveProductPrice } = require('../products/productPricing');
const ApiError = require('../../utils/ApiError');

const productFields = 'name slug price discountPrice images stock brand isActive';

const formatCartResponse = async (cart) => {
  await cart.populate('items.product', productFields);

  const items = cart.items
    .filter((item) => item.product && item.product.isActive)
    .map((item) => {
      const product = item.product;
      const price = getEffectiveProductPrice(product);

      return {
        product,
        quantity: item.quantity,
        price,
        lineTotal: price * item.quantity,
      };
    });

  return {
    items,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.lineTotal, 0),
  };
};

const getOrCreateCart = async (userId) => {
  const existingCart = await Cart.findOne({ user: userId });
  if (existingCart) {
    return existingCart;
  }

  try {
    return await Cart.create({ user: userId, items: [] });
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw error;
    }
    return cart;
  }
};

const validateProductId = (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product id');
  }
};

const validatePositiveQuantity = (quantity) => {
  const parsedQuantity = Number(quantity);
  if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
    throw new ApiError(400, 'Quantity must be an integer of at least 1');
  }
  return parsedQuantity;
};

const getActiveProduct = async (productId) => {
  validateProductId(productId);

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found');
  }
  return product;
};

const getCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return formatCartResponse(cart);
};

const addToCart = async (userId, productId, quantity = 1) => {
  const parsedQuantity = validatePositiveQuantity(quantity);
  const product = await getActiveProduct(productId);
  const cart = await getOrCreateCart(userId);
  const existingItem = cart.items.find((item) => String(item.product) === String(product._id));
  const finalQuantity = parsedQuantity + (existingItem ? existingItem.quantity : 0);

  if (product.stock < finalQuantity) {
    throw new ApiError(400, 'Insufficient stock available');
  }

  if (existingItem) {
    existingItem.quantity = finalQuantity;
  } else {
    cart.items.push({ product: product._id, quantity: parsedQuantity });
  }

  await cart.save();
  return formatCartResponse(cart);
};

const updateCartItem = async (userId, productId, quantity) => {
  validateProductId(productId);
  const cart = await getOrCreateCart(userId);
  const itemIndex = cart.items.findIndex((item) => String(item.product) === String(productId));

  if (Number(quantity) <= 0) {
    if (itemIndex !== -1) {
      cart.items.splice(itemIndex, 1);
      await cart.save();
    }
    return formatCartResponse(cart);
  }

  const parsedQuantity = validatePositiveQuantity(quantity);
  const product = await getActiveProduct(productId);

  if (product.stock < parsedQuantity) {
    throw new ApiError(400, 'Insufficient stock available');
  }
  if (itemIndex === -1) {
    throw new ApiError(404, 'Cart item not found');
  }

  cart.items[itemIndex].quantity = parsedQuantity;
  await cart.save();
  return formatCartResponse(cart);
};

const removeCartItem = async (userId, productId) => {
  validateProductId(productId);
  const cart = await getOrCreateCart(userId);
  const initialLength = cart.items.length;
  cart.items = cart.items.filter((item) => String(item.product) !== String(productId));

  if (cart.items.length !== initialLength) {
    await cart.save();
  }
  return formatCartResponse(cart);
};

const clearCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  await cart.save();
  return formatCartResponse(cart);
};

module.exports = {
  formatCartResponse,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
