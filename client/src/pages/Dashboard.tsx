import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Column } from "@/components/board/Column";
import { ProjectCard } from "@/components/board/ProjectCard";
import { ProjectDialog } from "@/components/board/ProjectDialog";
import { BulkImportDialog } from "@/components/board/BulkImportDialog";
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from "@/lib/api";
import type { Project } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Plus, Upload, Settings } from "lucide-react";
import { createPortal } from "react-dom";
import { UserButton } from "@clerk/clerk-react";

type Stage = 
  | "Idea"
  | "Literature Review"
  | "Data Collection"
  | "Data Analysis"
  | "Writing"
  | "Revision"
  | "On Hold"
  | "Submitted"
  | "Published";

const STAGES: Stage[] = [
  "Idea",
  "Literature Review",
  "Data Collection",
  "Data Analysis",
  "Writing",
  "Revision",
  "Submitted",
  "Published",
  "On Hold"
];

export default function Dashboard() {
  const { data: projects = [], isLoading } = useProjects();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  
  const [activeId, setActiveId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeProject = projects.find((p) => p.id === active.id);
    if (!activeProject) return;

    if (STAGES.includes(over.id as Stage)) {
      if (activeProject.stage !== over.id) {
        updateProject.mutate({ id: activeProject.id, stage: over.id as string });
      }
      return;
    }

    const overProject = projects.find((p) => p.id === over.id);
    if (overProject && activeProject.stage !== overProject.stage) {
      updateProject.mutate({ id: activeProject.id, stage: overProject.stage });
    }
  };

  const handleAddClick = () => {
    setEditingProject(undefined);
    setIsDialogOpen(true);
  };

  const handleCardClick = (project: Project) => {
    setEditingProject(project);
    setIsDialogOpen(true);
  };

  const handleFormSubmit = (data: any) => {
    if (editingProject) {
      updateProject.mutate({ id: editingProject.id, ...data });
    } else {
      createProject.mutate(data);
    }
  };

  const handleDelete = (id: number) => {
    deleteProject.mutate(id);
  };

  const handleBulkImport = (projects: { title: string; stage: string }[]) => {
    projects.forEach((project) => {
      createProject.mutate({
        title: project.title,
        stage: project.stage,
        priority: "low",
        coauthors: "",
        notes: "",
        dueDate: "",
        tasks: [],
      });
    });
  };

  const activeProject = activeId ? projects.find((p) => p.id === activeId) : null;

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-primary rounded-lg mx-auto animate-pulse"></div>
          <p className="text-muted-foreground">Loading your projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      <header className="h-16 px-6 flex items-center justify-between border-b border-border bg-background/50 backdrop-blur-sm z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center shadow-sm">
            <span className="text-primary-foreground font-serif font-bold text-lg">R</span>
          </div>
          <h1 className="font-serif font-bold text-xl tracking-tight">Research Pipeline</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsBulkImportOpen(true)}
            className="gap-2"
            data-testid="button-bulk-import"
          >
            <Upload className="h-4 w-4" />
            Bulk Import
          </Button>
          <Button onClick={handleAddClick} className="gap-2 shadow-sm" data-testid="button-new-project">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            title="Admin" 
            data-testid="button-admin"
            onClick={() => window.location.href = '/admin'}
          >
            <Settings className="h-4 w-4" />
          </Button>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-full gap-6 min-w-max">
            {STAGES.map((stage) => (
              <Column
                key={stage}
                stage={stage}
                projects={projects.filter((p) => p.stage === stage)}
                onProjectClick={handleCardClick}
              />
            ))}
          </div>

          {createPortal(
            <DragOverlay>
              {activeProject ? (
                <ProjectCard project={activeProject} onClick={() => {}} />
              ) : null}
            </DragOverlay>,
            document.body
          )}
        </DndContext>
      </div>

      <ProjectDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        project={editingProject}
        onSubmit={handleFormSubmit}
        onDelete={handleDelete}
      />

      <BulkImportDialog
        open={isBulkImportOpen}
        onOpenChange={setIsBulkImportOpen}
        onImport={handleBulkImport}
      />
    </div>
  );
}
