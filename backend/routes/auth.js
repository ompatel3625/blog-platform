const express = require('express');
const router = express.Router();
const { register, login, logout, refreshToken, getMe, updateProfile, changePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const upload = require('../middleware/upload');
const { registerValidator, loginValidator, changePasswordValidator, updateProfileValidator } = require('../validators/authValidators');

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, upload.single('avatar'), updateProfileValidator, validate, updateProfile);
router.put('/change-password', authenticate, changePasswordValidator, validate, changePassword);

module.exports = router;
