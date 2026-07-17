import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Project } from "@shared/schema";
import { useEffect, useState } from "react";
import { Trash2, Plus, X } from "lucide-react";
import { nanoid } from "nanoid";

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

interface Task {
  id: string;
  label: string;
  done: boolean;
}

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  stage: z.string(),
  priority: z.string().optional(),
  coauthors: z.string().optional(),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
});

const PRIORITIES = ["low", "medium", "high"] as const;

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project;
  onSubmit: (data: any) => void;
  onDelete?: (id: number) => void;
}

export function ProjectDialog({
  open,
  onOpenChange,
  project,
  onSubmit,
  onDelete,
}: ProjectDialogProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskLabel, setNewTaskLabel] = useState("");
  const [addAnother, setAddAnother] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      stage: "Idea",
      priority: "low",
      coauthors: "",
      notes: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (project) {
      form.reset({
        title: project.title,
        stage: project.stage,
        priority: project.priority || "low",
        coauthors: project.coauthors || "",
        notes: project.notes || "",
        dueDate: project.dueDate || "",
      });
      setTasks((project.tasks as Task[]) || []);
      setNewTaskLabel("");
    } else {
      form.reset({
        title: "",
        stage: "Idea",
        priority: "low",
        coauthors: "",
        notes: "",
        dueDate: "",
      });
      setTasks([]);
      setNewTaskLabel("");
    }
  }, [project, form, open]);

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
    );
  };

  const addTask = () => {
    if (newTaskLabel.trim()) {
      setTasks((prev) => [
        ...prev,
        { id: nanoid(), label: newTaskLabel, done: false },
      ]);
      setNewTaskLabel("");
    }
  };

  const removeTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit({ ...values, tasks });
    
    if (addAnother && !project) {
      form.reset({
        title: "",
        stage: "Idea",
        priority: "low",
        coauthors: "",
        notes: "",
        dueDate: "",
      });
      setTasks([]);
      setNewTaskLabel("");
    } else {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {project ? "Edit Project" : "New Project"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Research title..." {...field} className="font-medium" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="stage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stage</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select stage" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STAGES.map((stage) => (
                          <SelectItem key={stage} value={stage}>
                            {stage}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRIORITIES.map((priority) => (
                          <SelectItem key={priority} value={priority}>
                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="coauthors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Coauthors</FormLabel>
                  <FormControl>
                    <Input placeholder="E.g. Smith, Jones" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date (optional)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any quick notes here..."
                      className="min-h-[80px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Task Tracking */}
            <div className="space-y-2">
              <Label>Tasks</Label>
              <div className="space-y-2 bg-muted/30 p-3 rounded-lg max-h-[150px] overflow-y-auto">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-2 group"
                  >
                    <Checkbox
                      checked={task.done}
                      onCheckedChange={() => toggleTask(task.id)}
                      className="h-4 w-4"
                    />
                    <span
                      className={`text-sm flex-1 ${
                        task.done
                          ? "line-through text-muted-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {task.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3.5 w-3.5 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="New task..."
                  value={newTaskLabel}
                  onChange={(e) => setNewTaskLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTask();
                    }
                  }}
                  className="text-sm"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addTask}
                  className="gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </Button>
              </div>
            </div>

            <DialogFooter className="flex justify-between items-center sm:justify-between w-full gap-2">
              {project && onDelete ? (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={() => {
                    onDelete(project.id);
                    onOpenChange(false);
                  }}
                  className="shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="add-another"
                    checked={addAnother}
                    onCheckedChange={(checked) => setAddAnother(checked === true)}
                    data-testid="checkbox-add-another"
                  />
                  <label
                    htmlFor="add-another"
                    className="text-sm text-muted-foreground cursor-pointer"
                  >
                    Add another
                  </label>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-project">
                  {project ? "Save Changes" : "Add Project"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
