const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
    try {
        await connectDB();

        const adminEmail = 'admin@example.com';
        const user = await User.findOne({ email: adminEmail });

        if (user) {
            console.log('Admin user already exists');
            if (user.role !== 'admin') {
                user.role = 'admin';
                await user.save();
                console.log('User promoted to admin role');
            } else {
                console.log('User is already an admin');
            }
        } else {
            const admin = await User.create({
                name: 'Admin User',
                email: adminEmail,
                password: 'admin123',
                role: 'admin'
            });
            console.log('Admin user created successfully');
        }

        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

createAdmin();
