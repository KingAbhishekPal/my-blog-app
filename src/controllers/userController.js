const User = require('../models/user');
const Post = require('../models/post');

const getMyDashboard = async (req, res) => {
    try {
        const [user, posts] = await Promise.all([
            User.findById(req.user.userId).select('name email role createdAt'),
            Post.find({ authorId: req.user.userId }).sort({ createdAt: -1 })
        ]);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        const stats = {
            postCount: posts.length,
            receivedLikes: posts.reduce((total, post) => total + post.likes.length, 0),
            receivedComments: posts.reduce((total, post) => total + post.comments.length, 0)
        };
        res.json({ user, stats, posts });
    } catch {
        res.status(500).json({ message: 'Could not load your dashboard.' });
    }
};

module.exports = { getMyDashboard };
