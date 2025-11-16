/**
 * ================================================================
 * ProjectHub - Backend Server
 * ================================================================
 * 
 * TECH STACK CONSTRAINTS:
 * - Backend: Express.js 4.18, Node.js
 * - Database: MongoDB + Mongoose 7
 * - Authentication: Firebase Authentication
 * 
 * ================================================================
 */

require('dotenv').config();
const express = require('express');              // Express.js - Web framework
const mongoose = require('mongoose');             // Mongoose 7 - MongoDB ODM
const cors = require('cors');                     // CORS middleware
const projectsRouter = require('./routes/projects');
const usersRouter = require('./routes/users');
const analyticsRouter = require('./routes/analytics');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/projects', projectsRouter);
app.use('/api/users', usersRouter);
app.use('/api/analytics', analyticsRouter);

app.get('/', (req, res) => res.send({ message: 'Peer Project Hub API' }));

const PORT = process.env.PORT || 5000;

// MongoDB Connection using Mongoose
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/peer-project-hub', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch(err => {
  console.error('MongoDB connection error:', err.message);
});
