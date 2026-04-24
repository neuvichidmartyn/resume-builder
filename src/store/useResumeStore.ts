'use client';

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { createId } from "@/lib/utils";
import {
  createDefaultResume,
  type CustomSection,
  type EducationItem,
  type ExperienceItem,
  type LanguageItem,
  type ResumeDocument,
  type ResumeHeaderData,
  type SkillGroup,
} from "@/types/resume";

interface ResumeStoreState {
  resume: ResumeDocument;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  updateHeader: (patch: Partial<ResumeHeaderData>) => void;
  updateSummary: (content: string) => void;
  addExperienceItem: () => void;
  updateExperienceItem: (
    itemId: string,
    patch: Partial<Omit<ExperienceItem, "id">>,
  ) => void;
  removeExperienceItem: (itemId: string) => void;
  addEducationItem: () => void;
  updateEducationItem: (
    itemId: string,
    patch: Partial<Omit<EducationItem, "id">>,
  ) => void;
  removeEducationItem: (itemId: string) => void;
  updateSkills: (groups: SkillGroup[]) => void;
  updateLanguages: (languages: LanguageItem[]) => void;
  addCustomSection: () => void;
  updateCustomSection: (
    sectionId: string,
    patch: Partial<Omit<CustomSection, "id" | "type">>,
  ) => void;
  addCustomSectionItem: (sectionId: string) => void;
  updateCustomSectionItem: (
    sectionId: string,
    itemId: string,
    patch: Partial<CustomSection["data"]["items"][number]>,
  ) => void;
  removeCustomSectionItem: (sectionId: string, itemId: string) => void;
  removeCustomSection: (sectionId: string) => void;
  reorderSections: (sectionIds: string[]) => void;
  resetResume: () => void;
}

function stampResume(resume: ResumeDocument): ResumeDocument {
  return {
    ...resume,
    metadata: {
      ...resume.metadata,
      lastUpdated: new Date().toISOString(),
    },
  };
}

function updateItemById<T extends { id: string }>(
  items: T[],
  itemId: string,
  updater: (item: T) => T,
) {
  return items.map((item) => (item.id === itemId ? updater(item) : item));
}

export const useResumeStore = create<ResumeStoreState>()(
  persist(
    (set) => ({
      resume: createDefaultResume(),
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      updateHeader: (patch) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            header: {
              ...state.resume.header,
              data: {
                ...state.resume.header.data,
                ...patch,
              },
            },
          }),
        })),
      updateSummary: (content) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            summary: {
              ...state.resume.summary,
              data: {
                content,
              },
            },
          }),
        })),
      addExperienceItem: () =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            experience: {
              ...state.resume.experience,
              data: {
                items: [
                  ...state.resume.experience.data.items,
                  {
                    id: createId("experience"),
                    company: "Новая компания",
                    role: "Новая должность",
                    location: "",
                    startDate: "",
                    endDate: "",
                    current: false,
                    description: "",
                    bullets: [],
                  },
                ],
              },
            },
          }),
        })),
      updateExperienceItem: (itemId, patch) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            experience: {
              ...state.resume.experience,
              data: {
                items: updateItemById(
                  state.resume.experience.data.items,
                  itemId,
                  (item) => ({
                    ...item,
                    ...patch,
                  }),
                ),
              },
            },
          }),
        })),
      removeExperienceItem: (itemId) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            experience: {
              ...state.resume.experience,
              data: {
                items: state.resume.experience.data.items.filter(
                  (item) => item.id !== itemId,
                ),
              },
            },
          }),
        })),
      addEducationItem: () =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            education: {
              ...state.resume.education,
              data: {
                items: [
                  ...state.resume.education.data.items,
                  {
                    id: createId("education"),
                    institution: "Новое учебное заведение",
                    degree: "Новая степень",
                    location: "",
                    startDate: "",
                    endDate: "",
                    description: "",
                  },
                ],
              },
            },
          }),
        })),
      updateEducationItem: (itemId, patch) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            education: {
              ...state.resume.education,
              data: {
                items: updateItemById(
                  state.resume.education.data.items,
                  itemId,
                  (item) => ({
                    ...item,
                    ...patch,
                  }),
                ),
              },
            },
          }),
        })),
      removeEducationItem: (itemId) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            education: {
              ...state.resume.education,
              data: {
                items: state.resume.education.data.items.filter(
                  (item) => item.id !== itemId,
                ),
              },
            },
          }),
        })),
      updateSkills: (groups) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            skills: {
              ...state.resume.skills,
              data: {
                groups,
              },
            },
          }),
        })),
      updateLanguages: (languages) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            languages: {
              ...state.resume.languages,
              data: {
                items: languages,
              },
            },
          }),
        })),
      addCustomSection: () =>
        set((state) => {
          const sectionId = createId("custom-section");
          const newSection: CustomSection = {
            id: sectionId,
            type: "custom",
            title: "Новый раздел",
            visible: true,
            data: {
              layout: "list",
              items: [],
            },
          };

          return {
            resume: stampResume({
              ...state.resume,
              customSections: [...state.resume.customSections, newSection],
              sectionOrder: [
                ...state.resume.sectionOrder,
                { id: sectionId, type: "custom" },
              ],
            }),
          };
        }),
      updateCustomSection: (sectionId, patch) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            customSections: state.resume.customSections.map((section) =>
              section.id === sectionId
                ? {
                    ...section,
                    ...patch,
                    data: patch.data
                      ? {
                          ...section.data,
                          ...patch.data,
                        }
                      : section.data,
                  }
                : section,
            ),
          }),
        })),
      addCustomSectionItem: (sectionId) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            customSections: state.resume.customSections.map((section) =>
              section.id === sectionId
                ? {
                    ...section,
                    data: {
                      ...section.data,
                      items: [
                        ...section.data.items,
                        {
                          id: createId("custom-item"),
                          title: "Новый пункт",
                          subtitle: "",
                          location: "",
                          startDate: "",
                          endDate: "",
                          description: "",
                          bullets: [],
                        },
                      ],
                    },
                  }
                : section,
            ),
          }),
        })),
      updateCustomSectionItem: (sectionId, itemId, patch) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            customSections: state.resume.customSections.map((section) =>
              section.id === sectionId
                ? {
                    ...section,
                    data: {
                      ...section.data,
                      items: section.data.items.map((item) =>
                        item.id === itemId ? { ...item, ...patch } : item,
                      ),
                    },
                  }
                : section,
            ),
          }),
        })),
      removeCustomSectionItem: (sectionId, itemId) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            customSections: state.resume.customSections.map((section) =>
              section.id === sectionId
                ? {
                    ...section,
                    data: {
                      ...section.data,
                      items: section.data.items.filter(
                        (item) => item.id !== itemId,
                      ),
                    },
                  }
                : section,
            ),
          }),
        })),
      removeCustomSection: (sectionId) =>
        set((state) => ({
          resume: stampResume({
            ...state.resume,
            customSections: state.resume.customSections.filter(
              (section) => section.id !== sectionId,
            ),
            sectionOrder: state.resume.sectionOrder.filter(
              (section) => section.id !== sectionId,
            ),
          }),
        })),
      reorderSections: (sectionIds) =>
        set((state) => {
          const existingOrder = state.resume.sectionOrder;

          if (sectionIds.length !== existingOrder.length) {
            return state;
          }

          const orderLookup = new Map(
            existingOrder.map((section) => [section.id, section]),
          );
          const reordered = sectionIds
            .map((sectionId) => orderLookup.get(sectionId))
            .filter(
              (
                section,
              ): section is NonNullable<typeof section> => section !== undefined,
            );

          if (reordered.length !== existingOrder.length) {
            return state;
          }

          return {
            resume: stampResume({
              ...state.resume,
              sectionOrder: reordered,
            }),
          };
        }),
      resetResume: () =>
        set({
          resume: createDefaultResume(),
        }),
    }),
    {
      name: "resume-builder-v0.1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        resume: state.resume,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
