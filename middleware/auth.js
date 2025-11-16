const admin = require('firebase-admin');

// Initialize Firebase Admin only if service account provided
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } catch (err) {
    console.warn('Failed to parse FIREBASE_SERVICE_ACCOUNT, Firebase admin not initialized');
  }
}

module.exports = async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const authHeaderMissing = !authHeader;
  const token = authHeaderMissing ? null : authHeader.split(' ')[1];
  if (!admin.apps.length) {
    // Firebase Admin not initialized; allow in dev. Prefer explicit client UID header when provided.
    if (process.env.NODE_ENV !== 'production') {
      const clientUid = req.headers['x-client-uid'] || token || 'dev-uid';
      req.user = { uid: clientUid };
      return next();
    }
    return res.status(500).json({ message: 'Firebase Admin not configured on server' });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = { uid: decoded.uid };
    next();
  } catch (err) {
    console.error('Token verification failed', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
};
