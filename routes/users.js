const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/auth');
const controller = require('../controllers/userController');

// Create or update user profile after signup
router.post('/', verifyFirebaseToken, controller.createOrUpdateUser);

// Get email by display name (for login)
router.get('/email/:displayName', controller.getEmailByDisplayName);

module.exports = router;
