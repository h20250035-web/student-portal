const Student = require("../models/Student");
const Task = require("../models/Task");
const Assignment = require("../models/Assignment");

// Get optimized dashboard counts
const getDashboardStats = async (req, res) => {
  try {
    // If admin, scope counts to their workspace
    if (req.user && req.user.role === 'admin') {
      const adminId = req.user.id;
      const [totalStudents, totalTasks, totalAssignments, completedTasks, pendingTasks, submittedTasks] = await Promise.all([
        Student.countDocuments({ createdBy: adminId }),
        Task.countDocuments({ createdBy: adminId }),
        Assignment.countDocuments({ createdBy: adminId }),
        Assignment.countDocuments({ createdBy: adminId, status: "COMPLETED" }),
        Assignment.countDocuments({ createdBy: adminId, status: { $in: ["NOT_STARTED", "IN_PROGRESS", "REVISION_REQUIRED", "Assigned"] } }),
        Assignment.countDocuments({ createdBy: adminId, status: { $in: ["SUBMITTED", "RESUBMITTED"] } }),
      ]);

      return res.status(200).json({ success: true, totalStudents, totalTasks, totalAssignments, completedTasks, pendingTasks, submittedTasks });
    }

    const [
      totalStudents,
      totalTasks,
      totalAssignments,
      completedTasks,
      pendingTasks,
      submittedTasks,
    ] = await Promise.all([
      Student.countDocuments(),
      Task.countDocuments(),
      Assignment.countDocuments(),
      Assignment.countDocuments({ status: "COMPLETED" }),
      Assignment.countDocuments({ status: { $in: ["NOT_STARTED", "IN_PROGRESS", "REVISION_REQUIRED", "Assigned"] } }),
      Assignment.countDocuments({ status: { $in: ["SUBMITTED", "RESUBMITTED"] } }),
    ]);

    res.status(200).json({
      success: true,
      totalStudents,
      totalTasks,
      totalAssignments,
      completedTasks,
      pendingTasks,
      submittedTasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
};
