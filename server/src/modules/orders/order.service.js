const mongoose = require('mongoose');

const Cart = require('../cart/cart.model');
const Order = require('./order.model');
const Product = require('../products/product.model');
const { getEffectiveProductPrice } = require('../products/productPricing');
const ApiError = require('../../utils/ApiError');

const createOrderFromCart = async (
  userId,
  { shippingAddress, paymentMethod = 'COD' } = {},
) => {
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: userId })
        .session(session)
        .populate('items.product', 'name price discountPrice images stock isActive');

      if (!cart || cart.items.length === 0) {
        throw new ApiError(400, 'Cart is empty');
      }

      const orderItems = cart.items.map((item) => {
        const product = item.product;
        if (!product || !product.isActive) {
          throw new ApiError(400, 'A product in your cart is no longer available');
        }
        if (product.stock < item.quantity) {
          throw new ApiError(400, `Insufficient stock available for ${product.name}`);
        }

        return {
          product: product._id,
          name: product.name,
          image: product.images?.[0]?.url || '',
          price: getEffectiveProductPrice(product),
          quantity: item.quantity,
        };
      });

      const itemsPrice = orderItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      );
      const shippingPrice = itemsPrice >= 499 ? 0 : 49;
      const totalPrice = itemsPrice + shippingPrice;

      const [createdOrder] = await Order.create([{
        user: userId,
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        totalPrice,
      }], { session });
      order = createdOrder;

      for (const item of cart.items) {
        const result = await Product.updateOne(
          { _id: item.product._id, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity, soldCount: item.quantity } },
          { session },
        );

        if (result.modifiedCount !== 1) {
          throw new ApiError(400, `Insufficient stock available for ${item.product.name}`);
        }
      }

      cart.items = [];
      await cart.save({ session });
    });

    return order;
  } finally {
    await session.endSession();
  }
};

const getMyOrders = async (userId) => Order.find({ user: userId }).sort({ createdAt: -1 });

const getOrderById = async (orderId, user) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(404, 'Order not found');
  }

  const order = await Order.findById(orderId).populate('user', 'name email');
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  const isOwner = order.user?._id && user?._id
    && order.user._id.equals(user._id);
  if (!isOwner && user?.role !== 'admin') {
    throw new ApiError(403, 'Not authorized');
  }

  return order;
};

const getAllOrders = async () => Order.find()
  .populate('user', 'name email')
  .sort({ createdAt: -1 });

const updateOrderStatus = async (orderId, status) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(404, 'Order not found');
  }

  const normalizedStatus = typeof status === 'string' ? status.toUpperCase() : '';
  const allowedStatuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  if (!allowedStatuses.includes(normalizedStatus)) {
    throw new ApiError(400, 'Invalid order status');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  order.orderStatus = normalizedStatus;
  if (normalizedStatus === 'DELIVERED') {
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'COD') {
      order.paymentStatus = 'PAID';
    }
  }

  return order.save();
};

module.exports = {
  createOrderFromCart,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
