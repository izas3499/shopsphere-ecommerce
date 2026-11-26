const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const orderService = require('./order.service');

const createOrderFromCart = asyncHandler(async (req, res) => {
  const order = await orderService.createOrderFromCart(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, { order }, 'Order created successfully'));
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getMyOrders(req.user._id);
  res.status(200).json(new ApiResponse(200, { orders }, 'Orders retrieved successfully'));
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, { order }, 'Order retrieved successfully'));
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getAllOrders();
  res.status(200).json(new ApiResponse(200, { orders }, 'Orders retrieved successfully'));
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await orderService.updateOrderStatus(req.params.id, status);
  res.status(200).json(new ApiResponse(200, { order }, 'Order status updated successfully'));
});

module.exports = {
  createOrderFromCart,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
