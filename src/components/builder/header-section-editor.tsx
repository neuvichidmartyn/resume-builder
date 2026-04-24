'use client';

import { User } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { EditorField } from "@/components/builder/editor-field";
import { Input } from "@/components/ui/input";
import { useResumeStore } from "@/store/useResumeStore";

export function HeaderSectionEditor() {
  const { resume, updateHeader } = useResumeStore();
  const header = resume.header.data;

  return (
    <EditorSectionCard
      badge="Профиль"
      description="Основные данные и контакты для шаблонов, ATS и предпросмотра."
      icon={User}
      title="Профиль"
    >
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <EditorField label="Полное имя">
            <Input
              onChange={(event) => updateHeader({ fullName: event.target.value })}
              value={header.fullName}
            />
          </EditorField>
          <EditorField hint="Отображается как строка с целевой ролью." label="Желаемая роль">
            <Input
              onChange={(event) => updateHeader({ headline: event.target.value })}
              value={header.headline}
            />
          </EditorField>
          <EditorField label="Город">
            <Input
              onChange={(event) => updateHeader({ location: event.target.value })}
              value={header.location}
            />
          </EditorField>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-zinc-700">Контакты</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <EditorField label="Почта">
              <Input
                onChange={(event) => updateHeader({ email: event.target.value })}
                value={header.email}
              />
            </EditorField>
            <EditorField label="Телефон">
              <Input
                onChange={(event) => updateHeader({ phone: event.target.value })}
                value={header.phone}
              />
            </EditorField>
            <EditorField label="Сайт">
              <Input
                onChange={(event) => updateHeader({ website: event.target.value })}
                value={header.website}
              />
            </EditorField>
            <EditorField label="LinkedIn">
              <Input
                onChange={(event) => updateHeader({ linkedIn: event.target.value })}
                value={header.linkedIn}
              />
            </EditorField>
            <EditorField label="GitHub">
              <Input
                onChange={(event) => updateHeader({ github: event.target.value })}
                value={header.github}
              />
            </EditorField>
          </div>
        </div>
      </div>
    </EditorSectionCard>
  );
}
