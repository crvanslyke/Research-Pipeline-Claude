import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Project } from "@shared/schema";
import { ProjectCard } from "./ProjectCard";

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

interface ColumnProps {
  stage: Stage;
  projects: Project[];
  onProjectClick: (project: Project) => void;
}

export function Column({ stage, projects, onProjectClick }: ColumnProps) {
  const { setNodeRef } = useDroppable({
    id: stage,
  });

  return (
    <div className="flex-shrink-0 w-80 flex flex-col h-full max-h-full">
      <div className="mb-3 px-2 flex items-center justify-between">
        <h2 className="font-serif font-bold text-sm text-foreground/80 uppercase tracking-wide">
          {stage}
        </h2>
        <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          {projects.length}
        </span>
      </div>
      
      <div
        ref={setNodeRef}
        className="flex-1 bg-muted/30 rounded-xl p-2 overflow-y-auto border border-transparent hover:border-border/30 transition-colors scrollbar-none"
      >
        <SortableContext
          items={projects.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3 min-h-[100px]">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={onProjectClick}
              />
            ))}
            {projects.length === 0 && (
              <div className="h-24 border-2 border-dashed border-muted-foreground/10 rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground/40 italic">Empty</span>
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
