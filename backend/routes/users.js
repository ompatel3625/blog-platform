const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, deleteUser, deleteMyAccount, getDashboardStats } = require('../controllers/userController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

// IMPORTANT: specific routes MUST come before parameterized /:id routes
router.get('/dashboard-stats', authenticate, authorizeAdmin, getDashboardStats);
router.get('/', authenticate, authorizeAdmin, getAllUsers);
router.delete('/me', authenticate, deleteMyAccount);   // must be before /:id
router.get('/:id', getUserById);
router.delete('/:id', authenticate, authorizeAdmin, deleteUser);

module.exports = router;
