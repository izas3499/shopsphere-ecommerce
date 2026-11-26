const express = require('express');

const { protect } = require('../../middlewares/auth.middleware');
const cartController = require('./cart.controller');

const router = express.Router();

router.use(protect);
router.get('/', cartController.getCart);
router.post('/items', cartController.addToCart);
router.put('/items/:productId', cartController.updateCartItem);
router.delete('/items/:productId', cartController.removeCartItem);
router.delete('/', cartController.clearCart);

module.exports = router;
