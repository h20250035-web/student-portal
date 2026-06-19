const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Student = require('../models/Student');
const Task = require('../models/Task');
const Assignment = require('../models/Assignment');
const User = require('../models/User');

async function main() {
  const adminId = process.argv[2] || process.env.BACKFILL_ADMIN_ID;
  if (!adminId) {
    console.error('Usage: node backfillCreatedBy.js <adminId>');
    process.exit(1);
  }

  try {
    await connectDB();

    const admin = await User.findById(adminId);
    if (!admin || admin.role !== 'admin') {
      console.error('Provided id is not a valid admin user:', adminId);
      process.exit(1);
    }

    // Students
    const studentsResult = await Student.updateMany(
      { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
      { $set: { createdBy: adminId } }
    );

    // Tasks
    const tasksResult = await Task.updateMany(
      { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
      { $set: { createdBy: adminId } }
    );

    // Assignments
    const assignmentsResult = await Assignment.updateMany(
      { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
      { $set: { createdBy: adminId } }
    );

    console.log('Backfill completed. Summary:');
    console.log('Students modified:', studentsResult.modifiedCount || studentsResult.nModified || 0);
    console.log('Tasks modified   :', tasksResult.modifiedCount || tasksResult.nModified || 0);
    console.log('Assignments mod  :', assignmentsResult.modifiedCount || assignmentsResult.nModified || 0);

    process.exit(0);
  } catch (err) {
    console.error('Backfill failed:', err);
    process.exit(1);
  }
}

main();
