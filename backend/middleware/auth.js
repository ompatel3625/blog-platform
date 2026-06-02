const { verifyAccessToken } = require('../utils/jwt');
const { pool } = require('../config/db');
const { errorResponse } = require('../utils/response');

// Full authentication — requires valid token + active user in DB
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Authorization token required', 401);
    }

    const token = authHeader.split(' ')[1];
    if (!token) return errorResponse(res, 'Authorization token missing', 401);

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (tokenErr) {
      if (tokenErr.name === 'TokenExpiredError') {
        return errorResponse(res, 'Access token expired', 401);
      }
      return errorResponse(res, 'Invalid access token', 401);
    }

    const [rows] = await pool.query(
      'SELECT id, username, email, role, is_active FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!rows.length) return errorResponse(res, 'User account not found', 401);
    if (!rows[0].is_active) return errorResponse(res, 'Account has been deactivated', 403);

    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
};

// Admin-only guard — must be used after authenticate
const authorizeAdmin = (req, res, next) => {
  if (!req.user) return errorResponse(res, 'Authentication required', 401);
  if (req.user.role !== 'admin') return errorResponse(res, 'Admin access required', 403);
  next();
};

// Optional auth — attaches user if token is valid, but never blocks
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        try {
          const decoded = verifyAccessToken(token);
          const [rows] = await pool.query(
            'SELECT id, username, email, role, is_active FROM users WHERE id = ?',
            [decoded.id]
          );
          if (rows.length && rows[0].is_active) {
            req.user = rows[0];
          }
        } catch (_) {
          // Token invalid/expired — just continue without user
        }
      }
    }
  } catch (_) {
    // Never block on optional auth errors
  }
  next();
};

module.exports = { authenticate, authorizeAdmin, optionalAuth };
