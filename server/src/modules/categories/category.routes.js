const express = require('express');

const { protect, authorizeRoles } = require('../../middlewares/auth.middleware');
const categoryController = require('./category.controller');

const router = express.Router();
const adminOnly = [protect, authorizeRoles('admin')];

router.get('/', categoryController.getAllCategories);
router.post('/', ...adminOnly, categoryController.createCategory);
router.put('/:id', ...adminOnly, categoryController.updateCategory);
router.delete('/:id', ...adminOnly, categoryController.deleteCategory);

module.exports = router;
