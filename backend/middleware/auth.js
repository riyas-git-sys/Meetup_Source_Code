// backend/middleware/auth.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // Get token from cookies
    const token = req.cookies.secret;
    
    if (!token) {
      console.log('🔴 No authentication token found');
      return res.status(401).json({ 
        success: false,
        message: 'Authentication required' 
      });
    }else{
      console.log('🟡 Token found, verifying...');
    }
    
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token verified, user ID:', decoded.userId);
    
    // Find user
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      console.log('🔴 User not found for ID:', decoded.userId);
      return res.status(401).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Attach user to request
    req.user = user;
    console.log('✅ User authenticated:', user.email);
    next();

  } catch (error) {
    console.error('❌ Auth middleware error:', error.name, '-', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token expired' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Authentication failed' 
    });
  }
};

module.exports = auth;