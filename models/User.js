/**
 * ================================================================
 * User Schema - MongoDB + Mongoose Model
 * ================================================================
 * 
 * DATABASE TECH STACK: MongoDB + Mongoose 7
 * Collection: users
 * 
 * Stores user profile information created after Firebase signup.
 * Firebase handles authentication; this model stores profile data.
 * 
 * ================================================================
 */

const mongoose = require('mongoose');  // Mongoose 7 - MongoDB ODM

const UserSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },  // Firebase Auth UID
  email: { type: String },                               // User email
  displayName: { type: String, index: true },            // User display name (indexed for faster lookup)
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
