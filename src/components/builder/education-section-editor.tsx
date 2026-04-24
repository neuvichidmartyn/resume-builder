'use client';

import { GraduationCap, Plus, Trash2 } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { EditorField } from "@/components/builder/editor-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useResumeStore } from "@/store/useResumeStore";

export function EducationSectionEditor() {
  const {
    resume,
    addEducationItem,
    updateEducationItem,
    removeEducationItem,
  } = useResumeStore();

  return (
    <EditorSectionCard
      badge={`${resume.education.data.items.length} ${
        resume.education.data.items.length === 1 ? "запись" : "записей"
      }`}
      description="Компактные записи об образовании, рассчитанные на будущие PDF-шаблоны."
      icon={GraduationCap}
      title="Образование"
    >
      <div className="space-y-4">
        {resume.education.data.items.map((item, itemIndex) => (
          <div
            className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4"
            key={item.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Образование {itemIndex + 1}
                </p>
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
                  ID: {item.id}
                </p>
              </div>
              <Button
                onClick={() => removeEducationItem(item.id)}
                size="sm"
                variant="ghost"
              >
                <Trash2 className="h-4 w-4" />
                Удалить
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <EditorField label="Учебное заведение">
                <Input
                  onChange={(event) =>
                    updateEducationItem(item.id, {
                      institution: event.target.value,
                    })
                  }
                  value={item.institution}
                />
              </EditorField>
              <EditorField label="Степень / уровень">
                <Input
                  onChange={(event) =>
                    updateEducationItem(item.id, {
                      degree: event.target.value,
                    })
                  }
                  value={item.degree}
                />
              </EditorField>
              <EditorField label="Начало">
                <Input
                  onChange={(event) =>
                    updateEducationItem(item.id, {
                      startDate: event.target.value,
                    })
                  }
                  value={item.startDate}
                />
              </EditorField>
              <EditorField label="Конец">
                <Input
                  onChange={(event) =>
                    updateEducationItem(item.id, {
                      endDate: event.target.value,
                    })
                  }
                  value={item.endDate}
                />
              </EditorField>
              <EditorField className="sm:col-span-2" label="Локация">
                <Input
                  onChange={(event) =>
                    updateEducationItem(item.id, {
                      location: event.target.value,
                    })
                  }
                  value={item.location}
                />
              </EditorField>
              <EditorField className="sm:col-span-2" label="Описание">
                <Textarea
                  className="min-h-24"
                  onChange={(event) =>
                    updateEducationItem(item.id, {
                      description: event.target.value,
                    })
                  }
                  value={item.description}
                />
              </EditorField>
            </div>
          </div>
        ))}

        <Button onClick={addEducationItem} variant="outline">
          <Plus className="h-4 w-4" />
          Добавить запись
        </Button>
      </div>
    </EditorSectionCard>
  );
}
