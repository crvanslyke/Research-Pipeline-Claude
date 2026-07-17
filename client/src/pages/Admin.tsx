import { useState, useMemo } from "react";
import { useProjects } from "@/lib/api";
import type { Project } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { Link } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SortColumn = "title" | "stage" | "priority" | "coauthors" | "dueDate" | "tasks";
type SortDirection = "asc" | "desc";

const STAGE_ORDER = [
  "Idea",
  "Literature Review",
  "Data Collection",
  "Analysis",
  "Writing",
  "Revision",
  "Submitted",
  "Published",
  "On Hold",
];

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export default function Admin() {
  const { data: projects = [], isLoading } = useProjects();
  const [sortColumn, setSortColumn] = useState<SortColumn>("title");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      let comparison = 0;
      
      switch (sortColumn) {
        case "title":
          comparison = (a.title || "").localeCompare(b.title || "");
          break;
        case "stage":
          const aStageIdx = STAGE_ORDER.indexOf(a.stage);
          const bStageIdx = STAGE_ORDER.indexOf(b.stage);
          if (aStageIdx === -1 && bStageIdx === -1) {
            comparison = a.stage.localeCompare(b.stage);
          } else if (aStageIdx === -1) {
            comparison = 1;
          } else if (bStageIdx === -1) {
            comparison = -1;
          } else {
            comparison = aStageIdx - bStageIdx;
          }
          break;
        case "priority":
          const aPriority = (a.priority || "low") as keyof typeof PRIORITY_ORDER;
          const bPriority = (b.priority || "low") as keyof typeof PRIORITY_ORDER;
          comparison = PRIORITY_ORDER[aPriority] - PRIORITY_ORDER[bPriority];
          break;
        case "coauthors":
          comparison = (a.coauthors || "").localeCompare(b.coauthors || "");
          break;
        case "dueDate":
          const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          comparison = aDate - bDate;
          break;
        case "tasks":
          const aTasks = (a.tasks as any[]) || [];
          const bTasks = (b.tasks as any[]) || [];
          const aProgress = aTasks.length > 0 ? aTasks.filter(t => t.done).length / aTasks.length : 0;
          const bProgress = bTasks.length > 0 ? bTasks.filter(t => t.done).length / bTasks.length : 0;
          comparison = aProgress - bProgress;
          break;
      }
      
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [projects, sortColumn, sortDirection]);

  const SortIcon = ({ column }: { column: SortColumn }) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />;
    }
    return sortDirection === "asc" 
      ? <ArrowUp className="h-3 w-3 ml-1" />
      : <ArrowDown className="h-3 w-3 ml-1" />;
  };

  const escapeCSV = (value: string | null | undefined): string => {
    if (value === null || value === undefined) return '""';
    const str = String(value);
    if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return `"${str}"`;
  };

  const exportToCSV = () => {
    if (projects.length === 0) return;

    const headers = ["Title", "Stage", "Priority", "Coauthors", "Due Date", "Notes", "Tasks Completed", "Total Tasks", "Task Details"];
    
    const rows = projects.map((project: Project) => {
      const tasks = (project.tasks as any[]) || [];
      const completedTasks = tasks.filter(t => t.done).length;
      const totalTasks = tasks.length;
      const taskDetails = tasks.map(t => `${t.done ? "[x]" : "[ ]"} ${t.label}`).join("; ");
      
      return [
        escapeCSV(project.title),
        escapeCSV(project.stage),
        escapeCSV(project.priority || "low"),
        escapeCSV(project.coauthors),
        escapeCSV(project.dueDate),
        escapeCSV(project.notes),
        completedTasks,
        totalTasks,
        escapeCSV(taskDetails),
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `research-projects-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const getTaskProgress = (project: Project) => {
    const tasks = (project.tasks as any[]) || [];
    if (tasks.length === 0) return "—";
    const done = tasks.filter(t => t.done).length;
    return `${done}/${tasks.length}`;
  };

  const getPriorityBadge = (priority: string | null) => {
    const p = priority || "low";
    const styles: Record<string, string> = {
      high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
      low: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[p]}`}>
        {p.charAt(0).toUpperCase() + p.slice(1)}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-primary rounded-lg mx-auto animate-pulse"></div>
          <p className="text-muted-foreground">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="h-16 px-6 flex items-center justify-between border-b border-border bg-background/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back-dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-serif font-bold text-lg">R</span>
            </div>
            <h1 className="font-serif font-bold text-xl tracking-tight">Project Admin</h1>
          </div>
        </div>
        <Button onClick={exportToCSV} className="gap-2" disabled={projects.length === 0} data-testid="button-export-csv">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </header>

      <main className="p-6">
        <div className="mb-4 text-sm text-muted-foreground">
          {projects.length} project{projects.length !== 1 ? "s" : ""} total
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No projects yet. Create your first project from the dashboard.</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button onClick={() => handleSort("title")} className="flex items-center font-semibold hover:text-foreground" data-testid="sort-title">
                      Title <SortIcon column="title" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("stage")} className="flex items-center font-semibold hover:text-foreground" data-testid="sort-stage">
                      Stage <SortIcon column="stage" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("priority")} className="flex items-center font-semibold hover:text-foreground" data-testid="sort-priority">
                      Priority <SortIcon column="priority" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("coauthors")} className="flex items-center font-semibold hover:text-foreground" data-testid="sort-coauthors">
                      Coauthors <SortIcon column="coauthors" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("dueDate")} className="flex items-center font-semibold hover:text-foreground" data-testid="sort-dueDate">
                      Due Date <SortIcon column="dueDate" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button onClick={() => handleSort("tasks")} className="flex items-center font-semibold hover:text-foreground" data-testid="sort-tasks">
                      Tasks <SortIcon column="tasks" />
                    </button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedProjects.map((project: Project) => (
                  <TableRow key={project.id} data-testid={`row-project-${project.id}`}>
                    <TableCell className="font-medium">{project.title}</TableCell>
                    <TableCell>{project.stage}</TableCell>
                    <TableCell>{getPriorityBadge(project.priority)}</TableCell>
                    <TableCell className="text-muted-foreground">{project.coauthors || "—"}</TableCell>
                    <TableCell>{formatDate(project.dueDate)}</TableCell>
                    <TableCell>{getTaskProgress(project)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </main>
    </div>
  );
}
