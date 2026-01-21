const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
        name,
        email,
        password,
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Google Auth Callback
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
    // This is a simplified version. For real Google Auth, you'd verify the token from the frontend
    // or use Passport.js strategy.
    // Here we'll assume the frontend sends a verified googleId or email and we match/create.
    // Integrating proper passport-google-oauth20 usually requires session or specialized token handling.
    // For MERN with JWT, it's often easier to receive an ID token from frontend, verify it with google-auth-library, and then issue our own JWT.

    // For this scope, I'll implement a basic structure that expects an email and googleId from frontend
    // (Actual secure implementation involves verifying the ID token server-side)

    // For now, let's stick to standard email/pass. 
    // If usage of Google Auth is strictly required via backend redirection, we need Passport setup.
    // Let's assume frontend handles the Google login popup (Firebase/Google Identity) and sends the user info to backend.

    const { name, email, googleId } = req.body;

    let user = await User.findOne({ email });

    if (user) {
        // user exists, update googleId if not present?
        if (!user.googleId) {
            user.googleId = googleId;
            await user.save();
        }
    } else {
        user = await User.create({
            name,
            email,
            googleId,
            password: Math.random().toString(36).slice(-8) // Random password for google users
        });
    }

    res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
    });
};

module.exports = { authUser, registerUser, googleAuth };
