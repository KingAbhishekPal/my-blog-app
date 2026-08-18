const Post = require('../models/post');
const User = require('../models/user');
const cloudinary = require('../config/cloudinary');

const getDashboard = async (req, res) => {
    try {
        const [totalPosts, totalUsers, admins, contributors] = await Promise.all([
            Post.countDocuments(),
            User.countDocuments(),
            User.countDocuments({ role: 'admin' }),
            Post.distinct('author')
        ]);
        res.json({ totalPosts, totalUsers, totalAdmins: admins, totalContributors: contributors.length });
    } catch {
        res.status(500).json({ message: 'Could not load dashboard data.' });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('name email role isBlocked createdAt').sort({ createdAt: -1 });
        res.json(users);
    } catch {
        res.status(500).json({ message: 'Could not load users.' });
    }
};

const blockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        if (user._id.toString() === req.user.userId || user.role === 'admin') return res.status(403).json({ message: 'Admin accounts cannot be blocked.' });
        user.isBlocked = !user.isBlocked;
        await user.save();
        res.json({ message: user.isBlocked ? 'User blocked.' : 'User unblocked.', isBlocked: user.isBlocked });
    } catch {
        res.status(400).json({ message: 'Invalid user ID.' });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        if (user._id.toString() === req.user.userId || user.role === 'admin') return res.status(403).json({ message: 'Admin accounts cannot be deleted.' });
        const posts = await Post.find({ authorId: user._id }).select('imagePublicId');
        await Promise.all(posts.filter(post => post.imagePublicId).map(post => cloudinary.uploader.destroy(post.imagePublicId)));
        await Post.deleteMany({ authorId: user._id });
        await user.deleteOne();
        res.json({ message: 'User and their posts were deleted.' });
    } catch {
        res.status(400).json({ message: 'Invalid user ID.' });
    }
};

module.exports = { getDashboard, getUsers, blockUser, deleteUser };
