const express = require('express');
const { createProject, getProjects, deleteProject } = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').post(protect, createProject).get(protect, getProjects);
router.route('/:id').delete(protect, deleteProject);

module.exports = router;


