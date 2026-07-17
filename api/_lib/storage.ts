import { db } from './db.js';
import { users, projects, type User, type Project, type InsertProject } from '../../shared/schema.js';
import { eq, and, desc } from 'drizzle-orm';

export async function getUser(id: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
}

export async function getProjects(userId: string): Promise<Project[]> {
  return await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.createdAt));
}

export async function getProject(id: number, userId: string): Promise<Project | undefined> {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, userId)));
  return project;
}

export async function createProject(userId: string, projectData: InsertProject): Promise<Project> {
  const [project] = await db
    .insert(projects)
    .values({ ...projectData, userId })
    .returning();
  return project;
}

export async function updateProject(
  id: number,
  userId: string,
  projectData: Partial<InsertProject>
): Promise<Project | undefined> {
  const [project] = await db
    .update(projects)
    .set(projectData)
    .where(and(eq(projects.id, id), eq(projects.userId, userId)))
    .returning();
  return project;
}

export async function deleteProject(id: number, userId: string): Promise<boolean> {
  const result = await db
    .delete(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, userId)))
    .returning();
  return result.length > 0;
}
