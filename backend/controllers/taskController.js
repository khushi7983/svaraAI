const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Create a new task
// @route   POST /api/projects/:projectId/tasks
// @access  Private
const createTask = async (req, res) => {
  const { title, status, priority, deadline } = req.body;
  const { projectId } = req.params;

  if (!title || !status || !priority) {
    return res.status(400).json({ message: 'Please add all required fields' });
  }

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  if (project.user.toString() !== req.user.id) {
    return res.status(401).json({ message: 'Not authorized to add task to this project' });
  }

  const task = new Task({
    project: projectId,
    user: req.user._id,
    title,
    status,
    priority,
    deadline: deadline ? new Date(deadline) : undefined,
  });

  const createdTask = await task.save();
  res.status(201).json(createdTask);
};

// @desc    Get tasks by project with filters and pagination
// @route   GET /api/projects/:projectId/tasks
// @access  Private
const getTasks = async (req, res) => {
  const { projectId } = req.params;
  const { status, priority, deadlineStart, deadlineEnd, page = 1, limit = 10 } = req.query;

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  if (project.user.toString() !== req.user.id) {
    return res.status(401).json({ message: 'Not authorized to view tasks for this project' });
  }

  const query = { project: projectId, user: req.user._id };

  if (status) {
    query.status = status;
  }
  if (priority) {
    query.priority = priority;
  }
  if (deadlineStart || deadlineEnd) {
    query.deadline = {};
    if (deadlineStart) {
      query.deadline.$gte = new Date(deadlineStart);
    }
    if (deadlineEnd) {
      query.deadline.$lte = new Date(deadlineEnd);
    }
  }

  const tasks = await Task.find(query)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await Task.countDocuments(query);

  res.status(200).json({
    tasks,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
  });
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  const { title, status, priority, deadline } = req.body;

  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  if (task.user.toString() !== req.user.id) {
    return res.status(401).json({ message: 'Not authorized to update this task' });
  }

  task.title = title || task.title;
  task.status = status || task.status;
  task.priority = priority || task.priority;
  task.deadline = deadline ? new Date(deadline) : task.deadline;

  try {
    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to save task updates' });
  }
  console.log('Update Task:', req.body);
  console.log('Updated Task:', task);
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  if (task.user.toString() !== req.user.id) {
    return res.status(401).json({ message: 'Not authorized to delete this task' });
  }

  await task.deleteOne();
  res.status(200).json({ message: 'Task removed' });
};

module.exports = { createTask, getTasks, updateTask, deleteTask };

