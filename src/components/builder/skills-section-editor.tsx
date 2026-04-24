'use client';

import { Plus, Sparkles, Trash2 } from "lucide-react";

import { EditorSectionCard } from "@/components/builder/editor-section-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResumeStore } from "@/store/useResumeStore";

const fallbackSkillGroup = {
  id: "skill-group-core",
  name: "Ключевые навыки",
};

export function SkillsSectionEditor() {
  const { resume, updateSkills } = useResumeStore();
  const skillGroup = resume.skills.data.groups[0] ?? {
    ...fallbackSkillGroup,
    skills: [],
  };

  const updateSkillsList = (skills: string[]) => {
    updateSkills([
      {
        id: skillGroup.id,
        name: skillGroup.name,
        skills,
      },
    ]);
  };

  return (
    <EditorSectionCard
      badge="Навыки"
      description="Простой список навыков с сохранением структурной модели в сторе."
      icon={Sparkles}
      title="Навыки"
    >
      <div className="space-y-3">
        <p className="text-sm text-zinc-600">
          Один навык на строку. Это сохраняет простоту редактора и оставляет
          модель групп готовой к расширению.
        </p>

        <div className="space-y-3">
          {skillGroup.skills.map((skill, skillIndex) => (
            <div className="flex gap-2" key={`${skillGroup.id}-skill-${skillIndex}`}>
              <Input
                onChange={(event) =>
                  updateSkillsList(
                    skillGroup.skills.map((currentSkill, currentIndex) =>
                      currentIndex === skillIndex
                        ? event.target.value
                        : currentSkill,
                    ),
                  )
                }
                value={skill}
              />
              <Button
                onClick={() =>
                  updateSkillsList(
                    skillGroup.skills.filter(
                      (_, currentIndex) => currentIndex !== skillIndex,
                    ),
                  )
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
          onClick={() => updateSkillsList([...skillGroup.skills, ""])}
          size="sm"
          variant="outline"
        >
          <Plus className="h-4 w-4" />
          Добавить навык
        </Button>
      </div>
    </EditorSectionCard>
  );
}
