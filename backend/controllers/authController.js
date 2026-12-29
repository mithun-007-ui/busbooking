const bcrypt = require('bcryptjs'); // it is used to hash the password
const jwt = require('jsonwebtoken') // it is used to generate the token;
const { readJsonFile, writeJsonFile } = require('../services/jsonStorage'); // it is used to read and write the json user info

const USERS_FILE = 'users.json';

// Return user object without the password hash
function createSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    role: user.role || 'user',
  };
}

// to check email format
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

// to check mobile number
function isValidMobile(mobile) {
  const mobilePattern = /^\d{10}$/;
  return mobilePattern.test(mobile);
}

// Generate a unique user ID in json
function generateUserId(users) {
  let nextNumber = users.length + 1;
  let newId = 'USER' + String(nextNumber).padStart(3, '0');

  while (users.find(function (u) { return u.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'USER' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// it is used to register the users 
async function registerUser(req, res) {
  try {
    const name = req.body.name ? String(req.body.name).trim() : '';
    const email = req.body.email ? String(req.body.email).trim().toLowerCase() : '';
    const mobile = req.body.mobile ? String(req.body.mobile).trim() : '';
    const password = req.body.password ? String(req.body.password) : '';

    // check required fields
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields (name, email, mobile, password) are required.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!isValidMobile(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number must be 10 digits.',
      });
    }

    const users = readJsonFile(USERS_FILE);

    // it is used prevent duplicate email registration
    const existingUser = users.find(function (user) {
      return user.email.toLowerCase() === email;
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered.',
      });
    }

    // used to hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: generateUserId(users),
      name: name,
      email: email,
      mobile: mobile,
      password: hashedPassword,
      role: 'user',
    };

    users.push(newUser);

    const saved = writeJsonFile(USERS_FILE, users);
    if (!saved) {
      return res.status(500).json({
        success: false,
        message: 'Failed to save user data.',
      });
    } // used to print the error msg

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: createSafeUser(newUser),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during registration.',
    });
  }
}

// it the login logic
async function loginUser(req, res) {
  try {
    const email = req.body.email ? String(req.body.email).trim().toLowerCase() : '';
    const password = req.body.password ? String(req.body.password) : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const users = readJsonFile(USERS_FILE);
    const user = users.find(function (item) {
      return item.email.toLowerCase() === email;
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // used to compare entered password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || 'user' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: token,
      user: createSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during login.',
    });
  }
}

// GET /api/auth/me (protected)
function getCurrentUser(req, res) {
  try {
    const users = readJsonFile(USERS_FILE);
    const user = users.find(function (item) {
      return item.id === req.user.id;
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user: createSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile.',
    });
  }
}



// PUT /api/auth/profile (protected)
function updateProfile(req, res) {
  try {
    const name = req.body.name !== undefined ? String(req.body.name).trim() : undefined;
    const mobile = req.body.mobile !== undefined ? String(req.body.mobile).trim() : undefined;

    if (
      req.body.email !== undefined ||
      req.body.password !== undefined ||
      req.body.role !== undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and role cannot be changed through this endpoint.',
      });
    }

    if (name === undefined && mobile === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name or mobile to update.',
      });
    }

    if (name !== undefined && !name) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot be empty.',
      });
    }

    if (mobile !== undefined && !isValidMobile(mobile)) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number must be 10 digits.',
      });
    }

    const users = readJsonFile(USERS_FILE);
    const userIndex = users.findIndex(function (item) {
      return item.id === req.user.id;
    });

    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (name !== undefined) {
      users[userIndex].name = name;
    }

    if (mobile !== undefined) {
      users[userIndex].mobile = mobile;
    }

    const saved = writeJsonFile(USERS_FILE, users);
    if (!saved) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update profile.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: createSafeUser(users[userIndex]),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
    });
  }
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
};
