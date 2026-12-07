const sql = require('mssql');
const bcrypt = require('bcrypt');
const config = require('../config/db');

// ------------------- USER MANAGEMENT -------------------

exports.getUsers = async (req, res) => {
  try {
    const { name, role } = req.query;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('UserName', sql.VarChar, name || null)  // changed here
      .input('RoleID', sql.VarChar, role || null)   // changed here
      .execute('GetUsers');
    res.json(result.recordset);
  } catch (err) {
    console.error('Get Users Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.addUser = async (req, res) => {
  const { username, email, password, role ,phone} = req.body;
  if (!username || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const pool = await sql.connect(config);

    // Lookup RoleID from Roles table
    const roleResult = await pool.request()
      .input('RoleName', sql.VarChar, role)
      .query('SELECT RoleID FROM Roles WHERE RoleName = @RoleName');

    if (roleResult.recordset.length === 0) {
      return res.status(400).json({ message: 'Invalid role provided' });
    }

    const roleID = roleResult.recordset[0].RoleID;

    // Insert user using stored procedure (without status)
    await pool.request()
      .input('Username', sql.VarChar, username)
      .input('Email', sql.VarChar, email)
      .input('PasswordHash', sql.VarChar, hashedPassword)
      .input('RoleID', sql.Int, roleID)
      .input('PhoneNumber', sql.VarChar(20), phone)

      .execute('AddUser');

    res.status(201).json({ message: 'User added successfully' });
  } catch (err) {
    console.error('Add User Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.editUser = async (req, res) => {
  const { id } = req.params;
  const { username, email, role } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  // If no fields provided to update, return error
  if (!username && !email && !role) {
    return res.status(400).json({ message: 'At least one field (username, email, role) is required to update' });
  }

  try {
    const pool = await sql.connect(config);

    let roleID;
    if (role) {
      // Validate role if provided
      const roleResult = await pool.request()
        .input('RoleName', sql.VarChar, role)
        .query('SELECT RoleID FROM Roles WHERE RoleName = @RoleName');

      if (roleResult.recordset.length === 0) {
        return res.status(400).json({ message: 'Invalid role provided' });
      }
      roleID = roleResult.recordset[0].RoleID;
    }

    // Build dynamic SQL UPDATE query depending on which fields are present
    let updateFields = [];
    if (username) updateFields.push('Username = @Username');
    if (email) updateFields.push('Email = @Email');
    if (roleID !== undefined) updateFields.push('RoleID = @RoleID');

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    const updateQuery = `
      UPDATE Users
      SET ${updateFields.join(', ')}
      WHERE UserID = @UserID
    `;

    const request = pool.request()
      .input('UserID', sql.Int, id);

    if (username) request.input('Username', sql.VarChar, username);
    if (email) request.input('Email', sql.VarChar, email);
    if (roleID !== undefined) request.input('RoleID', sql.Int, roleID);

    await request.query(updateQuery);

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error('Edit User Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.editUserByBody = async (req, res) => {
  const { id, username, email, role } = req.body;

  if (!id) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  if (!username && !email && !role) {
    return res.status(400).json({ message: 'At least one field (username, email, role) is required to update' });
  }

  try {
    const pool = await sql.connect(config);

    let roleID;
    if (role) {
      // Validate role if provided
      const roleResult = await pool.request()
        .input('RoleName', sql.VarChar, role)
        .query('SELECT RoleID FROM Roles WHERE RoleName = @RoleName');

      if (roleResult.recordset.length === 0) {
        return res.status(400).json({ message: 'Invalid role provided' });
      }
      roleID = roleResult.recordset[0].RoleID;
    }

    // Build dynamic UPDATE query depending on which fields are present
    let updateFields = [];
    if (username) updateFields.push('Username = @Username');
    if (email) updateFields.push('Email = @Email');
    if (roleID !== undefined) updateFields.push('RoleID = @RoleID');

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    const updateQuery = `
      UPDATE Users
      SET ${updateFields.join(', ')}
      WHERE UserID = @UserID
    `;

    const request = pool.request()
      .input('UserID', sql.Int, id);

    if (username) request.input('Username', sql.VarChar, username);
    if (email) request.input('Email', sql.VarChar, email);
    if (roleID !== undefined) request.input('RoleID', sql.Int, roleID);

    await request.query(updateQuery);

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error('Edit User Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Removed toggleUserStatus function because 'status' column was removed

// ------------------- INVENTORY -------------------

exports.getAllProducts = async (req, res) => {
  try {
    const { name, category } = req.query;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('Name', sql.VarChar, name || '')
      .input('Category', sql.VarChar, category || '')
      .execute('GetAllProducts');
    res.json(result.recordset);
  } catch (err) {
    console.error('Get Products Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getInventoryReport = async (req, res) => {
  try {
    const { name, category, status } = req.query;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('Name', sql.VarChar, name || '')
      .input('Category', sql.VarChar, category || '')
      .input('Status', sql.VarChar, status || '')
      .execute('GetInventoryReport');
    res.json(result.recordset);
  } catch (err) {
    console.error('Inventory Report Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ------------------- SALES -------------------

exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, category } = req.query;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('StartDate', sql.Date, startDate || null)
      .input('EndDate', sql.Date, endDate || null)
      .input('Category', sql.VarChar, category || '')
      .execute('GetSalesReport');
    res.json(result.recordset);
  } catch (err) {
    console.error('Sales Report Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getStaffPerformance = async (req, res) => {
  try {
    const { staffName, rating } = req.query;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('StaffName', sql.VarChar, staffName || '')
      .input('Rating', sql.VarChar, rating || '')
      .execute('GetStaffPerformance');
    res.json(result.recordset);
  } catch (err) {
    console.error('Staff Performance Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ------------------- AUTH: SIGNUP & PASSWORD RESET -------------------

exports.signup = async (req, res) => {
  const { username, email, password, role } = req.body;
  if (!username || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const pool = await sql.connect(config);

    // Check if email already exists
    const emailCheck = await pool.request()
      .input('Email', sql.VarChar, email)
      .query('SELECT UserID FROM Users WHERE Email = @Email');

    if (emailCheck.recordset.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Continue with hashing password and adding user as before
    const hashedPassword = await bcrypt.hash(password, 10);

    // Lookup RoleID
    const roleResult = await pool.request()
      .input('RoleName', sql.VarChar, role)
      .query('SELECT RoleID FROM Roles WHERE RoleName = @RoleName');

    if (roleResult.recordset.length === 0) {
      return res.status(400).json({ message: 'Invalid role provided' });
    }

    const roleID = roleResult.recordset[0].RoleID;

    await pool.request()
      .input('Username', sql.VarChar, username)
      .input('Email', sql.VarChar, email)
      .input('PasswordHash', sql.VarChar, hashedPassword)
      .input('RoleID', sql.Int, roleID)
      .execute('AddUser');

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Signup Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  console.log('Received email:', email); // DEBUG

  if (!email) return res.status(400).json({ message: 'Email is required' });

  try {
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('Email', sql.VarChar, email)
      .query('SELECT * FROM Users WHERE Email = @Email');

    console.log('Query result:', result.recordset); // DEBUG

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'Email not found' });
    }

    res.status(200).json({ message: 'Email verified' });
  } catch (err) {
    console.error('Forgot Password Error:', err); // FULL ERROR
    res.status(500).json({ message: 'Server error' });
  }
};

exports.resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) {
    return res.status(400).json({ message: 'Email and new password required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const pool = await sql.connect(config);
    await pool.request()
      .input('Email', sql.VarChar, email)
      .input('NewPasswordHash', sql.VarChar, hashedPassword)
      .execute('UpdatePasswordByEmail');
    res.status(200).json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error('Reset Password Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
