const express = require('express');
const auth = require('../middlewares/auth');
const admin = require('../middlewares/admin');
const { getDashboard, getUsers, blockUser, deleteUser } = require('../controllers/adminController');

const router = express.Router();
router.get('/dashboard', auth, admin, getDashboard);
router.get('/users', auth, admin, getUsers);
router.patch('/users/:id/block', auth, admin, blockUser);
router.delete('/users/:id', auth, admin, deleteUser);

module.exports = router;
