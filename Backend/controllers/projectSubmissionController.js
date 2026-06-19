const ProjectSubmission = require("../models/ProjectSubmission");
const Project = require("../models/Project");
const ProjectMilestone = require("../models/ProjectMilestone");
const ProjectAssignment = require("../models/ProjectAssignment");
const Student = require("../models/Student");
const logger = require("../middleware/logger");
const {
  syncProjectSubmissionCascade,
} = require("../utils/statusSync");

// Submit deliverable for a milestone
const submitMilestone = async (req, res) => {
  try {
    const { milestoneId, studentComment } = req.body;
    const { projectId } = req.params;

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only students can submit milestone deliverables.",
      });
    }

    if (!milestoneId) {
      return res.status(400).json({
        success: false,
        message: "Milestone ID is required",
      });
    }

    const assignment = await ProjectAssignment.findOne({
      project: projectId,
      student: req.user.id,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "No project assignment found for this student.",
      });
    }

    const milestone = await ProjectMilestone.findById(milestoneId);
    if (!milestone || milestone.project.toString() !== projectId) {
      return res.status(404).json({
        success: false,
        message: "Project Milestone not found.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please attach at least one deliverable file.",
      });
    }

    const fileEntries = req.files.map((file) => ({
      originalName: file.originalname,
      fileName: file.filename,
      path: `/uploads/submissions/${file.filename}`,
      mimeType: file.mimetype,
      uploadedAt: new Date(),
    }));

    // Find existing submission or create a new one
    let submission = await ProjectSubmission.findOne({
      project: projectId,
      milestone: milestoneId,
      student: req.user.id,
    });

    if (submission) {
      submission.submissionFiles.push(...fileEntries);
      submission.studentComment = studentComment || submission.studentComment;
      submission.status = "SUBMITTED";
      await submission.save();
    } else {
      submission = await ProjectSubmission.create({
        project: projectId,
        milestone: milestoneId,
        student: req.user.id,
        submissionFiles: fileEntries,
        studentComment,
        status: "SUBMITTED",
      });
    }

    await syncProjectSubmissionCascade({
      projectId,
      studentId: req.user.id,
      milestoneId,
    });

    logger.info(`Milestone submission recorded for milestone:${milestoneId} by student:${req.user.id}`);

    res.status(200).json({
      success: true,
      message: "Milestone deliverable submitted successfully",
      submission,
    });
  } catch (error) {
    logger.error(`SUBMIT MILESTONE ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin Review milestone submission
const reviewMilestone = async (req, res) => {
  try {
    const { status, reviewComment } = req.body;
    const { id } = req.params; // Submission ID

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only admins can review deliverables.",
      });
    }

    if (!["APPROVED", "REVISION_REQUIRED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review status. Must be APPROVED or REVISION_REQUIRED",
      });
    }

    const submission = await ProjectSubmission.findById(id)
      .populate("project")
      .populate("milestone")
      .populate("student");

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Project Submission not found",
      });
    }

    if (submission.project.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not own this project.",
      });
    }

    submission.status = status;
    if (reviewComment) {
      submission.reviewComments.push({
        reviewer: req.user.id,
        message: reviewComment,
        createdAt: new Date(),
      });
    }
    await submission.save();

    await syncProjectSubmissionCascade({
      projectId: submission.project._id,
      studentId: submission.student._id,
      milestoneId: submission.milestone._id,
    });

    logger.info(`Milestone reviewed: submission:${id} status:${status} progress updated`);

    res.status(200).json({
      success: true,
      message: `Milestone submission successfully marked as ${status}`,
      submission,
    });
  } catch (error) {
    logger.error(`REVIEW MILESTONE ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin get all pending reviews
const getProjectReviews = async (req, res) => {
  try {
    const adminProjects = await Project.find({ createdBy: req.user.id }).select("_id");
    const projectIds = adminProjects.map((p) => p._id);

    const submissions = await ProjectSubmission.find({
      project: { $in: projectIds },
      status: "SUBMITTED",
    })
      .populate("project", "title category")
      .populate("milestone", "title description dueDate")
      .populate("student", "name rollNumber email semester")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      submissions,
    });
  } catch (error) {
    logger.error(`GET PROJECT REVIEWS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Student view assigned projects
const getStudentProjects = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Student access only.",
      });
    }

    const assignments = await ProjectAssignment.find({ student: req.user.id })
      .populate("project", "title description category priority dueDate status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      assignments,
    });
  } catch (error) {
    logger.error(`GET STUDENT PROJECTS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Student view specific project details (including milestones + submission status)
const getStudentProjectDetails = async (req, res) => {
  try {
    const { id } = req.params; // Project ID

    const assignment = await ProjectAssignment.findOne({
      project: id,
      student: req.user.id,
    }).populate("project", "title description category priority dueDate status");

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Project assignment not found for this student.",
      });
    }

    const milestones = await ProjectMilestone.find({ project: id }).sort({ dueDate: 1 });

    // Fetch student's submissions for this project's milestones
    const submissions = await ProjectSubmission.find({
      project: id,
      student: req.user.id,
    });

    res.status(200).json({
      success: true,
      assignment,
      milestones,
      submissions,
    });
  } catch (error) {
    logger.error(`GET STUDENT PROJECT DETAILS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Student Dashboard stats
const getStudentProjectStats = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [assignedProjects, activeProjects, completedProjects] = await Promise.all([
      ProjectAssignment.countDocuments({ student: studentId }),
      ProjectAssignment.countDocuments({ student: studentId, status: "IN_PROGRESS" }),
      ProjectAssignment.countDocuments({ student: studentId, status: "COMPLETED" }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        assignedProjects,
        activeProjects,
        completedProjects,
      },
    });
  } catch (error) {
    logger.error(`GET STUDENT PROJECT STATS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  submitMilestone,
  reviewMilestone,
  getProjectReviews,
  getStudentProjects,
  getStudentProjectDetails,
  getStudentProjectStats,
};
