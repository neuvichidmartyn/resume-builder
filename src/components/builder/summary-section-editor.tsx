'use client';

import { FileText } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { EditorField } from "@/components/builder/editor-field";
import { Textarea } from "@/components/ui/textarea";
import { useResumeStore } from "@/store/useResumeStore";

export function SummarySectionEditor() {
  const { resume, updateSummary } = useResumeStore();

  return (
    <EditorSectionCard
      badge="О себе"
      description="Короткий блок самопрезентации для сильного первого экрана и ATS."
      icon={FileText}
      title="О себе"
    >
      <EditorField label="Краткое резюме">
        <Textarea
          className="min-h-32"
          onChange={(event) => updateSummary(event.target.value)}
          value={resume.summary.data.content}
        />
      </EditorField>
    </EditorSectionCard>
  );
}
