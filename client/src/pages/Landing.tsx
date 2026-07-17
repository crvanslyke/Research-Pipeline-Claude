import { SignIn } from "@clerk/clerk-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-6 text-center space-y-8">
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-primary-foreground font-serif font-bold text-3xl">R</span>
            </div>
          </div>
          
          <h1 className="font-serif font-bold text-5xl tracking-tight">
            Research Pipeline
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
            A minimal, focused workspace to track your academic research projects 
            through every stage—from initial idea to publication.
          </p>
        </div>

        <div className="flex justify-center">
          <SignIn 
            routing="hash"
            appearance={{
              elements: {
                rootBox: "mx-auto",
                card: "shadow-md",
              }
            }}
          />
        </div>

        <div className="pt-12 grid grid-cols-3 gap-8 text-left">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-mono text-sm font-bold">01</span>
            </div>
            <h3 className="font-serif font-semibold">Kanban Board</h3>
            <p className="text-sm text-muted-foreground">
              Visualize your research pipeline across 8 stages.
            </p>
          </div>
          
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-mono text-sm font-bold">02</span>
            </div>
            <h3 className="font-serif font-semibold">Track Progress</h3>
            <p className="text-sm text-muted-foreground">
              Break down work with task checklists and deadlines.
            </p>
          </div>
          
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-mono text-sm font-bold">03</span>
            </div>
            <h3 className="font-serif font-semibold">Stay Organized</h3>
            <p className="text-sm text-muted-foreground">
              Notes, coauthors, and urgency cues in one clean interface.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
