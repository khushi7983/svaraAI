const Project = require('../models/Project');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  const { name, description } = req.body;

  if (!name || !description) {
    res.status(400).json({ message: 'Please add all fields' });
  }

  const project = new Project({
    user: req.user._id,
    name,
    description,
  });

  const createdProject = await project.save();
  res.status(201).json(createdProject);
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  const projects = await Project.find({ user: req.user._id });
  res.status(200).json(projects);
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (project) {
    if (project.user.toString() !== req.user.id) {
      res.status(401).json({ message: 'Not authorized to delete this project' });
    }
    await project.deleteOne();
    res.status(200).json({ message: 'Project removed' });
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
};

module.exports = { createProject, getProjects, deleteProject };


