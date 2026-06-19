const Assignment = require("../models/Assignment");
const Student = require("../models/Student");

const getStudentDashboard = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students may access the student dashboard.",
      });
    }

    const student = await Student.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const assignments = await Assignment.find({
      student: req.user.id,
    }).populate("task", "title category priority dueDate");

    const assignedTasks = assignments.length;
    const completedTasks = assignments.filter((item) => item.status === "COMPLETED").length;
    const revisionRequiredTasks = assignments.filter((item) => item.status === "REVISION_REQUIRED").length;
    const pendingTasks = assignments.filter(
      (item) =>
        ["NOT_STARTED", "IN_PROGRESS", "SUBMITTED", "RESUBMITTED"].includes(item.status)
    ).length;

    res.status(200).json({
      success: true,
      dashboard: {
        student: {
          id: student._id,
          name: student.name,
          rollNumber: student.rollNumber,
          email: student.email,
          semester: student.semester,
        },
        assignedTasks,
        pendingTasks,
        completedTasks,
        revisionRequiredTasks,
        recentAssignments: assignments.slice(0, 5),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getStudentDashboard,
};
