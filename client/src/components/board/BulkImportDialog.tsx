import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (projects: { title: string; stage: string }[]) => void;
}

export function BulkImportDialog({
  open,
  onOpenChange,
  onImport,
}: BulkImportDialogProps) {
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>("Idea");

  const handleImport = () => {
    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) return;

    const projects = lines.map((title) => ({
      title,
      stage,
    }));

    onImport(projects);
    setText("");
    setStage("Idea");
    onOpenChange(false);
  };

  const lineCount = text.split("\n").filter((line) => line.trim().length > 0).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Bulk Import Projects</DialogTitle>
          <DialogDescription>
            Paste multiple project titles, one per line. All projects will be added to the selected stage.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Stage for all imported projects</Label>
            <Select value={stage} onValueChange={(val) => setStage(val as Stage)}>
              <SelectTrigger>
                <SelectValue placeholder="Select stage" />
              </SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Project Titles (one per line)</Label>
            <Textarea
              placeholder="Machine learning ethics study
Survey methodology improvements
Cross-cultural comparison research"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
              data-testid="input-bulk-projects"
            />
            <p className="text-sm text-muted-foreground">
              {lineCount} project{lineCount !== 1 ? "s" : ""} will be imported
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={lineCount === 0}
            data-testid="button-import-projects"
          >
            Import {lineCount} Project{lineCount !== 1 ? "s" : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
