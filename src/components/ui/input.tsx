import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 shadow-xs outline-none transition focus-visible:ring-2 focus-visible:ring-zinc-300 placeholder:text-zinc-400",
        className,
      )}
      {...props}
    />
  );
}
