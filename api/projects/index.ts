import type { VercelRequest, VercelResponse } from '@vercel/node';
import { withAuth, upsertClerkUser } from '../_lib/auth.js';
import { getProjects, createProject, getUser } from '../_lib/storage.js';
import { insertProjectSchema } from '../../shared/schema.js';
import { z } from 'zod';

async function handler(req: VercelRequest, res: VercelResponse, userId: string) {
  if (req.method === 'GET') {
    try {
      const projects = await getProjects(userId);
      return res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      return res.status(500).json({ message: "Failed to fetch projects" });
    }
  }

  if (req.method === 'POST') {
    try {
      let user = await getUser(userId);
      if (!user) {
        await upsertClerkUser(userId);
      }

      const projectData = insertProjectSchema.parse(req.body);
      const project = await createProject(userId, projectData);
      return res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      console.error("Error creating project:", error);
      return res.status(500).json({ message: "Failed to create project" });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

export default withAuth(handler);
