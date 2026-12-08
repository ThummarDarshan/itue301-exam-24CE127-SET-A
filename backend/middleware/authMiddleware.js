const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

/**
 * Verify JWT Bearer token and attach authenticated user to req.user.
 */
async function authGuard(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await Customer.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User associated with this token no longer exists.' });
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      name: user.name,
      role: user.role,
      email: user.email,
      phone: user.phone,
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

/**
 * Restrict route access to specific user roles.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }
    next();
  };
}

module.exports = { authGuard, authorize };
