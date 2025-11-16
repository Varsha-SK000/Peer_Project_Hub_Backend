/**
 * ================================================================
 * Projects Routes - Express.js RESTful API
 * ================================================================
 * 
 * BACKEND TECH STACK: Express.js 4.18, Node.js
 * 
 * Defines all project-related endpoints for CRUD operations,
 * comments, ratings, and engagement features.
 * 
 * Protected routes use Firebase authentication middleware.
 * 
 * ================================================================
 */

const express = require('express');         // Express.js - Web framework
const router = express.Router();
const verifyFirebaseToken = require('../middleware/auth');  // Firebase Auth middleware
const controller = require('../controllers/projectController');

// PUBLIC routes
router.get('/', controller.getProjects);                    // Get all projects with pagination/search
router.get('/user/:uid', controller.getUserProjects);       // Get user's projects

// PROTECTED routes (require Firebase authentication)
router.get('/favorites', verifyFirebaseToken, controller.getUserFavorites); // Get user's favorites - MUST BE BEFORE /:id
router.post('/', verifyFirebaseToken, controller.createProject);           // Create new project
router.put('/:id', verifyFirebaseToken, controller.updateProject);         // Update project (owner only)
router.delete('/:id', verifyFirebaseToken, controller.deleteProject);      // Delete project (owner only)
router.get('/:id', controller.getProjectById);              // Get single project - MUST BE LAST
router.post('/:id/comments', verifyFirebaseToken, controller.addComment);  // Add comment or reply
router.post('/:id/favorite', verifyFirebaseToken, controller.toggleFavorite); // Toggle favorite
router.post('/:id/rate', verifyFirebaseToken, controller.rateProject);     // Rate project
router.post('/:id/like', verifyFirebaseToken, controller.toggleLike);      // Like project

module.exports = router;
