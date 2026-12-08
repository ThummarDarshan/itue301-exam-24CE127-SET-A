const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function getCurrentUser(req, res) {
  const { _id, name, email, phone, role } = req.user;
  return res.status(200).json({
    user: { _id, name, email, phone, role },
  });
}

/**
 * POST /api/v1/auth/register
 * Register a new customer and return JWT + sanitized user object.
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    if ([name, email, password, phone].some((value) => typeof value !== 'string' || !value.trim())) {
      return res.status(400).json({ message: 'Name, email, password, and phone are required.' });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    if (normalizedName.length < 2 || !/^[\p{L}\p{M}]+(?: +[\p{L}\p{M}]+)*$/u.test(normalizedName)) {
      return res.status(400).json({ message: 'Name can contain letters and spaces only and must be at least 2 characters.' });
    }

    if (!/^[^\s@]+@gmail\.com$/i.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please use a Gmail address ending with @gmail.com.' });
    }

    if (!/^[0-9]{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: 'Phone number must contain exactly 10 digits.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingCustomer = await Customer.findOne({ email: normalizedEmail });
    if (existingCustomer) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      phone: normalizedPhone,
      role: 'customer',
    });

    const token = signToken(customer);

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/login
 * Authenticate customer/agent and return JWT + sanitized user object.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Explicitly include password for verification, then never return it
    const user = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);

    res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, getCurrentUser };
