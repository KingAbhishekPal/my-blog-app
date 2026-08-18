const express = require('express');
const router = express.Router();

const { getPosts, createPost, deletePost, toggleLike, addComment } = require('../controllers/postController');
const auth = require('../middlewares/auth');
const admin = require('../middlewares/admin');
const upload = require('../middlewares/upload');

router.get('/', getPosts);
router.post('/', auth, upload.single('image'), createPost);
router.post('/:id/like', auth, toggleLike);
router.post('/:id/comments', auth, addComment);
router.delete('/:id', auth, admin, deletePost);

module.exports = router;
