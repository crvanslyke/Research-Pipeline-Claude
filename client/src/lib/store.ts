import { useState, useEffect } from "react";
import { nanoid } from "nanoid";

export type Stage = 
  | "Idea"
  | "Literature Review"
  | "Data Collection"
  | "Data Analysis"
  | "Writing"
  | "Revision"
  | "Submitted"
  | "Published";

export const STAGES: Stage[] = [
  "Idea",
  "Literature Review",
  "Data Collection",
  "Data Analysis",
  "Writing",
  "Revision",
  "Submitted",
  "Published"
];

export interface Task {
  id: string;
  label: string;
  done: boolean;
}

export interface Project {
  id: string;
  title: string;
  stage: Stage;
  coauthors?: string;
  notes?: string;
  dueDate?: string; // ISO date string
  tasks?: Task[];
  createdAt: number;
}

const STORAGE_KEY = "research-pipeline-data";

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Impact of AI on Academic Writing",
    stage: "Data Analysis",
    coauthors: "J. Doe, A. Smith",
    notes: "Running regression analysis on survey data.",
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tasks: [
      { id: "t1", label: "Clean dataset", done: true },
      { id: "t2", label: "Run regression models", done: true },
      { id: "t3", label: "Generate figures", done: false },
    ],
    createdAt: Date.now(),
  },
  {
    id: "2",
    title: "Urban Planning in 2050",
    stage: "Idea",
    coauthors: "",
    notes: "Need to gather initial datasets from city councils.",
    tasks: [
      { id: "t1", label: "Define research scope", done: false },
      { id: "t2", label: "Contact stakeholders", done: false },
    ],
    createdAt: Date.now() - 10000,
  },
  {
    id: "3",
    title: "Review of Quantum Computing Algorithms",
    stage: "Writing",
    coauthors: "M. Johnson",
    notes: "Drafting the section on error correction.",
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tasks: [
      { id: "t1", label: "Draft introduction", done: true },
      { id: "t2", label: "Write methods", done: false },
      { id: "t3", label: "Review with coauthor", done: false },
    ],
    createdAt: Date.now() - 20000,
  }
];

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse projects", e);
      }
    }
    return DEFAULT_PROJECTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const addProject = (data: Omit<Project, "id" | "createdAt">) => {
    const newProject: Project = {
      ...data,
      id: nanoid(),
      createdAt: Date.now(),
    };
    setProjects((prev) => [...prev, newProject]);
  };

  const updateProject = (id: string, data: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const moveProject = (id: string, newStage: Stage) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stage: newStage } : p))
    );
  };

  return {
    projects,
    addProject,
    updateProject,
    deleteProject,
    moveProject,
  };
}
