'use client';

import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionDragPreviewProps {
  title: string;
  typeLabel: string;
  compact?: boolean;
}

export function SectionDragPreview({
  title,
  typeLabel,
  compact = false,
}: SectionDragPreviewProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-[24px] border border-zinc-200 bg-white px-4 py-3",
        compact
          ? "shadow-[0_12px_32px_rgba(24,24,27,0.12)]"
          : "shadow-sm",
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500">
          <GripVertical className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-950">{title}</p>
          <p className="truncate text-xs uppercase tracking-[0.18em] text-zinc-400">
            {typeLabel}
          </p>
        </div>
      </div>
      <p className="shrink-0 text-xs font-medium uppercase tracking-[0.18em] text-zinc-400">
        Перетаскивание
      </p>
    </div>
  );
}

interface SortableSectionItemProps {
  id: string;
  label: string;
  typeLabel: string;
  index: number;
  children: ReactNode;
}

export function SortableSectionItem({
  id,
  label,
  typeLabel,
  index,
  children,
}: SortableSectionItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      className={cn("space-y-2", isDragging && "relative z-20")}
      style={{
        transform: isDragging ? undefined : CSS.Transform.toString(transform),
        transition,
      }}
    >
      <div className="flex items-center justify-between px-2 sm:px-3">
        <span className="text-xs uppercase tracking-[0.18em] text-zinc-400">
          Раздел {index + 1}
        </span>
        <button
          ref={setActivatorNodeRef}
          aria-label={`Перетащить раздел: ${label}`}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300",
            isDragging && "cursor-grabbing",
          )}
          title={`Перетащить раздел: ${label}`}
          type="button"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div
        className={cn(
          "transition-all duration-200 ease-out",
          isDragging
            ? "px-2 sm:px-3 opacity-65"
            : "opacity-100",
        )}
      >
        {isDragging ? (
          <SectionDragPreview compact title={label} typeLabel={typeLabel} />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
