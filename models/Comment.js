/**
 * ================================================================
 * Comment Schema - MongoDB + Mongoose Model
 * ================================================================
 * 
 * DATABASE TECH STACK: MongoDB + Mongoose 7
 * Collection: comments
 * 
 * Supports nested comments (replies) for threaded discussions.
 * Top-level comments have parentCommentId = null
 * Reply comments reference their parent via parentCommentId
 * 
 * ================================================================
 */

const mongoose = require('mongoose');  // Mongoose 7 - MongoDB ODM

const CommentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },  // Reference to Project
  authorUid: { type: String, required: true },                   // Firebase Auth UID
  text: { type: String, required: true },                        // Comment content
  parentCommentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment' },  // For nested replies
  replies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],        // Child comments
}, { timestamps: true });

module.exports = mongoose.model('Comment', CommentSchema);
