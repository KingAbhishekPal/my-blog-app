const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: String, default: 'Anonymous' },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    image: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        author: { type: String, required: true },
        text: { type: String, required: true, maxlength: 400 },
        createdAt: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Post', postSchema);
