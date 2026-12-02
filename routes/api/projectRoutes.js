import express from 'express';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import { authMiddleware } from '../../utils/auth.js';
import { findOwnedProject } from '../../utils/ownership.js';

const router = express.Router();

router.use(authMiddleware);

// CREATE: POST /api/projects
router.post('/', async (req, res) => {
  try {
    const project = await Project.create({
      name: req.body.name,
      description: req.body.description,
      user: req.user._id,
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET ALL: GET /api/projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ONE: GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const { project, error } = await findOwnedProject(
      req.params.id,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE: PUT /api/projects/:id
router.put('/:id', async (req, res) => {
  try {
    const { project, error } = await findOwnedProject(
      req.params.id,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });

    // Only change what was sent. The owner can never be changed.
    if (req.body.name !== undefined) project.name = req.body.name;
    if (req.body.description !== undefined)
      project.description = req.body.description;

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE: DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  try {
    const { project, error } = await findOwnedProject(
      req.params.id,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
