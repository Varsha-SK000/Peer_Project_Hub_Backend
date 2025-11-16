const User = require('../models/User');

exports.createOrUpdateUser = async (req, res) => {
  try {
    const uid = req.user?.uid || req.body.uid;
    if (!uid) return res.status(400).json({ message: 'Missing uid' });
    const { email, displayName } = req.body;
    
    console.log('Creating/updating user:', { uid, email, displayName });
    
    const user = await User.findOneAndUpdate(
      { uid },
      { uid, email, displayName },
      { upsert: true, new: true }
    );
    
    console.log('User saved to database:', user);
    res.status(200).json(user);
  } catch (err) {
    console.error('Error creating/updating user:', err);
    res.status(500).json({ message: 'Server error creating/updating user' });
  }
};

exports.getEmailByDisplayName = async (req, res) => {
  try {
    const { displayName } = req.params;
    if (!displayName) return res.status(400).json({ message: 'Display name is required' });
    
    console.log('Looking up user by displayName:', displayName);
    
    // Case-insensitive search for display name
    const user = await User.findOne({ displayName: { $regex: `^${displayName}$`, $options: 'i' } });
    
    if (!user) {
      console.log('User not found for displayName:', displayName);
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('User found:', user.email, user.displayName);
    res.status(200).json({ email: user.email, displayName: user.displayName });
  } catch (err) {
    console.error('Error looking up user:', err);
    res.status(500).json({ message: 'Server error looking up user' });
  }
};
