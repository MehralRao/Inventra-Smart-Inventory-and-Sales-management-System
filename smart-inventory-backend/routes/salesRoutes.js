
const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');

// No authentication
router.post('/sales-invoice', salesController.createInvoice);
router.get('/sales-history', salesController.getSalesHistory);
router.get('/stock-check', salesController.checkStock);
router.get('/customers', salesController.getCustomers);
router.get('/low-stock', salesController.getLowStockAlerts);

router.post('/customers', salesController.addCustomer);

module.exports = router;
