const Student = require("../models/Student");
const Assignment = require("../models/Assignment");
const ProjectAssignment = require("../models/ProjectAssignment");
const ProjectSubmission = require("../models/ProjectSubmission");
const bcrypt = require("bcryptjs");
const logger = require("../middleware/logger");
const { escapeRegex } = require("../utils/validation");

// Add Student
const addStudent = async (req, res) => {
  try {
    const {
      name,
      rollNumber,
      email,
      mobile,
      semester,
      password,
    } = req.body;

    if (
      !name ||
      !rollNumber ||
      !email ||
      !mobile ||
      !semester ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const existingStudent = await Student.findOne({
      $or: [{ email }, { rollNumber }],
    });

    if (existingStudent) {
      logger.warn(`Student create failed - exists: ${email} / ${rollNumber}`);
      return res.status(409).json({
        success: false,
        message: "Student with this email or roll number already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = await Student.create({
      name,
      rollNumber,
      email,
      mobile,
      semester: Number(semester),
      password: hashedPassword,
      createdBy: req.user?.id,
    });

    logger.info(`Student created: ${student.email} id:${student._id}`);

    res.status(201).json({
      success: true,
      message: "Student added successfully",
      student: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        mobile: student.mobile,
        semester: student.semester,
        status: student.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add student",
    });
  }
};

// Get Students (with search, pagination, and filters)
const getStudents = async (req, res) => {
  try {
    const { search, semester, status, page = 1, limit = 10 } = req.query;

    const query = {};

    // Search query (matches name, email, or rollNumber)
    if (search) {
      const safeSearch = escapeRegex(search).slice(0, 80);
      query.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { rollNumber: { $regex: safeSearch, $options: "i" } },
      ];
    }

    // Filters
    if (semester) {
      query.semester = Number(semester);
    }
    if (["active", "inactive"].includes(status)) {
      query.status = status;
    }

    // Pagination calculations
    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (safePage - 1) * safeLimit;

    // Scope to current admin
    if (req.user && req.user.role === "admin") {
      query.createdBy = req.user.id;
    }

    const [students, total] = await Promise.all([
      Student.find(query)
        .select("-password")  // FIX H-3: Never expose password hashes
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),
      Student.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      pages: Math.ceil(total / safeLimit),
      page: safePage,
      students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
    });
  }
};

// Get Student By ID
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select("-password");
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Admins can only access their students
    if (req.user && req.user.role === "admin") {
      if (!student.createdBy || student.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Forbidden: You cannot access this student." });
      }
    }
    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch student",
    });
  }
};

// Update Student  — FIX C-6: Authorization check moved BEFORE any mutations
const updateStudent = async (req, res) => {
  try {
    const { name, rollNumber, email, mobile, semester, status, password } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      logger.warn(`Student update failed - not found id:${req.params.id}`);
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // FIX C-6: Authorize BEFORE making any changes
    if (req.user && req.user.role === "admin") {
      if (!student.createdBy || student.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Forbidden: You cannot modify this student." });
      }
    }

    // Check if another student has the same email or roll number
    if (email && email !== student.email) {
      const emailExists = await Student.findOne({ email });
      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: "Email already in use",
        });
      }
      student.email = email;
    }

    if (rollNumber && rollNumber !== student.rollNumber) {
      const rollExists = await Student.findOne({ rollNumber });
      if (rollExists) {
        return res.status(409).json({
          success: false,
          message: "Roll number already in use",
        });
      }
      student.rollNumber = rollNumber;
    }

    if (name) student.name = name;
    if (mobile) student.mobile = mobile;
    if (semester) student.semester = Number(semester);
    if (status) student.status = status;

    if (password) {
      student.password = await bcrypt.hash(password, 10);
    }

    await student.save();

    logger.info(`Student updated: id:${student._id}`);

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        mobile: student.mobile,
        semester: student.semester,
        status: student.status,
        createdAt: student.createdAt,
        updatedAt: student.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update student",
    });
  }
};

// Delete Student (with cascading deletes for their assignments)
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      logger.warn(`Student delete failed - not found id:${req.params.id}`);
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Only allow admins to delete their own students
    if (req.user && req.user.role === "admin") {
      if (!student.createdBy || student.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Forbidden: You cannot delete this student." });
      }
    }

    // Cascading delete: remove all related records
    await Promise.all([
      Assignment.deleteMany({ student: student._id }),
      ProjectAssignment.deleteMany({ student: student._id }),
      ProjectSubmission.deleteMany({ student: student._id }),
    ]);

    // Delete student
    await Student.findByIdAndDelete(req.params.id);

    logger.info(`Student deleted: id:${req.params.id}`);

    res.status(200).json({
      success: true,
      message: "Student and their associated data deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete student",
    });
  }
};

module.exports = {
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
