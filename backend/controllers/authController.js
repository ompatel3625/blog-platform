const bcrypt = require('bcryptjs');
const xss = require('xss');
const { pool } = require('../config/db');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  saveRefreshToken,
  deleteRefreshToken,
  findRefreshToken,
  deleteUserRefreshTokens,
} = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');

// ─── Register ────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { username, email, password, full_name } = req.body;

    // Check email uniqueness separately
    const [emailRows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (emailRows.length) return errorResponse(res, 'This email is already registered', 409);

    // Check username uniqueness separately
    const [userRows] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (userRows.length) return errorResponse(res, 'This username is already taken', 409);

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password, full_name) VALUES (?, ?, ?, ?)',
      [xss(username.trim()), email.trim().toLowerCase(), hashedPassword, full_name ? xss(full_name.trim()) : null]
    );

    const userId = result.insertId;
    const tokenPayload = { id: userId, role: 'user' };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    await saveRefreshToken(userId, refreshToken);

    return successResponse(
      res,
      {
        user: { id: userId, username: username.trim(), email: email.trim().toLowerCase(), full_name: full_name || null, role: 'user' },
        accessToken,
        refreshToken,
      },
      'Registration successful',
      201
    );
  } catch (err) {
    next(err);
  }
};

// ─── Login ───────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const [users] = await pool.query(
      'SELECT id, username, email, password, full_name, avatar, role, is_active FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (!users.length) return errorResponse(res, 'Invalid email or password', 401);
    const user = users[0];

    if (!user.is_active) return errorResponse(res, 'Your account has been deactivated', 403);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return errorResponse(res, 'Invalid email or password', 401);

    const tokenPayload = { id: user.id, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    await saveRefreshToken(user.id, refreshToken);

    const { password: _pw, ...userWithoutPassword } = user;
    return successResponse(res, { user: userWithoutPassword, accessToken, refreshToken }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// ─── Logout ──────────────────────────────────────────────────
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await deleteRefreshToken(refreshToken);
    return successResponse(res, {}, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

// ─── Refresh Token ───────────────────────────────────────────
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return errorResponse(res, 'Refresh token required', 401);

    // Verify JWT first, before checking DB
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch (jwtErr) {
      return errorResponse(res, 'Invalid or expired refresh token', 401);
    }

    const stored = await findRefreshToken(token);
    if (!stored) return errorResponse(res, 'Refresh token not found or expired', 401);

    const newAccessToken = generateAccessToken({ id: decoded.id, role: decoded.role });
    const newRefreshToken = generateRefreshToken({ id: decoded.id, role: decoded.role });

    await deleteRefreshToken(token);
    await saveRefreshToken(decoded.id, newRefreshToken);

    return successResponse(res, { accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

// ─── Get Current User ────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, email, full_name, bio, avatar, role, created_at FROM users WHERE id = ? AND is_active = 1',
      [req.user.id]
    );
    if (!users.length) return errorResponse(res, 'User not found', 404);
    return successResponse(res, { user: users[0] });
  } catch (err) {
    next(err);
  }
};

// ─── Update Profile ──────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const { full_name, bio, username } = req.body;
    const avatar = req.file ? `/uploads/${req.file.filename}` : undefined;

    if (username) {
      const trimmedUsername = username.trim();
      const [existing] = await pool.query(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [trimmedUsername, req.user.id]
      );
      if (existing.length) return errorResponse(res, 'Username is already taken', 409);
    }

    const updates = [];
    const values = [];
    if (full_name !== undefined && full_name !== null) { updates.push('full_name = ?'); values.push(xss(full_name.trim())); }
    if (bio !== undefined) { updates.push('bio = ?'); values.push(xss(bio)); }
    if (username !== undefined && username.trim()) { updates.push('username = ?'); values.push(xss(username.trim())); }
    if (avatar) { updates.push('avatar = ?'); values.push(avatar); }

    if (!updates.length) return errorResponse(res, 'No fields provided to update', 400);

    values.push(req.user.id);
    await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updated] = await pool.query(
      'SELECT id, username, email, full_name, bio, avatar, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    return successResponse(res, { user: updated[0] }, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};

// ─── Change Password ─────────────────────────────────────────
const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const [users] = await pool.query('SELECT id, password FROM users WHERE id = ?', [req.user.id]);
    if (!users.length) return errorResponse(res, 'User not found', 404);

    const isMatch = await bcrypt.compare(current_password, users[0].password);
    if (!isMatch) return errorResponse(res, 'Current password is incorrect', 400);

    if (current_password === new_password) {
      return errorResponse(res, 'New password must be different from current password', 400);
    }

    const hashed = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    await deleteUserRefreshTokens(req.user.id);

    return successResponse(res, {}, 'Password changed successfully. Please log in again.');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, refreshToken, getMe, updateProfile, changePassword };
