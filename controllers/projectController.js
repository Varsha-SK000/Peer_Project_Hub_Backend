const Project = require('../models/Project');
const Comment = require('../models/Comment');
const User = require('../models/User');

exports.createProject = async (req, res) => {
  try {
    const { title, description, tags, githubLink, demoLink } = req.body;
    const project = new Project({ title, description, tags, githubLink, demoLink, authorUid: req.user.uid });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating project' });
  }
};

exports.getProjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', tag = '' } = req.query;
    const skip = (page - 1) * limit;
    let filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (tag) filter.tags = tag;
    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    res.json({ projects, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching projects' });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    // Only fetch top-level comments (no parentCommentId)
    const comments = await Comment.find({ projectId: project._id, parentCommentId: null }).sort({ createdAt: -1 }).populate('replies');
    const author = await User.findOne({ uid: project.authorUid });
    res.json({ project, comments, author });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching project' });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.authorUid !== req.user.uid) return res.status(403).json({ message: 'Forbidden' });
    const { title, description, tags, githubLink, demoLink } = req.body;
    Object.assign(project, { title, description, tags, githubLink, demoLink });
    await project.save();
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating project' });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.authorUid !== req.user.uid) return res.status(403).json({ message: 'Forbidden' });
    await project.deleteOne();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting project' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text, parentCommentId } = req.body;
    
    // Check if user is authenticated
    if (!req.user || !req.user.uid) {
      return res.status(401).json({ message: 'Authentication required to comment' });
    }
    
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    // Top-level comment: Prevent users commenting on their own projects
    if (!parentCommentId && req.user.uid === project.authorUid) {
      return res.status(400).json({ message: 'Cannot comment on your own project' });
    }
    
    // Reply comment: Only allow replies to comments on OTHER people's projects
    if (parentCommentId) {
      // Check if parent comment exists
      const parentComment = await Comment.findById(parentCommentId);
      if (!parentComment) {
        return res.status(404).json({ message: 'Parent comment not found' });
      }
      // Only allow reply if replying to comments on OTHER people's projects
      if (req.user.uid === project.authorUid) {
        return res.status(403).json({ message: 'Cannot reply to comments on your own project' });
      }
    }
    
    const comment = new Comment({ projectId: project._id, authorUid: req.user.uid, text, parentCommentId: parentCommentId || null });
    await comment.save();
    
    // If it's a reply, add it to the parent comment's replies array
    if (parentCommentId) {
      await Comment.findByIdAndUpdate(parentCommentId, { $push: { replies: comment._id } });
    }
    
    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error adding comment' });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const idx = project.favorites.indexOf(req.user.uid);
    if (idx === -1) project.favorites.push(req.user.uid);
    else project.favorites.splice(idx, 1);
    await project.save();
    res.json({ isFavorite: idx === -1, favorites: project.favorites.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error toggling favorite' });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const idx = project.likedBy.indexOf(req.user.uid);
    if (idx === -1) project.likedBy.push(req.user.uid);
    else project.likedBy.splice(idx, 1);
    project.likes = project.likedBy.length;
    await project.save();
    res.json({ liked: idx === -1, likes: project.likes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error toggling like' });
  }
};

exports.rateProject = async (req, res) => {
  try {
    const { score } = req.body;
    if (!score || score < 1 || score > 5) return res.status(400).json({ message: 'Score must be 1-5' });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const existing = project.ratings.findIndex(r => r.userUid === req.user.uid);
    if (existing !== -1) project.ratings[existing].score = score;
    else project.ratings.push({ userUid: req.user.uid, score });
    project.averageRating = project.ratings.reduce((sum, r) => sum + r.score, 0) / project.ratings.length;
    await project.save();
    res.json({ averageRating: project.averageRating, userRating: score });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error rating project' });
  }
};

exports.getUserProjects = async (req, res) => {
  try {
    const { uid } = req.params;
    const projects = await Project.find({ authorUid: uid }).sort({ createdAt: -1 });
    const user = await User.findOne({ uid });
    res.json({ user, projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching user projects' });
  }
};

exports.getUserFavorites = async (req, res) => {
  try {
    const projects = await Project.find({ favorites: req.user.uid }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching favorites' });
  }
};
