import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Project } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { GripVertical, Calendar } from "lucide-react";

interface ProjectCardProps {
  project: Project;
  onClick: (project: Project) => void;
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id, data: { type: "Project", project } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Calculate urgency based on due date
  const getDueDateColor = () => {
    if (!project.dueDate) return "text-muted-foreground";
    const today = new Date();
    const dueDate = new Date(project.dueDate);
    const daysUntil = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil <= 0) return "text-destructive";
    if (daysUntil <= 7) return "text-orange-600 dark:text-orange-400";
    if (daysUntil <= 14) return "text-yellow-600 dark:text-yellow-400";
    return "text-muted-foreground";
  };

  // Calculate task progress
  const tasks = (project.tasks as any[]) || [];
  const tasksTotal = tasks.length;
  const tasksDone = tasks.filter(t => t.done).length;
  const taskProgress = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getPriorityStyles = () => {
    switch (project.priority) {
      case "high":
        return "bg-red-50 dark:bg-red-950/30 border-red-200/50 dark:border-red-800/30";
      case "medium":
        return "bg-amber-50 dark:bg-amber-950/30 border-amber-200/50 dark:border-amber-800/30";
      default:
        return "bg-card border-border/50";
    }
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card
        onClick={() => onClick(project)}
        className={`group relative p-4 mb-3 cursor-pointer hover:shadow-md transition-shadow hover:border-primary/20 active:cursor-grabbing ${getPriorityStyles()}`}
      >
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-20 transition-opacity">
          <GripVertical className="h-4 w-4" />
        </div>
        
        <h3 className="font-serif font-semibold text-base text-foreground leading-tight mb-1.5 pr-4">
          {project.title}
        </h3>
        
        {project.coauthors && (
          <p className="text-xs text-muted-foreground truncate font-medium">
            w/ {project.coauthors}
          </p>
        )}

        {/* Due date indicator */}
        {project.dueDate && (
          <div className={`flex items-center gap-1.5 mt-2 text-xs font-medium ${getDueDateColor()}`}>
            <Calendar className="h-3 w-3" />
            <span>{formatDate(project.dueDate)}</span>
          </div>
        )}

        {/* Task progress bar */}
        {tasksTotal > 0 && (
          <div className="mt-2.5 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground font-medium">
                {tasksDone}/{tasksTotal}
              </span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary/60 rounded-full transition-all duration-300"
                style={{ width: `${taskProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Subtle indicator line at bottom */}
        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary/5 rounded-b-lg" />
      </Card>
    </div>
  );
}
