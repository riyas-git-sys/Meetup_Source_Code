const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/test', (req, res) => {
  res.json({ message: 'User routes are working!' });
});

// Register User
router.post('/register', async (req, res) => {
  try {
    console.log('🔵 Registration attempt received:', req.body);
    
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'All fields are required' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'Password must be at least 6 characters' 
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'User already exists with this email' 
      });
    }

    // Hash password manually
    console.log('🔄 Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('✅ Password hashed successfully');
    console.log('Hashed Password', hashedPassword);

    // Create new user
    const user = new User({ 
      name, 
      email, 
      password: hashedPassword
    });

    console.log('🔄 Saving user to database...');
    await user.save();
    console.log('✅ User saved successfully:', user.email);

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ JWT Token created');

    // Set HTTP-only cookie
    res.cookie('secret', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', // Changed to 'lax' for localhost
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    console.log('✅ Cookie set successfully');

    // Send success response WITHOUT password
    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    
    // Handle duplicate key error (MongoDB unique constraint)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    console.log('🔵 Login attempt received:', { 
      email: req.body.email,
      password: req.body.password ? "*".repeat(Number(req.body.password.length)) : 'missing' 
    });

    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    console.log('🔄 Comparing passwords...');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('✅ Password comparison done', 'Your Password:', password, 'Your Hashed Password:', user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Enter Correct Password'
      });
    }
    console.log('✅ Password validated');

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set HTTP-only cookie
    res.cookie('secret', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// Get Current User (Protected)
router.get('/me', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    console.error('❌ Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.put('/update', auth, upload.single('profilePicture'), async(req, res) => {
  try {
    const updates = req.body;

    if(req.file){
      updates.profilePicture = req.file.path;
    }

    if (updates.password){
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    })
  } catch (error){
    console.error('❌ Update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during update'
    });
  }
})

router.delete('/delete', auth, async(req, res) => {
  try{
    await User.findByIdAndDelete(req.user._id);

    res.clearCookie('secret');

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch(error){
    console.error('❌ Deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during account deletion'
    });
  }
})

router.post('/logout', (req, res) => {
  res.clearCookie('secret');
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
})

router.get('/all', auth, async (req, res) => {
  try{
    const currentUserId = req.user._id;

    const users = await User.find(
      { _id: { $ne: currentUserId }}
    ).sort({ createdAt: -1 });

    res.json({
      success: true,
      users,
      count: users.length
    });
  } catch(error){
    console.error('❌ Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users'
    });
  }
})

router.get('/:id', async(req, res) => {
  try{
    const user = await User.findById(req.params.id)

    if(!user){
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    })
  }catch(error){
    console.error('❌ Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
})


module.exports = router;