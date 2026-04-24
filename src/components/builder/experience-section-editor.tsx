'use client';

import { Briefcase, Plus, Trash2 } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { EditorField } from "@/components/builder/editor-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useResumeStore } from "@/store/useResumeStore";

function updateBulletAtIndex(
  bullets: string[],
  index: number,
  value: string,
) {
  return bullets.map((bullet, bulletIndex) =>
    bulletIndex === index ? value : bullet,
  );
}

export function ExperienceSectionEditor() {
  const {
    resume,
    addExperienceItem,
    updateExperienceItem,
    removeExperienceItem,
  } = useResumeStore();

  return (
    <EditorSectionCard
      badge={`${resume.experience.data.items.length} ${
        resume.experience.data.items.length === 1 ? "запись" : "записей"
      }`}
      description="Повторяемые записи опыта с редактированием пунктов достижений и обязанностей."
      icon={Briefcase}
      title="Опыт работы"
    >
      <div className="space-y-4">
        {resume.experience.data.items.map((item, itemIndex) => (
          <div
            className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4"
            key={item.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Опыт {itemIndex + 1}
                </p>
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
                  ID: {item.id}
                </p>
              </div>
              <Button
                onClick={() => removeExperienceItem(item.id)}
                size="sm"
                variant="ghost"
              >
                <Trash2 className="h-4 w-4" />
                Удалить
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <EditorField label="Компания">
                <Input
                  onChange={(event) =>
                    updateExperienceItem(item.id, {
                      company: event.target.value,
                    })
                  }
                  value={item.company}
                />
              </EditorField>
              <EditorField label="Должность">
                <Input
                  onChange={(event) =>
                    updateExperienceItem(item.id, {
                      role: event.target.value,
                    })
                  }
                  value={item.role}
                />
              </EditorField>
              <EditorField label="Начало">
                <Input
                  onChange={(event) =>
                    updateExperienceItem(item.id, {
                      startDate: event.target.value,
                    })
                  }
                  value={item.startDate}
                />
              </EditorField>
              <EditorField label="Конец">
                <Input
                  onChange={(event) =>
                    updateExperienceItem(item.id, {
                      endDate: event.target.value,
                    })
                  }
                  placeholder={item.current ? "Настоящее время" : ""}
                  value={item.endDate}
                />
              </EditorField>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-zinc-700">
                Достижения и обязанности
              </p>

              <div className="space-y-3">
                {item.bullets.map((bullet, bulletIndex) => (
                  <div className="flex gap-2" key={`${item.id}-bullet-${bulletIndex}`}>
                    <Input
                      onChange={(event) =>
                        updateExperienceItem(item.id, {
                          bullets: updateBulletAtIndex(
                            item.bullets,
                            bulletIndex,
                            event.target.value,
                          ),
                        })
                      }
                      value={bullet}
                    />
                  <Button
                    onClick={() =>
                      updateExperienceItem(item.id, {
                          bullets: item.bullets.filter(
                            (_, currentIndex) => currentIndex !== bulletIndex,
                          ),
                        })
                      }
                      size="icon"
                      variant="ghost"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Button
                  onClick={() =>
                    updateExperienceItem(item.id, {
                      bullets: [...item.bullets, ""],
                    })
                  }
                    size="sm"
                    variant="outline"
                  >
                  <Plus className="h-4 w-4" />
                  Добавить пункт
                </Button>
              </div>

              <EditorField
                hint="Дополнительный контекст для предпросмотра."
                label="Описание"
              >
                <Textarea
                  className="min-h-20"
                  onChange={(event) =>
                    updateExperienceItem(item.id, {
                      description: event.target.value,
                    })
                  }
                  value={item.description}
                />
              </EditorField>
            </div>
          </div>
        ))}

        <Button onClick={addExperienceItem} variant="outline">
          <Plus className="h-4 w-4" />
          Добавить запись опыта
        </Button>
      </div>
    </EditorSectionCard>
  );
}
