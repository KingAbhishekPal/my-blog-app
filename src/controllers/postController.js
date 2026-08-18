const Post = require('../models/post');
const cloudinary = require('../config/cloudinary');

// Get All Posts
const getPosts = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 });
        res.status(200).json(posts);
    } catch (err) {
        console.error('Database Query Error:', err.message);
        res.status(500).json({ error: 'Server error while fetching posts' });
    }
};

// Create New Post
const createPost = async (req, res) => {
    try {
        const { title, content } = req.body;
        const image = req.file ? req.file.path : '';
        const imagePublicId = req.file ? req.file.filename : '';
        const newPost = new Post({ title, content, author: req.user.name, authorId: req.user.userId, image, imagePublicId });
        await newPost.save();
        res.status(201).json(newPost);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const deletePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found.' });
        if (post.imagePublicId) await cloudinary.uploader.destroy(post.imagePublicId);
        res.json({ message: 'Post deleted successfully.' });
    } catch (err) {
        res.status(400).json({ message: 'Invalid post ID.' });
    }
};

const toggleLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found.' });
        const index = post.likes.findIndex(id => id.toString() === req.user.userId);
        const liked = index === -1;
        if (liked) post.likes.push(req.user.userId); else post.likes.splice(index, 1);
        await post.save();
        res.json({ liked, likeCount: post.likes.length });
    } catch {
        res.status(400).json({ message: 'Invalid post ID.' });
    }
};

const addComment = async (req, res) => {
    try {
        const text = req.body.text?.trim();
        if (!text) return res.status(400).json({ message: 'Comment cannot be empty.' });
        if (text.length > 400) return res.status(400).json({ message: 'Comment must be 400 characters or fewer.' });
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found.' });
        post.comments.push({ authorId: req.user.userId, author: req.user.name, text });
        await post.save();
        res.status(201).json({ comment: post.comments.at(-1), commentCount: post.comments.length });
    } catch {
        res.status(400).json({ message: 'Could not add comment.' });
    }
};

module.exports = {
    getPosts,
    createPost,
    deletePost,
    toggleLike,
    addComment
};
