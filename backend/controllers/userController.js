const { pool } = require('../config/db');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

// Admin: get all users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;
    let where = '';
    const params = [];
    if (search) {
      where = 'WHERE username LIKE ? OR email LIKE ? OR full_name LIKE ?';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    const [users] = await pool.query(
      `SELECT id, username, email, full_name, avatar, role, is_active, created_at
       FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM users ${where}`, params);
    return paginatedResponse(res, users, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// Get user profile (public)
const getUserById = async (req, res, next) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, full_name, bio, avatar, created_at FROM users WHERE id = ? AND is_active = 1',
      [req.params.id]
    );
    if (!users.length) return errorResponse(res, 'User not found', 404);
    const user = users[0];
    const [posts] = await pool.query(
      `SELECT id, title, slug, description, featured_image, created_at
       FROM posts WHERE author_id = ? AND status = 'published' ORDER BY created_at DESC LIMIT 10`,
      [user.id]
    );
    return successResponse(res, { user, recentPosts: posts });
  } catch (err) {
    next(err);
  }
};

// Admin: delete user
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (parseInt(id) === req.user.id) return errorResponse(res, 'Cannot delete your own account', 400);
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!users.length) return errorResponse(res, 'User not found', 404);
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return successResponse(res, {}, 'User deleted');
  } catch (err) {
    next(err);
  }
};

// User: delete own account
const deleteMyAccount = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.user.id]);
    return successResponse(res, {}, 'Account deleted');
  } catch (err) {
    next(err);
  }
};

// Admin: get dashboard statistics
const getDashboardStats = async (req, res, next) => {
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users');
    const [[{ totalPosts }]] = await pool.query('SELECT COUNT(*) as totalPosts FROM posts');
    const [[{ publishedPosts }]] = await pool.query('SELECT COUNT(*) as publishedPosts FROM posts WHERE status = "published"');
    const [[{ draftPosts }]] = await pool.query('SELECT COUNT(*) as draftPosts FROM posts WHERE status = "draft"');
    const [[{ totalComments }]] = await pool.query('SELECT COUNT(*) as totalComments FROM comments');

    const [recentPosts] = await pool.query(
      `SELECT p.id, p.title, p.status, p.created_at, u.username AS author
       FROM posts p JOIN users u ON p.author_id = u.id ORDER BY p.created_at DESC LIMIT 5`
    );
    const [recentUsers] = await pool.query(
      'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'
    );

    return successResponse(res, {
      stats: { totalUsers, totalPosts, publishedPosts, draftPosts, totalComments },
      recentPosts,
      recentUsers,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, deleteUser, deleteMyAccount, getDashboardStats };
