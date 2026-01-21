const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @desc    Create new booking order (Razorpay)
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
    const { busId, seatNumbers, totalAmount } = req.body;

    // Check availability
    const bus = await Bus.findById(busId);
    if (!bus) {
        return res.status(404).json({ message: 'Bus not found' });
    }

    // specific seat check logic would go here to ensure not already booked
    const unavailableSeats = bus.seats.filter(s => seatNumbers.includes(s.number) && s.isBooked);
    if (unavailableSeats.length > 0) {
        return res.status(400).json({ message: `Seats ${unavailableSeats.map(s => s.number).join(',')} already booked` });
    }

    try {
        const options = {
            amount: totalAmount * 100, // amount in paisa
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        };
        const order = await razorpay.orders.create(options);

        if (!order) return res.status(500).send("Some error occured");

        res.json(order);
    } catch (error) {
        res.status(500).send(error);
    }
};

// @desc    Verify Payment and Confirm Booking
// @route   POST /api/bookings/confirm
// @access  Private
const confirmBooking = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, busId, seatNumbers, totalAmount } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
        // Save booking
        const booking = new Booking({
            user: req.user._id,
            bus: busId,
            seatNumbers,
            totalAmount,
            paymentId: razorpay_payment_id,
            status: 'Confirmed'
        });

        const createdBooking = await booking.save();

        // Update bus seats
        const bus = await Bus.findById(busId);
        bus.seats.forEach(seat => {
            if (seatNumbers.includes(seat.number)) {
                seat.isBooked = true;
                seat.bookedBy = req.user._id;
            }
        });
        await bus.save();

        // Send Email
        try {
            await sendEmail({
                email: req.user.email,
                subject: 'Bus Booking Confirmed',
                message: `Your booking for bus ${bus.name} (${bus.number}) is confirmed. Seats: ${seatNumbers.join(', ')}.`
            });
        } catch (error) {
            console.error('Email send failed', error);
        }

        res.status(201).json(createdBooking);
    } else {
        res.status(400).json({
            success: false,
            message: "Invalid Payment Signature"
        });
    }
};

// @desc    Get logged in user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
const getMyBookings = async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).populate('bus');
    res.json(bookings);
};

module.exports = { createBooking, confirmBooking, getMyBookings };
