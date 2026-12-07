exports.createInvoice = (req, res) => {
  const { customer, products } = req.body;

  if (!customer || !products || products.length === 0) {
    return res.status(400).json({ message: 'Missing customer or product details' });
  }

  // Simulate DB insert (replace this with real DB logic)
  console.log('Creating invoice for:', customer.name);
  console.log('Products:', products);

  // Example response
  return res.status(201).json({
    message: 'Invoice created successfully',
    invoice: {
      id: Math.floor(Math.random() * 10000),
      customer,
      products,
      date: new Date()
    }
  });
};

exports.getSalesHistory = (req, res) => {
  // Filter past sales by date/month/year
};

exports.checkStock = (req, res) => {
  // Search stock by product name/category
};

exports.getCustomers = (req, res) => {
  // Return all customers
};

exports.addCustomer = (req, res) => {
  // Add customer info
};
exports.getLowStockAlerts = async (req, res) => {
  try {
    const pool = await sql.connect(config);

    const result = await pool.request().query(`
      SELECT ProductID, ProductName, StockQuantity
      FROM Products
      WHERE StockQuantity <= ReorderLevel
    `);

    res.status(200).json(result.recordset);
  } catch (error) {
    console.error('Low stock alert error:', error);
    res.status(500).json({ message: 'Failed to retrieve low stock alerts' });
  }
};
