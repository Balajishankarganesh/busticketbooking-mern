const express = require('express');
const router = express.Router();
const { createBooking, confirmBooking, getMyBookings } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createBooking);
router.post('/confirm', protect, confirmBooking);
router.get('/mybookings', protect, getMyBookings);

module.exports = router;
