const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({
      error: 'Access token required',
      code: 401,
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_change_this_in_production', (err, user) => {
    if (err) {
      return res.status(403).json({
        error: 'Invalid or expired token',
        code: 403,
      });
    }

    req.user = user;
    next();
  });
};

module.exports = authenticateToken;
