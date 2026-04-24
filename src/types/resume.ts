export const RESUME_SCHEMA_VERSION = "0.1.0" as const;

export type ResumeSectionType =
  | "header"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "languages"
  | "custom";

export interface ResumeSectionOrderItem {
  id: string;
  type: ResumeSectionType;
}

export interface ResumeMetadata {
  schemaVersion: typeof RESUME_SCHEMA_VERSION;
  templateId: string;
  locale: string;
  lastUpdated: string;
}

export interface ResumeHeaderData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedIn: string;
  github: string;
}

export interface ResumeSummaryData {
  content: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  skills: string[];
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  bullets: string[];
}

export interface CustomSectionData {
  layout: "list";
  items: CustomSectionItem[];
}

export interface ResumeSectionBase<
  TType extends ResumeSectionType,
  TData,
> {
  id: string;
  type: TType;
  title: string;
  visible: boolean;
  data: TData;
}

export type HeaderSection = ResumeSectionBase<"header", ResumeHeaderData>;
export type SummarySection = ResumeSectionBase<"summary", ResumeSummaryData>;
export type ExperienceSection = ResumeSectionBase<
  "experience",
  { items: ExperienceItem[] }
>;
export type EducationSection = ResumeSectionBase<
  "education",
  { items: EducationItem[] }
>;
export type SkillsSection = ResumeSectionBase<"skills", { groups: SkillGroup[] }>;
export type LanguagesSection = ResumeSectionBase<
  "languages",
  { items: LanguageItem[] }
>;
export type CustomSection = ResumeSectionBase<"custom", CustomSectionData>;

export interface ResumeDocument {
  id: string;
  metadata: ResumeMetadata;
  header: HeaderSection;
  summary: SummarySection;
  experience: ExperienceSection;
  education: EducationSection;
  skills: SkillsSection;
  languages: LanguagesSection;
  customSections: CustomSection[];
  // Ordered section references let us support drag-and-drop later
  // without coupling layout order to how section content is stored.
  sectionOrder: ResumeSectionOrderItem[];
}

export function createDefaultResume(): ResumeDocument {
  return {
    id: "resume-default",
    metadata: {
      schemaVersion: RESUME_SCHEMA_VERSION,
      templateId: "classic-a4",
      locale: "ru-RU",
      lastUpdated: "2026-04-22T00:00:00.000Z",
    },
    header: {
      id: "section-header",
      type: "header",
      title: "Профиль",
      visible: true,
      data: {
        fullName: "Алекс Морган",
        headline: "Фронтенд-инженер, ориентированный на продукт",
        email: "alex.morgan@example.com",
        phone: "+1 (555) 210-4478",
        location: "Москва",
        website: "alexmorgan.dev",
        linkedIn: "linkedin.com/in/alexmorgan",
        github: "github.com/alexmorgan",
      },
    },
    summary: {
      id: "section-summary",
      type: "summary",
      title: "О себе",
      visible: true,
      data: {
        content:
          "Фронтенд-инженер с 6+ годами опыта, который помогает командам быстро собирать аккуратные продуктовые интерфейсы. Сильные стороны: React, дизайн-системы, производительность и запуск MVP, способных вырасти в устойчивые платформы.",
      },
    },
    experience: {
      id: "section-experience",
      type: "experience",
      title: "Опыт работы",
      visible: true,
      data: {
        items: [
          {
            id: "experience-1",
            company: "Northstar Labs",
            role: "Старший фронтенд-инженер",
            location: "Удаленно",
            startDate: "2022",
            endDate: "",
            current: true,
            description:
              "Вёл продуктовые инициативы в клиентском дашборде и внутренней дизайн-системе.",
            bullets: [
              "Запустил модульный онбординг, который увеличил активацию на 18%.",
              "Совместно с дизайном стандартизировал переиспользуемые UI-примитивы для трёх продуктовых поверхностей.",
            ],
          },
          {
            id: "experience-2",
            company: "Juniper Studio",
            role: "Фронтенд-инженер",
            location: "Чикаго, США",
            startDate: "2019",
            endDate: "2022",
            current: false,
            description:
              "Создавал клиентские интерфейсы для SaaS и маркетплейс-продуктов.",
            bullets: [
              "Запускал дашборды на React и TypeScript для ранних B2B-стартапов.",
              "Улучшил Core Web Vitals за счёт упрощения путей рендера и уменьшения веса бандла.",
            ],
          },
        ],
      },
    },
    education: {
      id: "section-education",
      type: "education",
      title: "Образование",
      visible: true,
      data: {
        items: [
          {
            id: "education-1",
            institution: "University of Illinois Urbana-Champaign",
            degree: "Бакалавр компьютерных наук",
            location: "Иллинойс, США",
            startDate: "2014",
            endDate: "2018",
            description:
              "Фокус: взаимодействие человека и компьютера, инженерия ПО и визуализация данных.",
          },
        ],
      },
    },
    skills: {
      id: "section-skills",
      type: "skills",
      title: "Навыки",
      visible: true,
      data: {
        groups: [
          {
            id: "skill-group-core",
            name: "Ключевые навыки",
            skills: [
              "React",
              "Next.js",
              "TypeScript",
              "Tailwind CSS",
              "Дизайн-системы",
              "Доступность",
            ],
          },
        ],
      },
    },
    languages: {
      id: "section-languages",
      type: "languages",
      title: "Языки",
      visible: true,
      data: {
        items: [
          {
            id: "language-1",
            name: "Английский",
            proficiency: "Родной",
          },
          {
            id: "language-2",
            name: "Испанский",
            proficiency: "Профессиональный уровень",
          },
        ],
      },
    },
    customSections: [
      {
      id: "section-custom-projects",
      type: "custom",
      title: "Избранные проекты",
        visible: true,
        data: {
        layout: "list",
        items: [
          {
            id: "custom-item-1",
            title: "MVP конструктора резюме",
            subtitle: "Личный продукт",
            location: "Удаленно",
            startDate: "2026",
            endDate: "Настоящее время",
            description:
              "Создаю лёгкий рабочий процесс для резюме с фокусом на редактирование, живой предпросмотр и готовность к экспорту.",
            bullets: [
              "Спроектировал схему, которая поддерживает шаблоны, AI-переписывание и PDF-рендер.",
            ],
          },
        ],
      },
      },
    ],
    sectionOrder: [
      { id: "section-header", type: "header" },
      { id: "section-summary", type: "summary" },
      { id: "section-experience", type: "experience" },
      { id: "section-education", type: "education" },
      { id: "section-skills", type: "skills" },
      { id: "section-languages", type: "languages" },
      { id: "section-custom-projects", type: "custom" },
    ],
  };
}

export const defaultResume = createDefaultResume();
