const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const logger = require("../middleware/logger");
const { PASSWORD_REGEX } = require("../utils/validation");

// Student Login
const studentLogin = async (req, res) => {
  try {
    const { rollNumber, password } = req.body;
    const identifier = rollNumber?.trim();

    if (!identifier || !password) {
      logger.warn(`Student login failed - missing credentials`);
      return res.status(400).json({
        success: false,
        message: "Please enter roll number or email and password",
      });
    }

    const student = await Student.findOne({
      $or: [
        { rollNumber: identifier },
        { email: identifier.toLowerCase() },
      ],
    });

    if (!student) {
      logger.warn(`Student login failed - not found rollNumber:${rollNumber}`);
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    if (student.status === "inactive") {
      logger.warn(`Student login failed - inactive account rollNumber:${rollNumber}`);
      return res.status(403).json({
        success: false,
        message: "Your account is deactivated. Please contact support.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      student.password
    );

    if (!isMatch) {
      logger.warn(`Student login failed - invalid password rollNumber:${rollNumber}`);
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: student._id,
        rollNumber: student.rollNumber,
        role: "student",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    logger.info(`Student login success: rollNumber:${student.rollNumber} id:${student._id}`);

    res.status(200).json({
      success: true,
      message: "Student Login Successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        mobile: student.mobile,
        semester: student.semester,
        role: "student",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Student Registration (self-register)
const registerStudent = async (req, res) => {
  try {
    const { name, rollNumber, email, mobile, semester, password } = req.body;

    if (!name || !rollNumber || !email || !mobile || !semester || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Check if rollNumber or email already exists
    const existing = await Student.findOne({
      $or: [{ rollNumber }, { email: email.toLowerCase() }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A student with that roll number or email already exists",
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const student = await Student.create({
      name,
      rollNumber,
      email: email.toLowerCase(),
      mobile,
      semester,
      password: hashed,
      createdBy: null,
    });

    const token = jwt.sign(
      { id: student._id, rollNumber: student.rollNumber, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        mobile: student.mobile,
        semester: student.semester,
        role: "student",
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Student Profile (Protected)
const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password");
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }
    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Student Update Profile (Protected)
const studentUpdateProfile = async (req, res) => {
  try {
    const { email, mobile } = req.body;

    const student = await Student.findById(req.user.id);
    if (!student) {
      logger.warn(`Student update failed - not found id:${req.user.id}`);
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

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

    if (mobile) student.mobile = mobile;

    await student.save();

    logger.info(`Student updated: id:${student._id}`);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      student: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        mobile: student.mobile,
        semester: student.semester,
        role: "student",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Student Change Password (Protected)
const studentChangePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      logger.warn(`Student change password failed - missing passwords`);
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }
    if (!PASSWORD_REGEX.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be 8-72 characters and include uppercase, lowercase, number, and special character",
      });
    }

    const student = await Student.findById(req.user.id);
    if (!student) {
      logger.warn(`Student change password failed - not found id:${req.user.id}`);
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, student.password);
    if (!isMatch) {
      logger.warn(`Student change password failed - incorrect password`);
      return res.status(400).json({
        success: false,
        message: "Incorrect current password",
      });
    }

    student.password = await bcrypt.hash(newPassword, 10);
    await student.save();

    logger.info(`Student password changed: id:${student._id}`);

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  studentLogin,
  registerStudent,
  getStudentProfile,
  studentUpdateProfile,
  studentChangePassword,
};
