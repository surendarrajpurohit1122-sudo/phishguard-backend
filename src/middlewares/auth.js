const jwt = require('jsonwebtoken');

const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(401).json({ success: false, error: 'Token expired or invalid', code: 401 });
      }
      req.user = user;
      next();
    });
  } else {
    res.status(401).json({ success: false, error: 'Authorization header missing', code: 401 });
  }
};

module.exports = { authenticateJWT };
