const Task = require("../models/Task");
const Assignment = require("../models/Assignment");
const logger = require("../middleware/logger");
const { escapeRegex, PRIORITIES, TASK_STATUSES } = require("../utils/validation");

// Add Task
const addTask = async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      priority,
      dueDate,
    } = req.body;

    if (
      !title ||
      !category ||
      !description ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const task = await Task.create({
      title,
      category,
      description,
      priority,
      dueDate,
      createdBy: req.user.id,
    });

    logger.info(`Task created: id:${task._id} title:${task.title}`);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Tasks
const getTasks = async (req, res) => {
  try {
    const { search, priority, status, page = 1, limit = 10 } = req.query;

    const query = {};

    if (search) {
      const safeSearch = escapeRegex(search).slice(0, 80);
      query.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (PRIORITIES.includes(priority)) {
      query.priority = priority;
    }

    if (TASK_STATUSES.includes(status)) {
      query.status = status;
    }

    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (safePage - 1) * safeLimit;

    // Scope by role: admins only see their tasks; students see only assigned tasks
    if (req.user && req.user.role === "admin") {
      query.createdBy = req.user.id;
      const [tasks, total] = await Promise.all([
        Task.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(safeLimit),
        Task.countDocuments(query),
      ]);

      return res.status(200).json({
        success: true,
        count: tasks.length,
        total,
        pages: Math.ceil(total / safeLimit),
        page: safePage,
        tasks,
      });
    }

    // If student, return tasks assigned to them via assignments
    if (req.user && req.user.role === "student") {
      const assignments = await Assignment.find({ student: req.user.id }).populate('task');
      const tasks = assignments.map(a => a.task).filter(Boolean);
      return res.status(200).json({ success: true, count: tasks.length, total: tasks.length, pages: 1, page: 1, tasks });
    }

    // Fallback: non-authenticated or other roles
    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),
      Task.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      pages: Math.ceil(total / safeLimit),
      page: safePage,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Task By ID
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Admins can only access their own tasks
    if (req.user && req.user.role === 'admin') {
      if (!task.createdBy || task.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: You cannot access this task.' });
      }
    }

    // Students can only access tasks assigned to them
    if (req.user && req.user.role === 'student') {
      const assignment = await Assignment.findOne({ task: task._id, student: req.user.id });
      if (!assignment) {
        return res.status(403).json({ success: false, message: 'Forbidden: You are not assigned this task.' });
      }
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      priority,
      dueDate,
      status,
    } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      logger.warn(`Task update failed - not found id:${req.params.id}`);
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // FIX C-6: Authorize BEFORE making any field changes
    if (req.user && req.user.role === 'admin') {
      if (!task.createdBy || task.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: You cannot modify this task.' });
      }
    }

    if (title) task.title = title;
    if (category) task.category = category;
    if (description) task.description = description;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;
    if (status) task.status = status;

    await task.save();

    logger.info(`Task updated: id:${task._id}`);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      logger.warn(`Task delete failed - not found id:${req.params.id}`);

      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Only allow admins to delete their own tasks
    if (req.user && req.user.role === 'admin') {
      if (!task.createdBy || task.createdBy.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Forbidden: You cannot delete this task.' });
      }
    }

    await Assignment.deleteMany({ task: task._id });
    await Task.findByIdAndDelete(req.params.id);

    logger.info(`Task deleted: id:${req.params.id}`);

    res.status(200).json({
      success: true,
      message:
        "Task and its associated student assignments deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
