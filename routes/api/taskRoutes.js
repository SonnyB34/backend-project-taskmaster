import express from 'express';
import mongoose from 'mongoose';
import Task from '../../models/Task.js';
import { authMiddleware } from '../../utils/auth.js';
import { findOwnedProject } from '../../utils/ownership.js';

const router = express.Router();

router.use(authMiddleware);

// CREATE A TASK: POST /api/projects/:projectId/tasks
router.post('/projects/:projectId/tasks', async (req, res) => {
  try {
    const { project, error } = await findOwnedProject(
      req.params.projectId,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });

    const task = await Task.create({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      project: project._id,
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET ALL TASKS FOR A PROJECT: GET /api/projects/:projectId/tasks
router.get('/projects/:projectId/tasks', async (req, res) => {
  try {
    const { project, error } = await findOwnedProject(
      req.params.projectId,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });

    const tasks = await Task.find({ project: project._id });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const findOwnedTask = async (taskId, userId) => {
  if (!mongoose.isValidObjectId(taskId)) {
    return { error: { status: 400, message: 'Invalid task ID' } };
  }

  const task = await Task.findById(taskId);
  if (!task) return { error: { status: 404, message: 'Task not found' } };

  const { error } = await findOwnedProject(task.project, userId);
  if (error) return { error };

  return { task };
};

// UPDATE A TASK: PUT /api/tasks/:taskId
router.put('/tasks/:taskId', async (req, res) => {
  try {
    const { task, error } = await findOwnedTask(
      req.params.taskId,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });

    if (req.body.title !== undefined) task.title = req.body.title;
    if (req.body.description !== undefined)
      task.description = req.body.description;
    if (req.body.status !== undefined) task.status = req.body.status;

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE A TASK: DELETE /api/tasks/:taskId
router.delete('/tasks/:taskId', async (req, res) => {
  try {
    const { task, error } = await findOwnedTask(
      req.params.taskId,
      req.user._id,
    );
    if (error) return res.status(error.status).json({ message: error.message });

    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
