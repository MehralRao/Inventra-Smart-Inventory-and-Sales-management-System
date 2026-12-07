const sql = require('mssql');
const config = require('../config/db');

// ---------------- GET INVENTORY ----------------
// Controller for fetching inventory report
exports.getInventory = async (req, res) => {
  const { ProductName, CategoryID, Status } = req.query;

  try {
    const pool = await sql.connect(config);

    const result = await pool.request()
      .input('ProductName', sql.NVarChar(150), ProductName || null)
      .input('CategoryID', sql.Int, CategoryID ? parseInt(CategoryID) : null)
      .input('Status', sql.NVarChar(20), Status || null)
      .execute('sp_GetInventoryReport');  // ✅ Correct stored procedure name

    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Get Inventory Error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// ADD PRODUCT
exports.addProduct = async (req, res) => {
  const { productName, categoryName, quantity, price, reorderLevel } = req.body;

  try {
    // 1. Connect to DB
    let pool = await sql.connect(config);

    // 2. Get CategoryID from CategoryName (assuming category already exists)
    const categoryResult = await pool.request()
      .input('CategoryName', sql.NVarChar(100), categoryName)
      .query('SELECT CategoryID FROM Categories WHERE CategoryName = @CategoryName');

    if (categoryResult.recordset.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const categoryId = categoryResult.recordset[0].CategoryID;

    // 3. Call stored procedure
    await pool.request()
      .input('ProductName', sql.NVarChar(150), productName)
      .input('CategoryID', sql.Int, categoryId)
      .input('StockQuantity', sql.Int, quantity)
      .input('ReorderLevel', sql.Int, reorderLevel)
      .input('Price', sql.Decimal(10, 2), price)
      .execute('sp_AddProduct');

    res.status(201).json({ message: 'Product added successfully' });

  } catch (err) {
    console.error('AddProduct Error:', err);
    res.status(500).json({ message: 'Error adding product', error: err.message });
  }
};

// ---------------- DELETE PRODUCT ----------------
// DELETE product
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await sql.connect(config);
    await pool.request()
      .input('ProductID', sql.Int, id)
      .execute('sp_DeleteProduct');
    res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete Product Error:', err);
    res.status(500).json({ error: 'Error deleting product.' });
  }
};

// EDIT product
exports.editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { ProductName, CategoryID, StockQuantity, ReorderLevel, Price } = req.body;

    const pool = await sql.connect(config);
    await pool.request()
      .input('ProductID', sql.Int, id)
      .input('ProductName', sql.NVarChar(150), ProductName)
      .input('CategoryID', sql.Int, CategoryID)
      .input('StockQuantity', sql.Int, StockQuantity)
      .input('ReorderLevel', sql.Int, ReorderLevel)
      .input('Price', sql.Decimal(10, 2), Price)
      .execute('sp_EditProduct');

    res.status(200).json({ message: 'Product updated successfully.' });
  } catch (err) {
    console.error('Edit Product Error:', err);
    res.status(500).json({ error: 'Error updating product.' });
  }
};

// ---------------- STOCK LEVELS ----------------
exports.checkStockAvailability = async (req, res) => {
  const { ProductName, CategoryID, Status } = req.query;
  const sql = require('mssql');
  const config = require('../config/db');

  try {
    const pool = await sql.connect(config);

    const result = await pool.request()
      .input('ProductName', sql.NVarChar(150), ProductName || null)
      .input('CategoryID', sql.Int, CategoryID ? parseInt(CategoryID) : null)
      .input('Status', sql.NVarChar(20), Status || null)
      .execute('sp_CheckStockAvailability');  // ✅ your stored procedure

    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Check Stock Error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};


// ---------------- LOW STOCK ALERTS ----------------
exports.getLowStockAlerts = async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request().execute('GetLowStockAlerts');
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Low Stock Alert Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
