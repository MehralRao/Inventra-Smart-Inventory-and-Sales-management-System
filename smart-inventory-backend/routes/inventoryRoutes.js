const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

router.get('/', inventoryController.getInventory);
router.post('/inventory', inventoryController.addProduct);
// DELETE product
router.delete('/products/:id', inventoryController.deleteProduct);
router.delete('/:id', inventoryController.deleteProduct);

// PUT (edit) product
router.put('/products/:id', inventoryController.editProduct);

router.get('/check-stock', inventoryController.checkStockAvailability);
router.get('/low-stock-alerts',inventoryController.getLowStockAlerts);

module.exports = router;

