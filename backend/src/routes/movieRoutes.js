const express = require('express');
const { listMovies, rentMovie, returnMovie, getMyRentals } = require('../controllers/movieController');
const { verifyToken, verifyRole } = require('../security/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, listMovies);
router.post('/rent', verifyToken, verifyRole('Client'), rentMovie);
router.post('/return', verifyToken, verifyRole('Admin'), returnMovie);

router.get('/rentals', verifyToken, verifyRole('Client'), getMyRentals);

module.exports = router;