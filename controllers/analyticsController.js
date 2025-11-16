const Project = require('../models/Project');
const User = require('../models/User');

exports.getAnalytics = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const totalUsers = await User.countDocuments();
    const mostLiked = await Project.findOne().sort({ likes: -1 }).limit(1).lean();
    res.json({ totalProjects, totalUsers, mostLiked });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};
