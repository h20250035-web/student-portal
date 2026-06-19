const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Student = require('../models/Student');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const email = 'student1@test.local';
    const existing = await Student.findOne({ email });
    if (existing) {
      console.log('Student already exists:', existing.email);
      process.exit(0);
    }

    const password = 'Student123!';
    const hashed = await bcrypt.hash(password, 10);

    const student = await Student.create({
      name: 'Test Student',
      rollNumber: 'RST1001',
      email,
      mobile: '1111111111',
      semester: 1,
      password: hashed,
    });

    console.log('Created student:', student.email, 'password:', password, 'id:', student._id);
    process.exit(0);
  } catch (err) {
    console.error('Error creating student:', err.message);
    process.exit(1);
  }
};

run();
