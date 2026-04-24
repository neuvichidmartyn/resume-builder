'use client';

import { Languages, Plus, Trash2 } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createId } from "@/lib/utils";
import { useResumeStore } from "@/store/useResumeStore";

export function LanguagesSectionEditor() {
  const { resume, updateLanguages } = useResumeStore();

  const updateLanguage = (
    index: number,
    patch: { name?: string; proficiency?: string },
  ) => {
    updateLanguages(
      resume.languages.data.items.map((language, currentIndex) =>
        currentIndex === index ? { ...language, ...patch } : language,
      ),
    );
  };

  const updateLanguageName = (index: number, name: string) => {
    updateLanguage(index, { name });
  };

  const updateLanguageProficiency = (index: number, proficiency: string) => {
    updateLanguage(index, { proficiency });
  };

  const addLanguage = () => {
    updateLanguages([
      ...resume.languages.data.items,
      {
        id: createId("language"),
        name: "",
        proficiency: "",
      },
    ]);
  };

  const removeLanguage = (index: number) => {
    updateLanguages(
      resume.languages.data.items.filter(
        (_, currentIndex) => currentIndex !== index,
      ),
    );
  };

  return (
    <EditorSectionCard
      badge="Языки"
      description="Пара полей для каждого языка: название и уровень владения."
      icon={Languages}
      title="Языки"
    >
      <div className="space-y-3">
        {resume.languages.data.items.map((language, index) => (
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" key={language.id}>
            <Input
              onChange={(event) => updateLanguageName(index, event.target.value)}
              placeholder="Язык"
              value={language.name}
            />
            <Input
              onChange={(event) =>
                updateLanguageProficiency(index, event.target.value)
              }
              placeholder="Уровень"
              value={language.proficiency}
            />
            <Button
              onClick={() => removeLanguage(index)}
              size="icon"
              variant="ghost"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <Button onClick={addLanguage} size="sm" variant="outline">
          <Plus className="h-4 w-4" />
          Добавить язык
        </Button>
      </div>
    </EditorSectionCard>
  );
}
