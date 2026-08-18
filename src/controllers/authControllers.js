const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

const createToken = (user) => jwt.sign(
    { userId: user._id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'change-this-development-secret',
    { expiresIn: '7d' }
);

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required.' });
        if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });

        const normalizedEmail = email.toLowerCase().trim();
        if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });

        const role = normalizedEmail === process.env.ADMIN_EMAIL?.toLowerCase() ? 'admin' : 'user';
        const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role });
        res.status(201).json({ token: createToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, isAdmin: user.role === 'admin' } });
    } catch (error) {
        res.status(500).json({ message: 'Could not create your account. Please try again.' });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email?.toLowerCase().trim() });
        if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Incorrect email or password.' });
        if (user.isBlocked) return res.status(403).json({ message: 'Your account has been blocked. Please contact an administrator.' });
        // One-time bootstrap: promotes the configured owner and persists it in MongoDB.
        if (user.email === process.env.ADMIN_EMAIL?.toLowerCase() && user.role !== 'admin') { user.role = 'admin'; await user.save(); }
        res.json({ token: createToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, isAdmin: user.role === 'admin' } });
    } catch (error) {
        res.status(500).json({ message: 'Could not sign you in. Please try again.' });
    }
};

module.exports = { register, login };
