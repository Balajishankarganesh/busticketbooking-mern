const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
    seatNumbers: [{ type: String, required: true }],
    totalAmount: { type: Number, required: true },
    paymentId: { type: String },
    status: { type: String, default: 'Pending' } // Pending, Confirmed, Cancelled
}, {
    timestamps: true
});

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
