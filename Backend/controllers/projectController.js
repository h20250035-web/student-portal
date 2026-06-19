const Project = require("../models/Project");
const ProjectMilestone = require("../models/ProjectMilestone");
const ProjectAssignment = require("../models/ProjectAssignment");
const ProjectSubmission = require("../models/ProjectSubmission");
const Student = require("../models/Student");
const logger = require("../middleware/logger");
const { escapeRegex, PRIORITIES, PROJECT_ASSIGNMENT_STATUSES } = require("../utils/validation");

// Create Project
const createProject = async (req, res) => {
  try {
    const { title, description, category, priority, dueDate, teamSize, milestones } = req.body;

    if (!title || !description || !category || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const existingProject = await Project.findOne({ title, createdBy: req.user.id });
    if (existingProject) {
      return res.status(409).json({
        success: false,
        message: "A project with this title already exists",
      });
    }

    const project = await Project.create({
      title,
      description,
      category,
      priority: priority || "Medium",
      dueDate,
      teamSize: teamSize || 1,
      createdBy: req.user.id,
      status: "Pending",
    });

    let createdMilestones = [];
    if (milestones && Array.isArray(milestones) && milestones.length > 0) {
      const milestonesData = milestones.map((m) => ({
        project: project._id,
        title: m.title,
        description: m.description,
        dueDate: m.dueDate,
        status: "NOT_STARTED",
      }));
      createdMilestones = await ProjectMilestone.insertMany(milestonesData);
    }

    logger.info(`Project created successfully: id:${project._id} by:${req.user.id}`);

    res.status(201).json({
      success: true,
      message: "Project and milestones created successfully",
      project,
      milestones: createdMilestones,
    });
  } catch (error) {
    logger.error(`CREATE PROJECT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Projects (Admin perspective)
const getProjects = async (req, res) => {
  try {
    const { search, priority, page = 1, limit = 10 } = req.query;
    const query = { createdBy: req.user.id };

    if (PRIORITIES.includes(priority)) query.priority = priority;
    if (search) {
      const safeSearch = escapeRegex(search).slice(0, 80);
      query.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (safePage - 1) * safeLimit;

    const [projects, total] = await Promise.all([
      Project.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),
      Project.countDocuments(query),
    ]);

    const projectIds = projects.map((project) => project._id);
    const [assignmentRows, pendingSubmissionRows] = await Promise.all([
      ProjectAssignment.aggregate([
        { $match: { project: { $in: projectIds } } },
        {
          $group: {
            _id: "$project",
            assignmentCount: { $sum: 1 },
            averageProgress: { $avg: "$progress" },
            completedAssignments: {
              $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
            },
          },
        },
      ]),
      ProjectSubmission.aggregate([
        { $match: { project: { $in: projectIds }, status: "SUBMITTED" } },
        { $group: { _id: "$project", pendingSubmissions: { $sum: 1 } } },
      ]),
    ]);

    const assignmentMap = new Map(assignmentRows.map((row) => [row._id.toString(), row]));
    const pendingMap = new Map(pendingSubmissionRows.map((row) => [row._id.toString(), row.pendingSubmissions]));
    const enrichedProjects = projects.map((project) => {
      const item = project.toObject();
      const rollup = assignmentMap.get(project._id.toString());
      item.progress = rollup ? Math.round(rollup.averageProgress || 0) : 0;
      item.assignmentCount = rollup?.assignmentCount || 0;
      item.completedAssignments = rollup?.completedAssignments || 0;
      item.pendingSubmissions = pendingMap.get(project._id.toString()) || 0;
      return item;
    });

    res.status(200).json({
      success: true,
      projects: enrichedProjects,
      total,
      pages: Math.ceil(total / safeLimit),
      page: safePage,
    });
  } catch (error) {
    logger.error(`GET PROJECTS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Project By ID
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Admins can only view projects they created
    if (req.user.role === "admin" && project.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not own this project.",
      });
    }
    if (req.user.role === "student") {
      const assignment = await ProjectAssignment.findOne({
        project: project._id,
        student: req.user.id,
      });
      if (!assignment) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You are not assigned this project.",
        });
      }
    }

    const [milestones, assignments, submissions] = await Promise.all([
      ProjectMilestone.find({ project: project._id }).sort({ dueDate: 1 }),
      ProjectAssignment.find({ project: project._id }).populate("student", "name rollNumber email semester"),
      ProjectSubmission.find({ project: project._id })
        .populate("student", "name rollNumber email semester")
        .populate("milestone", "title dueDate status")
        .sort({ createdAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      project,
      milestones,
      assignments,
      submissions,
    });
  } catch (error) {
    logger.error(`GET PROJECT BY ID ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Project
const updateProject = async (req, res) => {
  try {
    const { title, description, category, priority, dueDate, status, teamSize, milestones } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (project.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You cannot modify this project.",
      });
    }

    if (title) project.title = title;
    if (description) project.description = description;
    if (category) project.category = category;
    if (priority) project.priority = priority;
    if (dueDate) project.dueDate = dueDate;
    if (status) project.status = status;
    if (teamSize) project.teamSize = teamSize;

    await project.save();

    // Sync Milestones
    if (milestones && Array.isArray(milestones)) {
      // Remove current project milestones that aren't sent anymore, or sync them
      const sentMilestoneIds = milestones.filter((m) => m._id).map((m) => m._id.toString());
      await ProjectMilestone.deleteMany({ project: project._id, _id: { $nin: sentMilestoneIds } });

      for (const m of milestones) {
        if (m._id) {
          await ProjectMilestone.findByIdAndUpdate(m._id, {
            title: m.title,
            description: m.description,
            dueDate: m.dueDate,
            status: m.status || "NOT_STARTED",
          });
        } else {
          await ProjectMilestone.create({
            project: project._id,
            title: m.title,
            description: m.description,
            dueDate: m.dueDate,
            status: "NOT_STARTED",
          });
        }
      }
    }

    const updatedMilestones = await ProjectMilestone.find({ project: project._id }).sort({ dueDate: 1 });

    logger.info(`Project updated: id:${project._id}`);

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
      milestones: updatedMilestones,
    });
  } catch (error) {
    logger.error(`UPDATE PROJECT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (project.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You cannot delete this project.",
      });
    }

    // Cascade deletes
    await Promise.all([
      Project.findByIdAndDelete(project._id),
      ProjectMilestone.deleteMany({ project: project._id }),
      ProjectAssignment.deleteMany({ project: project._id }),
      ProjectSubmission.deleteMany({ project: project._id }),
    ]);

    logger.info(`Project deleted (cascaded): id:${project._id}`);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    logger.error(`DELETE PROJECT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Assign Project
const assignProject = async (req, res) => {
  try {
    const { project, student } = req.body;

    if (!project || !student) {
      return res.status(400).json({
        success: false,
        message: "Project and Student are required",
      });
    }

    const projectExists = await Project.findById(project);
    const studentExists = await Student.findById(student);

    if (!projectExists || !studentExists) {
      return res.status(404).json({
        success: false,
        message: "Project or Student not found",
      });
    }

    if (projectExists.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not own this project.",
      });
    }

    if (!studentExists.createdBy || studentExists.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Student does not belong to your workspace.",
      });
    }
    if (studentExists.status === "inactive") {
      return res.status(400).json({
        success: false,
        message: "Inactive students cannot be assigned to projects.",
      });
    }

    const existingAssignment = await ProjectAssignment.findOne({ project, student });
    if (existingAssignment) {
      return res.status(409).json({
        success: false,
        message: "This project is already assigned to this student",
      });
    }

    const assignment = await ProjectAssignment.create({
      project,
      student,
      assignedBy: req.user.id,
      status: "NOT_STARTED",
      progress: 0,
    });

    logger.info(`Project assigned: id:${assignment._id}`);

    res.status(201).json({
      success: true,
      message: "Project assigned successfully",
      assignment,
    });
  } catch (error) {
    logger.error(`ASSIGN PROJECT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Assignments
const getProjectAssignments = async (req, res) => {
  try {
    const query = { assignedBy: req.user.id };
    const { student, status } = req.query;

    if (student) query.student = student;
    if (PROJECT_ASSIGNMENT_STATUSES.includes(status)) query.status = status;

    const assignments = await ProjectAssignment.find(query)
      .populate("project", "title category priority dueDate status")
      .populate("student", "name rollNumber email semester")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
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

// Delete/Revoke Assignment
const deleteProjectAssignment = async (req, res) => {
  try {
    const assignment = await ProjectAssignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Project assignment not found",
      });
    }

    if (assignment.assignedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You cannot delete this project assignment.",
      });
    }

    await ProjectAssignment.findByIdAndDelete(req.params.id);

    // Also delete submissions associated with this assignment
    await ProjectSubmission.deleteMany({ project: assignment.project, student: assignment.student });

    logger.info(`Project assignment revoked: id:${req.params.id}`);

    res.status(200).json({
      success: true,
      message: "Project assignment deleted successfully",
    });
  } catch (error) {
    logger.error(`DELETE PROJECT ASSIGNMENT ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin Dashboard stats
const getAdminProjectStats = async (req, res) => {
  try {
    const adminId = req.user.id;

    const adminProjects = await Project.find({ createdBy: adminId }).select("_id");
    const projectIds = adminProjects.map((project) => project._id);

    const [totalProjects, activeProjects, completedProjects, pendingReviews] = await Promise.all([
      Project.countDocuments({ createdBy: adminId }),
      Project.countDocuments({ createdBy: adminId, status: "In Progress" }),
      Project.countDocuments({ createdBy: adminId, status: "Completed" }),
      ProjectSubmission.countDocuments({
        project: { $in: projectIds },
        status: "SUBMITTED",
      }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        activeProjects,
        completedProjects,
        pendingReviews,
      },
    });
  } catch (error) {
    logger.error(`GET ADMIN STATS ERROR: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  assignProject,
  getProjectAssignments,
  deleteProjectAssignment,
  getAdminProjectStats,
};
