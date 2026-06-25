import { cn } from "@/lib/utils";

export function GradientText({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("text-gradient font-display", className)}>{children}</span>;
}
