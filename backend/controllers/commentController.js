const xss = require('xss');
const { pool } = require('../config/db');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

// Get comments for a post
const getComments = async (req, res, next) => {
  try {
    const { post_id, page = 1, limit = 20 } = req.query;
    if (!post_id) return errorResponse(res, 'post_id required', 400);
    const offset = (page - 1) * limit;

    const [comments] = await pool.query(
      `SELECT c.id, c.content, c.created_at, c.updated_at,
              u.id AS user_id, u.username, u.full_name, u.avatar
       FROM comments c JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ? ORDER BY c.created_at ASC LIMIT ? OFFSET ?`,
      [post_id, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) as total FROM comments WHERE post_id = ?',
      [post_id]
    );

    return paginatedResponse(res, comments, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// Add comment
const addComment = async (req, res, next) => {
  try {
    const { post_id, content } = req.body;
    const [posts] = await pool.query(
      'SELECT id FROM posts WHERE id = ? AND status = "published"',
      [post_id]
    );
    if (!posts.length) return errorResponse(res, 'Post not found', 404);

    const [result] = await pool.query(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
      [post_id, req.user.id, xss(content)]
    );

    const [comment] = await pool.query(
      `SELECT c.id, c.content, c.created_at, c.updated_at,
              u.id AS user_id, u.username, u.full_name, u.avatar
       FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?`,
      [result.insertId]
    );

    return successResponse(res, { comment: comment[0] }, 'Comment added', 201);
  } catch (err) {
    next(err);
  }
};

// Update comment
const updateComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const [comments] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
    if (!comments.length) return errorResponse(res, 'Comment not found', 404);
    if (req.user.role !== 'admin' && req.user.id !== comments[0].user_id) {
      return errorResponse(res, 'Not authorized', 403);
    }
    await pool.query('UPDATE comments SET content = ? WHERE id = ?', [xss(content), id]);
    return successResponse(res, {}, 'Comment updated');
  } catch (err) {
    next(err);
  }
};

// Delete comment
const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [comments] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
    if (!comments.length) return errorResponse(res, 'Comment not found', 404);
    if (req.user.role !== 'admin' && req.user.id !== comments[0].user_id) {
      return errorResponse(res, 'Not authorized', 403);
    }
    await pool.query('DELETE FROM comments WHERE id = ?', [id]);
    return successResponse(res, {}, 'Comment deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { getComments, addComment, updateComment, deleteComment };
