const User = require('../models/user');

module.exports = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId).select('role');
        if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Admin access is required.' });
        next();
    } catch {
        res.status(500).json({ message: 'Could not verify admin access.' });
    }
};
