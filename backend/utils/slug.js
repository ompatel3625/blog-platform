const slugify = require('slugify');
const { pool } = require('../config/db');

const generateSlug = (text) => {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  });
};

const generateUniqueSlug = async (title, excludeId = null) => {
  let slug = generateSlug(title);
  let counter = 0;
  let unique = false;

  while (!unique) {
    const testSlug = counter === 0 ? slug : `${slug}-${counter}`;
    const query = excludeId
      ? 'SELECT id FROM posts WHERE slug = ? AND id != ?'
      : 'SELECT id FROM posts WHERE slug = ?';
    const params = excludeId ? [testSlug, excludeId] : [testSlug];
    const [rows] = await pool.query(query, params);
    if (rows.length === 0) {
      slug = testSlug;
      unique = true;
    } else {
      counter++;
    }
  }
  return slug;
};

module.exports = { generateSlug, generateUniqueSlug };
