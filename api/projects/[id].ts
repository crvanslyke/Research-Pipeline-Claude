import type { VercelRequest, VercelResponse } from '@vercel/node';
import { withAuth } from '../_lib/auth.js';
import { updateProject, deleteProject } from '../_lib/storage.js';
import { insertProjectSchema } from '../../shared/schema.js';
import { z } from 'zod';

async function handler(req: VercelRequest, res: VercelResponse, userId: string) {
  // Extract ID from URL path (e.g., /api/projects/123)
  const urlParts = req.url?.split('/') || [];
  const idParam = urlParts[urlParts.length - 1]?.split('?')[0];
  const projectId = parseInt(idParam || '');

  if (isNaN(projectId)) {
    return res.status(400).json({ message: "Invalid project ID" });
  }

  if (req.method === 'PATCH') {
    try {
      const projectData = insertProjectSchema.partial().parse(req.body);
      const project = await updateProject(projectId, userId, projectData);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      return res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      console.error("Error updating project:", error);
      return res.status(500).json({ message: "Failed to update project" });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const deleted = await deleteProject(projectId, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      return res.status(204).send(null);
    } catch (error) {
      console.error("Error deleting project:", error);
      return res.status(500).json({ message: "Failed to delete project" });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

export default withAuth(handler);
