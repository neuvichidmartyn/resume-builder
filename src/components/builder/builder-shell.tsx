'use client';

import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  type DragEndEvent,
  type DragStartEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ListOrdered, RotateCcw } from "lucide-react";
import { useState } from "react";

import { CustomSectionEditor } from "@/components/builder/custom-section-editor";
import { EducationSectionEditor } from "@/components/builder/education-section-editor";
import { ExperienceSectionEditor } from "@/components/builder/experience-section-editor";
import { HeaderSectionEditor } from "@/components/builder/header-section-editor";
import { LanguagesSectionEditor } from "@/components/builder/languages-section-editor";
import {
  SectionDragPreview,
  SortableSectionItem,
} from "@/components/builder/sortable-section-item";
import { SkillsSectionEditor } from "@/components/builder/skills-section-editor";
import { SummarySectionEditor } from "@/components/builder/summary-section-editor";
import { ResumePreviewPlaceholder } from "@/components/preview/resume-preview-placeholder";
import { ResumePdfDownloadButton } from "@/components/pdf/resume-pdf-download-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useResumeStore } from "@/store/useResumeStore";
import type { ResumeSectionOrderItem } from "@/types/resume";
import type { ReactNode } from "react";

function BuilderSkeleton() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.12),_transparent_32%),linear-gradient(180deg,_#fafaf9_0%,_#f5f5f4_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="aspect-[210/297] rounded-[32px] border border-zinc-200 bg-white/80" />
          <div className="space-y-4">
            <div className="h-40 rounded-[32px] border border-zinc-200 bg-white/80" />
            <div className="h-52 rounded-[32px] border border-zinc-200 bg-white/80" />
            <div className="h-44 rounded-[32px] border border-zinc-200 bg-white/80" />
          </div>
        </div>
      </div>
    </div>
  );
}

function getSectionTypeLabel(type: ResumeSectionOrderItem["type"]) {
  switch (type) {
    case "header":
      return "Профиль";
    case "summary":
      return "О себе";
    case "experience":
      return "Опыт";
    case "education":
      return "Образование";
    case "skills":
      return "Навыки";
    case "languages":
      return "Языки";
    case "custom":
      return "Дополнительно";
    default:
      return type;
  }
}

export function BuilderShell() {
  const { resume, hasHydrated, reorderSections, resetResume, addCustomSection } =
    useResumeStore();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  if (!hasHydrated) {
    return <BuilderSkeleton />;
  }

  const orderedSections = resume.sectionOrder.filter((section) => {
    if (section.type !== "custom") {
      return true;
    }

    return resume.customSections.some(
      (customSection) => customSection.id === section.id,
    );
  });

  const activeSection = orderedSections.find(
    (section) => section.id === activeSectionId,
  );

  const moveSection = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      setActiveSectionId(null);
      return;
    }

    const currentIds = orderedSections.map((section) => section.id);
    const oldIndex = currentIds.indexOf(String(active.id));
    const newIndex = currentIds.indexOf(String(over.id));

    if (oldIndex < 0 || newIndex < 0) {
      setActiveSectionId(null);
      return;
    }

    reorderSections(arrayMove(currentIds, oldIndex, newIndex));
    setActiveSectionId(null);
  };

  const getSectionLabel = (section: ResumeSectionOrderItem) => {
    if (section.type === "custom") {
      return (
        resume.customSections.find((item) => item.id === section.id)?.title ??
        "Дополнительный раздел"
      );
    }

    if (resume.header.id === section.id) return resume.header.title;
    if (resume.summary.id === section.id) return resume.summary.title;
    if (resume.experience.id === section.id) return resume.experience.title;
    if (resume.education.id === section.id) return resume.education.title;
    if (resume.skills.id === section.id) return resume.skills.title;
    if (resume.languages.id === section.id) return resume.languages.title;

    return "Раздел";
  };

  const renderSectionEditor = (
    section: ResumeSectionOrderItem,
    index: number,
  ) => {
    const label = getSectionLabel(section);
    const typeLabel = getSectionTypeLabel(section.type);

    let content: ReactNode = null;

    switch (section.type) {
      case "header":
        content = <HeaderSectionEditor />;
        break;
      case "summary":
        content = <SummarySectionEditor />;
        break;
      case "experience":
        content = <ExperienceSectionEditor />;
        break;
      case "education":
        content = <EducationSectionEditor />;
        break;
      case "skills":
        content = <SkillsSectionEditor />;
        break;
      case "languages":
        content = <LanguagesSectionEditor />;
        break;
      case "custom":
        content = <CustomSectionEditor sectionId={section.id} />;
        break;
      default:
        content = null;
    }

    if (!content) {
      return null;
    }

    return (
      <SortableSectionItem
        id={section.id}
        index={index}
        key={section.id}
        label={label}
        typeLabel={typeLabel}
      >
        {content}
      </SortableSectionItem>
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveSectionId(String(event.active.id));
  };

  const handleDragCancel = () => {
    setActiveSectionId(null);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.12),_transparent_32%),linear-gradient(180deg,_#fafaf9_0%,_#f5f5f4_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-[32px] border border-zinc-200 bg-white/80 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>Основа MVP</Badge>
                <Badge>App Router</Badge>
                <Badge>Сохранение в Zustand</Badge>
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
                  Конструктор резюме
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-600">
                  Эта оболочка намеренно остаётся компактной, но модель данных и
                  порядок разделов уже готовы к шаблонам, AI-переписыванию,
                  ATS-оптимизации и будущему PDF-рендеру.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ResumePdfDownloadButton resume={resume} />
              <Button onClick={resetResume} variant="outline">
                <RotateCcw className="h-4 w-4" />
                Сбросить демо-данные
              </Button>
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="xl:sticky xl:top-6 xl:self-start">
            <ResumePreviewPlaceholder resume={resume} />
          </div>

          <div className="space-y-4">
            <div className="rounded-[28px] border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur">
              <div className="flex items-start gap-3">
                <ListOrdered className="mt-0.5 h-4 w-4 text-zinc-500" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-900">
                    Порядок разделов
                  </p>
                  <p className="text-sm leading-6 text-zinc-600">
                    Перетаскивайте карточки за ручку справа, чтобы менять порядок
                    в редакторе и предпросмотре.
                  </p>
                </div>
              </div>
            </div>

            <DndContext
              collisionDetection={closestCenter}
              onDragCancel={handleDragCancel}
              onDragEnd={moveSection}
              onDragStart={handleDragStart}
              sensors={sensors}
            >
              <SortableContext
                items={orderedSections.map((section) => section.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {orderedSections.map((section, index) =>
                    renderSectionEditor(section, index),
                  )}

                  <div className="rounded-[32px] border border-dashed border-zinc-300 bg-white/60 p-5 shadow-sm">
                    <Button
                      className="w-full border-dashed"
                      onClick={addCustomSection}
                      variant="outline"
                    >
                      Добавить дополнительный раздел
                    </Button>
                  </div>
                </div>
              </SortableContext>

              <DragOverlay dropAnimation={null}>
                {activeSection ? (
                  <div
                    className="pointer-events-none"
                    style={{ width: "min(36rem, calc(100vw - 2rem))" }}
                  >
                    <SectionDragPreview
                      compact
                      title={getSectionLabel(activeSection)}
                      typeLabel={getSectionTypeLabel(activeSection.type)}
                    />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>

            <div className="rounded-[32px] border border-dashed border-zinc-300 bg-white/60 p-5 text-sm text-zinc-600">
              <div className="flex items-start gap-3">
                <ListOrdered className="mt-0.5 h-4 w-4 text-zinc-500" />
                <p>
                  Перетаскивание работает только в правой колонке. Предпросмотр
                  слева остаётся только для чтения и сразу отражает новый порядок.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
