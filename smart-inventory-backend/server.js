require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const config = require('./config/db');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to SQL Server
const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('✅ Connected to MSSQL');
    return pool;
  })
  .catch(err => {
    console.error('❌ Database Connection Failed!', err.message);
  });

// Add modular routes (if any)
const adminRoutes = require('./routes/adminRoutes');
const salesRoutes = require('./routes/salesRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');

app.use('/api/admin', adminRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/inventory', inventoryRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('API is running');
});

// ✅ Signup
app.post('/signup', async (req, res) => {
  const { UserName, Email, Password, RoleID, PhoneNumber } = req.body;

  if (!UserName || !Email || !Password || !RoleID) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const pool = await poolPromise;

    const existingUser = await pool.request()
      .input('Email', sql.NVarChar(100), Email.trim())
      .query('SELECT * FROM Users WHERE Email = @Email');

    if (existingUser.recordset.length > 0) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(Password.trim(), 10);

    await pool.request()
      .input('UserName', sql.NVarChar(50), UserName.trim())
      .input('Email', sql.NVarChar(100), Email.trim())
      .input('PasswordHash', sql.NVarChar(sql.MAX), hashedPassword)
      .input('RoleID', sql.Int, RoleID)
      .input('PhoneNumber', sql.NVarChar(15), PhoneNumber || null)
      .query(`
        INSERT INTO Users (UserName, Email, PasswordHash, RoleID, PhoneNumber, Status, CreatedOn)
        VALUES (@UserName, @Email, @PasswordHash, @RoleID, @PhoneNumber, 1, GETDATE())
      `);

    res.status(201).json({ message: 'User registered successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Login
app.post('/login', async (req, res) => {
  const { UserName, Password, RoleID } = req.body;

  if (!UserName || !Password || !RoleID) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const pool = await poolPromise;

    const result = await pool.request()
      .input('UserName', sql.VarChar, UserName)
      .input('RoleID', sql.Int, RoleID)
      .query('SELECT * FROM Users WHERE UserName = @UserName AND RoleID = @RoleID');

    const user = result.recordset[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or role' });
    }

    const isMatch = await bcrypt.compare(Password.trim(), user.PasswordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    const token = jwt.sign(
      { userId: user.UserID, roleId: user.RoleID },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        UserID: user.UserID,
        UserName: user.UserName,
        Email: user.Email,
        RoleID: user.RoleID,
        PhoneNumber: user.PhoneNumber,
        Status: user.Status,
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Verify Email
app.post('/verify', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const pool = await poolPromise;

    const result = await pool.request()
      .input('Email', sql.NVarChar(100), email.trim())
      .query('SELECT * FROM Users WHERE Email = @Email');

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Email not found' });
    }

    res.status(200).json({ message: 'Email verified' });

  } catch (err) {
    console.error('❌ Verify Email Error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Reset Password
app.post('/reset-password', async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({ error: 'Email and new password are required' });
  }

  try {
    const pool = await poolPromise;
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const result = await pool.request()
      .input('Email', sql.NVarChar(100), email.trim())
      .input('PasswordHash', sql.NVarChar(sql.MAX), hashedPassword)
      .query(`
        UPDATE Users 
        SET PasswordHash = @PasswordHash 
        WHERE Email = @Email
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'Password reset successful' });
  } catch (err) {
    console.error('❌ Reset Password Error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});

