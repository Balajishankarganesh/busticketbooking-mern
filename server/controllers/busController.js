const Bus = require('../models/Bus');

// @desc    Get all buses
// @route   GET /api/buses
// @access  Public
const getBuses = async (req, res) => {
    try {
        const { from, to, date } = req.query;
        let query = {};

        if (from) query.from = { $regex: from, $options: 'i' };
        if (to) query.to = { $regex: to, $options: 'i' };
        if (date) {
            // Simple date match (ignoring time for the day)
            const startDate = new Date(date);
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
            query.departureTime = { $gte: startDate, $lt: endDate };
        }

        const buses = await Bus.find(query);
        res.json(buses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get bus by ID
// @route   GET /api/buses/:id
// @access  Public
const getBusById = async (req, res) => {
    const bus = await Bus.findById(req.params.id);
    if (bus) {
        res.json(bus);
    } else {
        res.status(404).json({ message: 'Bus not found' });
    }
};

// @desc    Create a bus
// @route   POST /api/buses
// @access  Private/Admin
const createBus = async (req, res) => {
    const { name, number, capacity, type, from, to, departureTime, arrivalTime, price } = req.body;

    // Initialize seats
    let seats = [];
    for (let i = 1; i <= capacity; i++) {
        seats.push({ number: `${i}`, isBooked: false });
    }

    const bus = new Bus({
        name, number, capacity, type, from, to, departureTime, arrivalTime, price, seats
    });

    const createdBus = await bus.save();
    res.status(201).json(createdBus);
};

// @desc    Update a bus
// @route   PUT /api/buses/:id
// @access  Private/Admin
const updateBus = async (req, res) => {
    const bus = await Bus.findById(req.params.id);

    if (bus) {
        bus.name = req.body.name || bus.name;
        bus.number = req.body.number || bus.number;
        // ... (other fields update logic)
        // If capacity changes, seat logic needs handling, simplified here

        const updatedBus = await bus.save();
        res.json(updatedBus);
    } else {
        res.status(404).json({ message: 'Bus not found' });
    }
};

// @desc    Delete a bus
// @route   DELETE /api/buses/:id
// @access  Private/Admin
const deleteBus = async (req, res) => {
    const bus = await Bus.findById(req.params.id);

    if (bus) {
        // await bus.remove(); // Deprecated in newer Mongoose
        await Bus.deleteOne({ _id: req.params.id });
        res.json({ message: 'Bus removed' });
    } else {
        res.status(404).json({ message: 'Bus not found' });
    }
};

module.exports = { getBuses, getBusById, createBus, updateBus, deleteBus };
