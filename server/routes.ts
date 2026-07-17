import type { Express, Response } from "express";
import { storage } from "./storage";
import { setupClerkAuth, isAuthenticated, upsertClerkUser } from "./clerkAuth";
import { insertProjectSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<void> {
  setupClerkAuth(app);

  app.get('/api/auth/user', isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.clerkUserId;
      let user = await storage.getUser(userId);
      if (!user) {
        await upsertClerkUser(userId);
        user = await storage.getUser(userId);
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get('/api/projects', isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.clerkUserId;
      const projects = await storage.getProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.clerkUserId;
      
      // Ensure user exists before creating project
      let user = await storage.getUser(userId);
      if (!user) {
        await upsertClerkUser(userId);
      }
      
      const projectData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(userId, projectData);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.patch('/api/projects/:id', isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.clerkUserId;
      const projectId = parseInt(req.params.id);
      const projectData = insertProjectSchema.partial().parse(req.body);
      
      const project = await storage.updateProject(projectId, userId, projectData);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid project data", errors: error.errors });
      }
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete('/api/projects/:id', isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.clerkUserId;
      const projectId = parseInt(req.params.id);
      
      const deleted = await storage.deleteProject(projectId, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });
}
