import mongoose from 'mongoose';
import Project from '../models/Project.js';

// Does the user own this project
export const findOwnedProject = async (projectId, userId) => {
  if (!mongoose.isValidObjectId(projectId)) {
    return { error: { status: 400, message: 'Invalid project ID' } };
  }

  const project = await Project.findById(projectId);

  // doesn't exits
  if (!project) {
    return { error: { status: 404, message: 'Project not found' } };
  }

  // your are not allowed
  if (project.user.toString() !== userId) {
    return { error: { status: 403, message: 'Forbidden: not your project' } };
  }

  return { project };
};
