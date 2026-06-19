const Assignment = require("../models/Assignment");
const Student = require("../models/Student");
const Task = require("../models/Task");
const logger = require("../middleware/logger");
const {
  escapeRegex,
  ASSIGNMENT_STATUSES,
  normalizeAssignmentStatus,
} = require("../utils/validation");
const { syncTaskStatus } = require("../utils/statusSync");

// Assign Task to Student
const assignTask = async (req, res) => {
  try {
    const { student, task } = req.body;

    if (!student || !task) {
      logger.warn(`Assignment create failed - missing student or task`);
      return res.status(400).json({
        success: false,
        message: "Student and Task are required",
      });
    }

    const studentExists = await Student.findById(student);
    const taskExists = await Task.findById(task);

    if (!studentExists || !taskExists || studentExists.status === "inactive") {
      return res.status(404).json({
        success: false,
        message: "Student or Task not found",
      });
    }

    // Ensure admin owns both student and task
    if (req.user && req.user.role === 'admin') {
      if (!studentExists.createdBy || studentExists.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: Student does not belong to your workspace.' });
      }
      if (!taskExists.createdBy || taskExists.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: Task does not belong to your workspace.' });
      }
    }

    const existingAssignment = await Assignment.findOne({
      student,
      task,
    });

    if (existingAssignment) {
      logger.warn(
        `Assignment create failed - already exists student:${student} task:${task}`
      );

      return res.status(409).json({
        success: false,
        message: "This task is already assigned to this student",
      });
    }

    const assignment = await Assignment.create({ student, task, createdBy: req.user?.id });

    const populated = await Assignment.findById(assignment._id)
      .populate("student", "name rollNumber email semester")
      .populate("task", "title category priority dueDate");

    logger.info(
      `Assignment created: id:${assignment._id} student:${student} task:${task}`
    );

    res.status(201).json({
      success: true,
      message: "Task assigned successfully",
      assignment: populated,
    });
  } catch (error) {
    logger.error(`ASSIGNMENT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Assignments for Admin
const getAssignments = async (req, res) => {
  try {
    const { search, status, student, page = 1, limit = 10 } = req.query;
    const query = {};

    if (student) query.student = student;

    if (search) {
      const safeSearch = escapeRegex(search).slice(0, 80);
      const [matchedStudents, matchedTasks] = await Promise.all([
        Student.find({
          name: { $regex: safeSearch, $options: "i" },
        }).select("_id"),
        Task.find({
          title: { $regex: safeSearch, $options: "i" },
        }).select("_id"),
      ]);

      const studentIds = matchedStudents.map((s) => s._id);
      const taskIds = matchedTasks.map((t) => t._id);

      query.$or = [
        { student: { $in: studentIds } },
        { task: { $in: taskIds } },
      ];
    }

    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (safePage - 1) * safeLimit;

    // Admins should only see assignments they created
    if (req.user && req.user.role === 'admin') {
      query.createdBy = req.user.id;
    }

    const summaryQuery = { ...query };
    const normalizedStatus = normalizeAssignmentStatus(status);
    if (ASSIGNMENT_STATUSES.includes(normalizedStatus)) query.status = normalizedStatus;

    const [assignments, total, statusSummary] = await Promise.all([
      Assignment.find(query)
        .populate("student", "name rollNumber email semester")
        .populate("task", "title category priority dueDate description")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),
      Assignment.countDocuments(query),
      Assignment.aggregate([
        { $match: summaryQuery },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const summary = statusSummary.reduce(
      (acc, item) => {
        acc[item._id] = item.count;
        return acc;
      },
      {
        NOT_STARTED: 0,
        IN_PROGRESS: 0,
        SUBMITTED: 0,
        REVISION_REQUIRED: 0,
        RESUBMITTED: 0,
        COMPLETED: 0,
      }
    );

    res.status(200).json({
      success: true,
      count: assignments.length,
      total,
      pages: Math.ceil(total / safeLimit),
      page: safePage,
      summary,
      assignments,
    });
  } catch (error) {
    logger.error(`GET ASSIGNMENTS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Assignment By ID
const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate("student", "name rollNumber email semester")
      .populate("task", "title category priority dueDate description status");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (
      req.user.role === "student" &&
      assignment.student._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden: You are not authorized to view this assignment.",
      });
    }

    // Admins can only view assignments they created
    if (req.user.role === 'admin') {
      if (!assignment.createdBy || assignment.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: You cannot view this assignment.' });
      }
    }

    res.status(200).json({
      success: true,
      assignment,
    });
  } catch (error) {
    logger.error(`GET ASSIGNMENT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Assignment
const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      logger.warn(`Assignment delete failed - not found id:${req.params.id}`);
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (req.user.role === "admin") {
      if (!assignment.createdBy || assignment.createdBy.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You cannot delete this assignment.",
        });
      }
    }

    const taskId = assignment.task;
    await Assignment.findByIdAndDelete(req.params.id);
    await syncTaskStatus(taskId);

    logger.info(`Assignment deleted: id:${req.params.id}`);
    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully",
    });
  } catch (error) {
    logger.error(`DELETE ASSIGNMENT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Assignments By Student
const getStudentAssignments = async (req, res) => {
  try {

    if (req.user.role === 'student') {
      if (req.user.id !== req.params.studentId) {
        return res.status(403).json({ success: false, message: 'Forbidden: You are not authorized to view these assignments.' });
      }
    }

    // If admin, ensure the student belongs to the admin
    if (req.user.role === 'admin') {
      const student = await Student.findById(req.params.studentId);
      if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
      if (!student.createdBy || student.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: You are not authorized to view this student assignments.' });
      }
    }

    const assignments = await Assignment.find({ student: req.params.studentId })
      .populate("student", "name rollNumber email semester")
      .populate("task", "title category priority dueDate description status");

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    logger.error(`STUDENT ASSIGNMENTS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Submit assignment with secure upload
const submitAssignment = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students may submit assignments.",
      });
    }

    const assignment = await Assignment.findById(req.params.id)
      .populate("student", "_id name rollNumber email")
      .populate("task", "title category priority dueDate description");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (assignment.student._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden: You are not authorized to submit for this assignment.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please attach at least one file to submit.",
      });
    }

    if (!["NOT_STARTED", "IN_PROGRESS", "REVISION_REQUIRED"].includes(assignment.status)) {
      return res.status(400).json({
        success: false,
        message: "This assignment cannot be submitted in its current state.",
      });
    }

    const fileEntries = req.files.map((file) => ({
      originalName: file.originalname,
      fileName: file.filename,
      path: `/uploads/submissions/${file.filename}`,
      mimeType: file.mimetype,
      uploadedAt: new Date(),
    }));

    assignment.submissionFiles.push(...fileEntries);
    assignment.studentComment = req.body.studentComment || assignment.studentComment;
    assignment.status = "SUBMITTED";

    await assignment.save();
    await syncTaskStatus(assignment.task?._id || assignment.task);

    const populated = await Assignment.findById(assignment._id)
      .populate("student", "name rollNumber email semester")
      .populate("task", "title category priority dueDate description");

    logger.info(`Assignment submitted: id:${assignment._id}`);

    res.status(200).json({
      success: true,
      message: "Assignment submitted successfully",
      assignment: populated,
    });
  } catch (error) {
    logger.error(`SUBMIT ASSIGNMENT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Resubmit assignment after revision required
const resubmitAssignment = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students may resubmit assignments.",
      });
    }

    const assignment = await Assignment.findById(req.params.id)
      .populate("student", "_id name rollNumber email")
      .populate("task", "title category priority dueDate description");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (assignment.student._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden: You are not authorized to resubmit this assignment.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please attach at least one file to resubmit.",
      });
    }

    if (assignment.status !== "REVISION_REQUIRED") {
      return res.status(400).json({
        success: false,
        message: "Only assignments marked for revision can be resubmitted.",
      });
    }

    const fileEntries = req.files.map((file) => ({
      originalName: file.originalname,
      fileName: file.filename,
      path: `/uploads/submissions/${file.filename}`,
      mimeType: file.mimetype,
      uploadedAt: new Date(),
    }));

    assignment.submissionFiles.push(...fileEntries);
    assignment.studentComment = req.body.studentComment || assignment.studentComment;
    assignment.status = "RESUBMITTED";

    await assignment.save();
    await syncTaskStatus(assignment.task?._id || assignment.task);

    const populated = await Assignment.findById(assignment._id)
      .populate("student", "name rollNumber email semester")
      .populate("task", "title category priority dueDate description");

    logger.info(`Assignment resubmitted: id:${assignment._id}`);

    res.status(200).json({
      success: true,
      message: "Assignment resubmitted successfully",
      assignment: populated,
    });
  } catch (error) {
    logger.error(`RESUBMIT ASSIGNMENT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Assignment Status and review comments
const updateAssignmentStatus = async (req, res) => {
  try {
    const { status, reviewComment } = req.body;
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    if (req.user.role === "student") {
      if (assignment.student.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message:
            "Forbidden: You are not authorized to update this assignment.",
        });
      }

      const allowedStudentStatuses = ["IN_PROGRESS", "NOT_STARTED", "COMPLETED"];
      if (!allowedStudentStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Students may only start, reset, or complete task progress.",
        });
      }

      assignment.status = status;
    } else {
      const allowedAdminStatuses = ["COMPLETED", "REVISION_REQUIRED"];
      if (!allowedAdminStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message:
            "Admins may only approve tasks as COMPLETED or request REVISION_REQUIRED.",
        });
      }

      // Admins can only update assignments they created
      if (req.user && req.user.role === 'admin') {
        if (!assignment.createdBy || assignment.createdBy.toString() !== req.user.id) {
          return res.status(403).json({ success: false, message: 'Forbidden: You cannot update this assignment.' });
        }
      }

      assignment.status = status;
      if (reviewComment) {
        assignment.reviewComments.push({
          reviewer: req.user.id,
          message: reviewComment,
        });
      }
    }

    await assignment.save();
    await syncTaskStatus(assignment.task);

    const populated = await Assignment.findById(assignment._id)
      .populate("student", "name rollNumber email semester")
      .populate("task", "title category priority dueDate description");

    logger.info(`Assignment review updated: id:${assignment._id} status:${assignment.status}`);

    res.status(200).json({
      success: true,
      message: "Assignment status updated successfully",
      assignment: populated,
    });
  } catch (error) {
    logger.error(`UPDATE ASSIGNMENT STATUS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  assignTask,
  getAssignments,
  getAssignmentById,
  deleteAssignment,
  getStudentAssignments,
  submitAssignment,
  resubmitAssignment,
  updateAssignmentStatus,
};
