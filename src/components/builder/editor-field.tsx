import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface EditorFieldProps {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}

export function EditorField({
  label,
  hint,
  children,
  className,
}: EditorFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-zinc-500">{hint}</p> : null}
    </div>
  );
}
