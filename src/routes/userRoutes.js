const express = require('express');
const auth = require('../middlewares/auth');
const { getMyDashboard } = require('../controllers/userController');

const router = express.Router();
router.get('/me/dashboard', auth, getMyDashboard);

module.exports = router;
