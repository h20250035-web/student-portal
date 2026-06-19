const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const email = 'admin@test.local';
    const existing = await User.findOne({ email });
    if (existing) {
      console.log('Admin user already exists:', existing.email);
      process.exit(0);
    }

    const password = 'ChangeMe123!';
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: 'Local Admin',
      email,
      mobile: '0000000000',
      collegeName: 'Local College',
      department: 'IT',
      password: hashed,
      role: 'admin',
    });

    console.log('Created admin user:', user.email, 'password:', password);
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin user:', err.message);
    process.exit(1);
  }
};

run();
