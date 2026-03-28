const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token;

  // 1. Check if the token is in the headers (Format: "Bearer <token>")
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 2. Extract just the token part
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify the token using your secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Attach the decoded user data (id and role) to the request object
      // This way, the controller knows exactly who is making the request
      req.user = decoded;

      // 5. Let them pass to the actual route
      next();
    } catch (error) {
      console.error('Token verification failed:', error.message);
      res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
    }
  }

  // If no token was provided at all
  if (!token) {
    res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };