const jwt = require('jsonwebtoken');
const User = require('../models/user');

module.exports = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || 'change-this-development-secret');
        const user = await User.findById(req.user.userId).select('role isBlocked');
        if (!user) return res.status(401).json({ message: 'This account no longer exists.' });
        if (user.isBlocked) return res.status(403).json({ message: 'Your account has been blocked by an administrator.' });
        req.user.role = user.role;
        next();
    } catch {
        res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }
};
