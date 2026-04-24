'use client';

import { Plus, Sparkles, Trash2 } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { EditorField } from "@/components/builder/editor-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useResumeStore } from "@/store/useResumeStore";

function updateStringAtIndex(items: string[], index: number, value: string) {
  return items.map((item, currentIndex) =>
    currentIndex === index ? value : item,
  );
}

interface CustomSectionEditorProps {
  sectionId: string;
}

export function CustomSectionEditor({ sectionId }: CustomSectionEditorProps) {
  const {
    resume,
    updateCustomSection,
    addCustomSectionItem,
    updateCustomSectionItem,
    removeCustomSectionItem,
    removeCustomSection,
  } = useResumeStore();

  const section = resume.customSections.find(
    (customSection) => customSection.id === sectionId,
  );

  if (!section) {
    return null;
  }

  return (
    <EditorSectionCard
      badge="Дополнительно"
      description="Гибкий раздел с настраиваемыми карточками, метаданными и пунктами."
      icon={Sparkles}
      title={section.title}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
              ID: {section.id}
            </p>
          </div>
          <Button
            onClick={() => removeCustomSection(section.id)}
            size="sm"
            variant="ghost"
          >
            <Trash2 className="h-4 w-4" />
            Удалить раздел
          </Button>
        </div>

        <EditorField label="Заголовок раздела">
          <Input
            onChange={(event) =>
              updateCustomSection(section.id, {
                title: event.target.value,
              })
            }
            value={section.title}
          />
        </EditorField>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-zinc-700">Записи</p>
            <Button
              onClick={() => addCustomSectionItem(section.id)}
              size="sm"
              variant="outline"
            >
              <Plus className="h-4 w-4" />
              Добавить запись
            </Button>
          </div>

          <div className="space-y-4">
            {section.data.items.map((item, itemIndex) => (
              <div
                className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4"
                key={item.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      Запись {itemIndex + 1}
                    </p>
                    <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
                      ID: {item.id}
                    </p>
                  </div>
                  <Button
                    onClick={() => removeCustomSectionItem(section.id, item.id)}
                    size="sm"
                    variant="ghost"
                  >
                    <Trash2 className="h-4 w-4" />
                    Удалить
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <EditorField label="Заголовок">
                    <Input
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          title: event.target.value,
                        })
                      }
                      value={item.title}
                    />
                  </EditorField>
                  <EditorField label="Подзаголовок">
                    <Input
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          subtitle: event.target.value,
                        })
                      }
                      value={item.subtitle}
                    />
                  </EditorField>
                  <EditorField label="Локация">
                    <Input
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          location: event.target.value,
                        })
                      }
                      value={item.location}
                    />
                  </EditorField>
                  <EditorField label="Начало">
                    <Input
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          startDate: event.target.value,
                        })
                      }
                      value={item.startDate}
                    />
                  </EditorField>
                  <EditorField label="Конец">
                    <Input
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          endDate: event.target.value,
                        })
                      }
                      value={item.endDate}
                    />
                  </EditorField>
                  <EditorField className="sm:col-span-2" label="Описание">
                    <Textarea
                      className="min-h-24"
                      onChange={(event) =>
                        updateCustomSectionItem(section.id, item.id, {
                          description: event.target.value,
                        })
                      }
                      value={item.description}
                    />
                  </EditorField>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium text-zinc-700">
                    Пункты
                  </p>
                  <div className="space-y-2">
                    {item.bullets.map((bullet, bulletIndex) => (
                      <div
                        className="flex gap-2"
                        key={`${item.id}-bullet-${bulletIndex}`}
                      >
                        <Input
                          onChange={(event) =>
                            updateCustomSectionItem(section.id, item.id, {
                              bullets: updateStringAtIndex(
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
                            updateCustomSectionItem(section.id, item.id, {
                              bullets: item.bullets.filter(
                                (_, currentIndex) =>
                                  currentIndex !== bulletIndex,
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
                  </div>
                  <Button
                    onClick={() =>
                      updateCustomSectionItem(section.id, item.id, {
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </EditorSectionCard>
  );
}
