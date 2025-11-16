/**
 * ================================================================
 * Project Schema - MongoDB + Mongoose Model
 * ================================================================
 * 
 * DATABASE TECH STACK: MongoDB + Mongoose 7
 * Collection: projects
 * 
 * Stores project information including metadata, engagement metrics,
 * and user interactions (ratings, likes, favorites).
 * 
 * ================================================================
 */

const mongoose = require('mongoose');  // Mongoose 7 - MongoDB ODM

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  tags: [{ type: String }],
  githubLink: { type: String },
  demoLink: { type: String },
  authorUid: { type: String, required: true },           // Firebase Auth UID
  favorites: [{ type: String }],                         // User UIDs who favorited
  likes: { type: Number, default: 0 },                   // Count of likes
  ratings: [{ userUid: String, score: Number }],         // User ratings (1-5)
  averageRating: { type: Number, default: 0 },          // Calculated average
  likedBy: [{ type: String }],                           // User UIDs who liked
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
