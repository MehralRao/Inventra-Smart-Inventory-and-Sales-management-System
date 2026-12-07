const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// User authentication
router.post('/signup', adminController.signup);
router.post('/forgot-password', adminController.forgotPassword);
router.post('/reset-password', adminController.resetPassword);

// User management (Admin Only)
router.get('/users', adminController.getUsers);
router.post('/users', adminController.addUser);
router.put('/users/:id', adminController.editUser);
router.put('/editUser', adminController.editUserByBody);

// Inventory
router.get('/products', adminController.getAllProducts);
router.get('/inventory-report', adminController.getInventoryReport);

// Sales
router.get('/sales-report', adminController.getSalesReport);
router.get('/staff-performance', adminController.getStaffPerformance);

module.exports = router;
