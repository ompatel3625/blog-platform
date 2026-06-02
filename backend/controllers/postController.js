const xss = require('xss');
const { pool } = require('../config/db');
const { generateUniqueSlug } = require('../utils/slug');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

// Helper: attach tags to post
const getPostTags = async (postId) => {
  const [tags] = await pool.query(
    `SELECT t.id, t.name, t.slug FROM tags t
     JOIN post_tags pt ON t.id = pt.tag_id WHERE pt.post_id = ?`,
    [postId]
  );
  return tags;
};

// Helper: sync tags
const syncTags = async (connection, postId, tagNames) => {
  await connection.query('DELETE FROM post_tags WHERE post_id = ?', [postId]);
  if (!tagNames || !tagNames.length) return;

  const slugify = require('slugify');
  for (const name of tagNames) {
    const clean = xss(name.trim());
    const slug = slugify(clean, { lower: true, strict: true });
    const [existing] = await connection.query('SELECT id FROM tags WHERE slug = ?', [slug]);
    let tagId;
    if (existing.length) {
      tagId = existing[0].id;
    } else {
      const [result] = await connection.query('INSERT INTO tags (name, slug) VALUES (?, ?)', [clean, slug]);
      tagId = result.insertId;
    }
    await connection.query('INSERT IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)', [postId, tagId]);
  }
};

// Get all posts (public + paginated)
const getPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, status, author_id } = req.query;
    const offset = (page - 1) * limit;

    let where = [];
    let params = [];

    // Only admin can see all statuses; otherwise only published
    if (!req.user || req.user.role !== 'admin') {
      where.push('p.status = "published"');
    } else if (status) {
      where.push('p.status = ?'); params.push(status);
    }

    if (category) { where.push('c.slug = ?'); params.push(category); }
    if (author_id) { where.push('p.author_id = ?'); params.push(author_id); }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [posts] = await pool.query(
      `SELECT p.id, p.title, p.slug, p.description, p.featured_image, p.status,
              p.view_count, p.created_at, p.updated_at,
              u.id AS author_id, u.username AS author_username, u.full_name AS author_name, u.avatar AS author_avatar,
              c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM posts p
       LEFT JOIN categories c ON p.category_id = c.id
       ${whereClause}`,
      params
    );

    // Attach tags
    for (const post of posts) {
      post.tags = await getPostTags(post.id);
    }

    return paginatedResponse(res, posts, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// Get single post by id or slug
const getPost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isNumeric = /^\d+$/.test(id);
    const field = isNumeric ? 'p.id' : 'p.slug';

    const [posts] = await pool.query(
      `SELECT p.*, u.id AS author_id, u.username AS author_username,
              u.full_name AS author_name, u.avatar AS author_avatar, u.bio AS author_bio,
              c.id AS category_id, c.name AS category_name, c.slug AS category_slug
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${field} = ?`,
      [id]
    );

    if (!posts.length) return errorResponse(res, 'Post not found', 404);
    const post = posts[0];

    // Non-admin can only see published posts (unless own post)
    if (post.status !== 'published') {
      if (!req.user) return errorResponse(res, 'Post not found', 404);
      if (req.user.role !== 'admin' && req.user.id !== post.author_id) {
        return errorResponse(res, 'Post not found', 404);
      }
    }

    post.tags = await getPostTags(post.id);

    // Increment view count (async, no await)
    pool.query('UPDATE posts SET view_count = view_count + 1 WHERE id = ?', [post.id]);

    return successResponse(res, { post });
  } catch (err) {
    next(err);
  }
};

// Create post
const createPost = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { title, description, content, category_id, status = 'draft', tags } = req.body;
    const featured_image = req.file ? `/uploads/${req.file.filename}` : null;
    const slug = await generateUniqueSlug(title);

    const [result] = await connection.query(
      `INSERT INTO posts (title, slug, description, content, featured_image, status, author_id, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [xss(title), slug, description ? xss(description) : null, content, featured_image, status,
       req.user.id, category_id || null]
    );
    const postId = result.insertId;

    const tagNames = Array.isArray(tags) ? tags : (tags ? [tags] : []);
    await syncTags(connection, postId, tagNames);
    await connection.commit();

    const [posts] = await pool.query('SELECT * FROM posts WHERE id = ?', [postId]);
    posts[0].tags = await getPostTags(postId);
    return successResponse(res, { post: posts[0] }, 'Post created successfully', 201);
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
};

// Update post
const updatePost = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
    if (!existing.length) return errorResponse(res, 'Post not found', 404);
    const post = existing[0];

    if (req.user.role !== 'admin' && req.user.id !== post.author_id) {
      return errorResponse(res, 'Not authorized', 403);
    }

    const { title, description, content, category_id, status, tags } = req.body;
    const featured_image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updates = [];
    const values = [];
    if (title) {
      const slug = await generateUniqueSlug(title, parseInt(id));
      updates.push('title = ?', 'slug = ?');
      values.push(xss(title), slug);
    }
    if (description !== undefined) { updates.push('description = ?'); values.push(xss(description)); }
    if (content) { updates.push('content = ?'); values.push(content); }
    if (category_id !== undefined) { updates.push('category_id = ?'); values.push(category_id || null); }
    if (status) { updates.push('status = ?'); values.push(status); }
    if (featured_image) { updates.push('featured_image = ?'); values.push(featured_image); }

    if (updates.length) {
      values.push(id);
      await connection.query(`UPDATE posts SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    if (tags !== undefined) {
      const tagNames = Array.isArray(tags) ? tags : (tags ? [tags] : []);
      await syncTags(connection, parseInt(id), tagNames);
    }

    await connection.commit();
    const [updated] = await pool.query('SELECT * FROM posts WHERE id = ?', [id]);
    updated[0].tags = await getPostTags(parseInt(id));
    return successResponse(res, { post: updated[0] }, 'Post updated');
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
};

// Delete post
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [posts] = await pool.query('SELECT author_id FROM posts WHERE id = ?', [id]);
    if (!posts.length) return errorResponse(res, 'Post not found', 404);
    if (req.user.role !== 'admin' && req.user.id !== posts[0].author_id) {
      return errorResponse(res, 'Not authorized', 403);
    }
    await pool.query('DELETE FROM posts WHERE id = ?', [id]);
    return successResponse(res, {}, 'Post deleted');
  } catch (err) {
    next(err);
  }
};

// Search posts
const searchPosts = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    if (!q) return errorResponse(res, 'Search query required', 400);
    const offset = (page - 1) * limit;
    const searchTerm = `%${q}%`;

    const [posts] = await pool.query(
      `SELECT p.id, p.title, p.slug, p.description, p.featured_image, p.status,
              p.created_at, u.username AS author_username, u.full_name AS author_name,
              c.name AS category_name, c.slug AS category_slug
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.status = 'published' AND (p.title LIKE ? OR p.description LIKE ? OR p.content LIKE ?)
       ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [searchTerm, searchTerm, searchTerm, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM posts p
       WHERE p.status = 'published' AND (p.title LIKE ? OR p.description LIKE ? OR p.content LIKE ?)`,
      [searchTerm, searchTerm, searchTerm]
    );

    return paginatedResponse(res, posts, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// Get categories
const getCategories = async (req, res, next) => {
  try {
    const [cats] = await pool.query(
      `SELECT c.*, COUNT(p.id) AS post_count FROM categories c
       LEFT JOIN posts p ON c.id = p.category_id AND p.status = 'published'
       GROUP BY c.id ORDER BY c.name`
    );
    return successResponse(res, { categories: cats });
  } catch (err) {
    next(err);
  }
};

// Get my posts
const getMyPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;
    const params = [req.user.id];
    let statusClause = '';
    if (status) { statusClause = 'AND p.status = ?'; params.push(status); }

    const [posts] = await pool.query(
      `SELECT p.id, p.title, p.slug, p.description, p.featured_image, p.status,
              p.view_count, p.created_at, c.name AS category_name,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count
       FROM posts p LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.author_id = ? ${statusClause}
       ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM posts WHERE author_id = ? ${status ? 'AND status = ?' : ''}`,
      status ? [req.user.id, status] : [req.user.id]
    );

    return paginatedResponse(res, posts, total, page, limit);
  } catch (err) {
    next(err);
  }
};

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, searchPosts, getCategories, getMyPosts };
