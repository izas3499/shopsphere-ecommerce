const express = require('express');

const { protect, authorizeRoles } = require('../../middlewares/auth.middleware');
const orderController = require('./order.controller');

const router = express.Router();

router.use(protect);
router.post('/', orderController.createOrderFromCart);
router.get('/my', orderController.getMyOrders);
router.get('/', authorizeRoles('admin'), orderController.getAllOrders);
router.patch('/:id/status', authorizeRoles('admin'), orderController.updateOrderStatus);
router.get('/:id', orderController.getOrderById);

module.exports = router;
