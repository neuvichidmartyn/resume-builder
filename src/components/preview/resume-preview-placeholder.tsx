'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Badge } from "@/components/ui/badge";
import {
  RESUME_BROWSER_FONT_FAMILY,
  RESUME_TOKENS,
  joinParts,
  splitParagraphs,
} from "@/lib/resume-design";
import type {
  CustomSection,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ResumeDocument,
} from "@/types/resume";

type PreviewBlock = {
  key: string;
  height: number;
  content: ReactNode;
  gapBefore?: number;
};

type PreviewPage = {
  blocks: PreviewBlock[];
};

type MeasurementContext = {
  root: HTMLDivElement;
  cache: Map<string, number>;
  contentWidth: number;
  textChunkMaxHeight: number;
};

const PAGE_RATIO = 297 / 210;
const PAGE_CHROME_HEIGHT = RESUME_TOKENS.spacing.pagePaddingY * 2;
const PAGE_GAP = RESUME_TOKENS.spacing.pageGap;
const PAGE_BOTTOM_SAFETY = RESUME_TOKENS.spacing.pageBottomSafety;
const TEXT_MEASURE_SAFETY = RESUME_TOKENS.spacing.textMeasureSafety;
const TEXT_CHUNK_MAX_HEIGHT_CAP = RESUME_TOKENS.spacing.textChunkMaxHeightCap;
const PAGE_PADDING_Y = RESUME_TOKENS.spacing.pagePaddingY;
const PAGE_PADDING_X = RESUME_TOKENS.spacing.pagePaddingX;

const PARAGRAPH_CLASS = "text-sm leading-7 text-zinc-700";
const DESCRIPTION_CLASS = "text-sm leading-6 text-zinc-600";
const BULLET_CLASS = "text-sm leading-6 text-zinc-700";

function chunkArray<T>(items: T[], size: number) {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

function measureNodeHeight(
  context: MeasurementContext,
  cacheKey: string,
  buildNode: () => HTMLElement,
) {
  const cachedHeight = context.cache.get(cacheKey);

  if (cachedHeight !== undefined) {
    return cachedHeight;
  }

  const node = buildNode();
  context.root.appendChild(node);
  const height = Math.ceil(node.getBoundingClientRect().height) + TEXT_MEASURE_SAFETY;
  context.root.removeChild(node);
  context.cache.set(cacheKey, height);
  return height;
}

function createTextProbe(
  text: string,
  className: string,
  contentWidth: number,
  continuation: boolean,
) {
  const wrapper = document.createElement("div");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className = "w-full";

  const paragraph = document.createElement("p");
  paragraph.className = [
    className,
    "w-full",
    "break-words",
    "whitespace-pre-line",
    continuation ? "pl-0" : "",
  ]
    .filter(Boolean)
    .join(" ");
  paragraph.textContent = text;

  wrapper.appendChild(paragraph);
  return wrapper;
}

function createBulletProbe(
  text: string,
  contentWidth: number,
  continuation: boolean,
) {
  const wrapper = document.createElement("div");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className = [
    "flex w-full gap-2",
    continuation ? "pl-5" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const dot = document.createElement("span");
  dot.className = [
    "mt-2 h-1.5 w-1.5 rounded-full bg-zinc-400",
    continuation ? "opacity-0" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const paragraph = document.createElement("p");
  paragraph.className = [
    BULLET_CLASS,
    "min-w-0",
    "flex-1",
    "break-words",
    "whitespace-pre-line",
  ].join(" ");
  paragraph.textContent = text;

  wrapper.append(dot, paragraph);
  return wrapper;
}

function createSectionHeadingProbe(title: string, contentWidth: number) {
  const wrapper = document.createElement("div");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className = "w-full border-b border-zinc-200 pb-2";

  const heading = document.createElement("h2");
  heading.className =
    "text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500";
  heading.textContent = title;

  wrapper.appendChild(heading);
  return wrapper;
}

function createHeaderProbe(
  header: ResumeDocument["header"]["data"],
  contentWidth: number,
) {
  const wrapper = document.createElement("header");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className = "w-full space-y-4";

  const intro = document.createElement("div");
  intro.className = "space-y-2";

  const name = document.createElement("h1");
  name.className = "break-words text-3xl font-semibold tracking-tight text-zinc-950";
  name.textContent = header.fullName;

  const headline = document.createElement("p");
  headline.className = "break-words text-base text-zinc-700";
  headline.textContent = header.headline;

  intro.append(name, headline);

  const contacts = document.createElement("div");
  contacts.className = "flex flex-wrap gap-x-2 gap-y-1 text-sm text-zinc-500";

  [
    header.email,
    header.phone,
    header.location,
    header.website,
    header.linkedIn,
    header.github,
  ]
    .filter(Boolean)
    .forEach((contact) => {
      const contactNode = document.createElement("span");
      contactNode.className = "break-words";
      contactNode.textContent = contact;
      contacts.appendChild(contactNode);
    });

  wrapper.append(intro, contacts);
  return wrapper;
}

function createTwoColumnHeaderProbe(
  title: string,
  meta: string,
  date: string,
  titleClassName: string,
  metaClassName: string,
  contentWidth: number,
) {
  const wrapper = document.createElement("div");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className = "w-full space-y-1";

  const row = document.createElement("div");
  row.className = "flex items-start justify-between gap-4";

  const left = document.createElement("div");
  left.className = "min-w-0";

  const titleNode = document.createElement("p");
  titleNode.className = titleClassName;
  titleNode.textContent = title;

  const metaNode = document.createElement("p");
  metaNode.className = metaClassName;
  metaNode.textContent = meta;

  const dateNode = document.createElement("p");
  dateNode.className =
    "shrink-0 text-xs uppercase tracking-[0.18em] text-zinc-400";
  dateNode.textContent = date;

  left.append(titleNode, metaNode);
  row.append(left, dateNode);
  wrapper.appendChild(row);
  return wrapper;
}

function createSkillRowProbe(skills: string[], contentWidth: number) {
  const wrapper = document.createElement("div");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className = "flex w-full flex-wrap gap-2";

  skills.forEach((skill) => {
    const chip = document.createElement("span");
    chip.className =
      "rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700";
    chip.textContent = skill;
    wrapper.appendChild(chip);
  });

  return wrapper;
}

function createLanguageRowProbe(
  name: string,
  proficiency: string,
  contentWidth: number,
) {
  const wrapper = document.createElement("div");
  wrapper.style.width = `${contentWidth}px`;
  wrapper.className =
    "flex w-full items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 px-4 py-2.5";

  const nameNode = document.createElement("p");
  nameNode.className = "font-medium text-zinc-900";
  nameNode.textContent = name;

  const levelNode = document.createElement("p");
  levelNode.className = "text-sm text-zinc-600";
  levelNode.textContent = proficiency;

  wrapper.append(nameNode, levelNode);
  return wrapper;
}

function measureTextHeight(
  context: MeasurementContext,
  cacheKey: string,
  buildNode: () => HTMLElement,
) {
  return measureNodeHeight(context, cacheKey, buildNode);
}

function splitTextIntoChunks(
  paragraph: string,
  context: MeasurementContext,
  className: string,
  isBullet: boolean,
) {
  const words = paragraph.split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return [];
  }

  const measureChunk = (text: string, continuation: boolean) => {
    const cacheKey = [
      isBullet ? "bullet" : "paragraph",
      context.contentWidth,
      className,
      continuation ? "continuation" : "base",
      text,
    ].join("|");

    return measureTextHeight(context, cacheKey, () =>
      isBullet
        ? createBulletProbe(text, context.contentWidth, continuation)
        : createTextProbe(text, className, context.contentWidth, continuation),
    );
  };

  if (measureChunk(paragraph, false) <= context.textChunkMaxHeight) {
    return [paragraph];
  }

  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < words.length) {
    let low = startIndex + 1;
    let high = words.length;
    let bestIndex = startIndex + 1;

    while (low <= high) {
      const middleIndex = Math.floor((low + high) / 2);
      const candidate = words.slice(startIndex, middleIndex).join(" ");
      const height = measureChunk(candidate, chunks.length > 0);

      if (height <= context.textChunkMaxHeight) {
        bestIndex = middleIndex;
        low = middleIndex + 1;
      } else {
        high = middleIndex - 1;
      }
    }

    if (bestIndex <= startIndex) {
      bestIndex = startIndex + 1;
    }

    chunks.push(words.slice(startIndex, bestIndex).join(" "));
    startIndex = bestIndex;
  }

  return chunks;
}

function buildMeasuredParagraphBlocks(
  keyPrefix: string,
  text: string,
  context: MeasurementContext,
  className: string,
  options?: {
    bullet?: boolean;
  },
): PreviewBlock[] {
  const paragraphs = splitParagraphs(text);

  return paragraphs.flatMap((paragraph, paragraphIndex) => {
    const chunks = splitTextIntoChunks(
      paragraph,
      context,
      className,
      options?.bullet ?? false,
    );

    return chunks.map((chunk, chunkIndex) => {
      const cacheKey = [
        keyPrefix,
        paragraphIndex,
        chunkIndex,
        context.contentWidth,
        chunk,
        className,
        options?.bullet ? "bullet" : "paragraph",
      ].join("|");

      const height = measureTextHeight(context, cacheKey, () =>
        options?.bullet
          ? createBulletProbe(chunk, context.contentWidth, chunkIndex > 0)
          : createTextProbe(chunk, className, context.contentWidth, false),
      );

      return {
        key: `${keyPrefix}-paragraph-${paragraphIndex}-${chunkIndex}`,
        gapBefore: chunkIndex === 0 ? PAGE_GAP : 0,
        height,
        content: options?.bullet ? (
          <div
            className={`flex gap-2 ${chunkIndex > 0 ? "pl-5" : ""}`}
          >
            <span
              className={`mt-2 h-1.5 w-1.5 rounded-full bg-zinc-400 ${
                chunkIndex > 0 ? "opacity-0" : ""
              }`}
            />
            <p className={`${BULLET_CLASS} min-w-0 flex-1 break-words whitespace-pre-line`}>
              {chunk}
            </p>
          </div>
        ) : (
          <p
            className={`${className} break-words whitespace-pre-line`}
          >
            {chunk}
          </p>
        ),
      };
    });
  });
}

function buildExperienceBlocks(
  item: ExperienceItem,
  context: MeasurementContext,
): PreviewBlock[] {
  const blocks: PreviewBlock[] = [
    {
      key: `experience-${item.id}-header`,
      height: measureTextHeight(context, `experience-${item.id}-header`, () =>
        createTwoColumnHeaderProbe(
          item.role,
          joinParts([item.company, item.location]),
          joinParts([item.startDate, item.current ? "Настоящее время" : item.endDate]),
          "break-words text-base font-semibold text-zinc-950",
          "break-words text-sm text-zinc-600",
          context.contentWidth,
        ),
      ),
      content: (
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="break-words text-base font-semibold text-zinc-950">
                {item.role}
              </p>
              <p className="break-words text-sm text-zinc-600">
                {joinParts([item.company, item.location])}
              </p>
            </div>
            <p className="shrink-0 text-xs uppercase tracking-[0.18em] text-zinc-400">
              {joinParts([item.startDate, item.current ? "Настоящее время" : item.endDate])}
            </p>
          </div>
        </div>
      ),
    },
  ];

  if (item.description.trim()) {
    blocks.push(
      ...buildMeasuredParagraphBlocks(
        `experience-${item.id}-description`,
        item.description,
        context,
        DESCRIPTION_CLASS,
      ),
    );
  }

  if (item.bullets.length > 0) {
    item.bullets.forEach((bullet, bulletIndex) => {
      const bulletBlocks = buildMeasuredParagraphBlocks(
        `experience-${item.id}-bullet-${bulletIndex}`,
        bullet,
        context,
        BULLET_CLASS,
        { bullet: true },
      );

      blocks.push(...bulletBlocks);
    });
  }

  return blocks;
}

function buildEducationBlocks(
  item: EducationItem,
  context: MeasurementContext,
): PreviewBlock[] {
  const blocks: PreviewBlock[] = [
    {
      key: `education-${item.id}-header`,
      height: measureTextHeight(context, `education-${item.id}-header`, () =>
        createTwoColumnHeaderProbe(
          item.degree,
          joinParts([item.institution, item.location]),
          joinParts([item.startDate, item.endDate]),
          "break-words font-semibold text-zinc-950",
          "break-words text-sm text-zinc-600",
          context.contentWidth,
        ),
      ),
      content: (
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="break-words font-semibold text-zinc-950">
                {item.degree}
              </p>
              <p className="break-words text-sm text-zinc-600">
                {joinParts([item.institution, item.location])}
              </p>
            </div>
            <p className="shrink-0 text-xs uppercase tracking-[0.18em] text-zinc-400">
              {joinParts([item.startDate, item.endDate])}
            </p>
          </div>
        </div>
      ),
    },
  ];

  if (item.description.trim()) {
    blocks.push(
      ...buildMeasuredParagraphBlocks(
        `education-${item.id}-description`,
        item.description,
        context,
        DESCRIPTION_CLASS,
      ),
    );
  }

  return blocks;
}

function buildCustomSectionBlocks(
  section: CustomSection,
  context: MeasurementContext,
): PreviewBlock[] {
  const blocks: PreviewBlock[] = [
    {
      key: `custom-${section.id}-heading`,
      height: measureTextHeight(context, `custom-${section.id}-heading`, () =>
        createSectionHeadingProbe(section.title, context.contentWidth),
      ),
      content: <SectionHeading>{section.title}</SectionHeading>,
    },
  ];

  for (const item of section.data.items) {
    blocks.push({
      key: `custom-${section.id}-${item.id}-header`,
      height: measureTextHeight(context, `custom-${section.id}-${item.id}-header`, () =>
        createTwoColumnHeaderProbe(
          item.title,
          joinParts([item.subtitle, item.location]),
          joinParts([item.startDate, item.endDate]),
          "break-words text-base font-semibold text-zinc-950",
          "break-words text-sm text-zinc-600",
          context.contentWidth,
        ),
      ),
      content: (
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="break-words text-base font-semibold text-zinc-950">
                {item.title}
              </p>
              <p className="break-words text-sm text-zinc-600">
                {joinParts([item.subtitle, item.location])}
              </p>
            </div>
            <p className="shrink-0 text-xs uppercase tracking-[0.18em] text-zinc-400">
              {joinParts([item.startDate, item.endDate])}
            </p>
          </div>
        </div>
      ),
    });

    if (item.description.trim()) {
      blocks.push(
        ...buildMeasuredParagraphBlocks(
          `custom-${section.id}-${item.id}-description`,
          item.description,
          context,
          DESCRIPTION_CLASS,
        ),
      );
    }

    item.bullets.forEach((bullet, bulletIndex) => {
      const bulletBlocks = buildMeasuredParagraphBlocks(
        `custom-${section.id}-${item.id}-bullet-${bulletIndex}`,
        bullet,
        context,
        BULLET_CLASS,
        { bullet: true },
      );

      blocks.push(...bulletBlocks);
    });
  }

  return blocks;
}

function buildSkillBlocks(
  groups: ResumeDocument["skills"]["data"]["groups"],
  context: MeasurementContext,
) {
  return groups.flatMap((group) =>
    chunkArray(group.skills, 4).map((row, rowIndex) => ({
      key: `skills-${group.id}-row-${rowIndex}`,
      height: measureTextHeight(context, `skills-${group.id}-row-${rowIndex}`, () =>
        createSkillRowProbe(row, context.contentWidth),
      ),
      content: (
        <div className="flex flex-wrap gap-2">
          {row.map((skill, skillIndex) => (
            <span
              className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700"
              key={`${group.id}-skill-${rowIndex}-${skillIndex}`}
            >
              {skill}
            </span>
          ))}
        </div>
      ),
    })),
  );
}

function buildLanguageBlocks(
  items: LanguageItem[],
  context: MeasurementContext,
) {
  return items.map((language) => ({
    key: `language-${language.id}`,
    height: measureTextHeight(context, `language-${language.id}`, () =>
      createLanguageRowProbe(language.name, language.proficiency, context.contentWidth),
    ),
    content: (
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 px-4 py-2.5">
        <p className="font-medium text-zinc-900">{language.name}</p>
        <p className="text-sm text-zinc-600">{language.proficiency}</p>
      </div>
    ),
  }));
}

function buildResumeBlocks(
  resume: ResumeDocument,
  context: MeasurementContext,
): PreviewBlock[] {
  const blocks: PreviewBlock[] = [];

  const header = resume.header.data;
  const contacts = [
    header.email,
    header.phone,
    header.location,
    header.website,
    header.linkedIn,
    header.github,
  ].filter(Boolean);

  blocks.push({
    key: "resume-header",
    height: measureTextHeight(context, "resume-header", () =>
      createHeaderProbe(header, context.contentWidth),
    ),
    content: (
      <header className="space-y-4">
        <div className="space-y-2">
          <h1 className="break-words text-3xl font-semibold tracking-tight text-zinc-950">
            {header.fullName}
          </h1>
          <p className="break-words text-base text-zinc-700">
            {header.headline}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-zinc-500">
          {contacts.map((contact, index) => (
            <span className="break-words" key={`contact-${index}-${contact}`}>
              {contact}
            </span>
          ))}
        </div>
      </header>
    ),
  });

  for (const section of resume.sectionOrder) {
    if (section.type === "summary" && resume.summary.visible) {
      blocks.push({
        key: "summary-heading",
        height: measureTextHeight(context, "summary-heading", () =>
          createSectionHeadingProbe(resume.summary.title, context.contentWidth),
        ),
        content: <SectionHeading>{resume.summary.title}</SectionHeading>,
      });

      if (resume.summary.data.content.trim()) {
        blocks.push(
          ...buildMeasuredParagraphBlocks(
            "summary",
            resume.summary.data.content,
            context,
            PARAGRAPH_CLASS,
          ),
        );
      }
      continue;
    }

    if (section.type === "experience" && resume.experience.visible) {
      blocks.push({
        key: "experience-heading",
        height: measureTextHeight(context, "experience-heading", () =>
          createSectionHeadingProbe(resume.experience.title, context.contentWidth),
        ),
        content: <SectionHeading>{resume.experience.title}</SectionHeading>,
      });

      for (const item of resume.experience.data.items) {
        blocks.push(...buildExperienceBlocks(item, context));
      }
      continue;
    }

    if (section.type === "education" && resume.education.visible) {
      blocks.push({
        key: "education-heading",
        height: measureTextHeight(context, "education-heading", () =>
          createSectionHeadingProbe(resume.education.title, context.contentWidth),
        ),
        content: <SectionHeading>{resume.education.title}</SectionHeading>,
      });

      for (const item of resume.education.data.items) {
        blocks.push(...buildEducationBlocks(item, context));
      }
      continue;
    }

    if (section.type === "skills" && resume.skills.visible) {
      blocks.push({
        key: "skills-heading",
        height: measureTextHeight(context, "skills-heading", () =>
          createSectionHeadingProbe(resume.skills.title, context.contentWidth),
        ),
        content: <SectionHeading>{resume.skills.title}</SectionHeading>,
      });
      blocks.push(...buildSkillBlocks(resume.skills.data.groups, context));
      continue;
    }

    if (section.type === "languages" && resume.languages.visible) {
      blocks.push({
        key: "languages-heading",
        height: measureTextHeight(context, "languages-heading", () =>
          createSectionHeadingProbe(resume.languages.title, context.contentWidth),
        ),
        content: <SectionHeading>{resume.languages.title}</SectionHeading>,
      });
      blocks.push(...buildLanguageBlocks(resume.languages.data.items, context));
      continue;
    }

    if (section.type === "custom") {
      const customSection = resume.customSections.find(
        (item) => item.id === section.id,
      );

      if (!customSection?.visible) {
        continue;
      }

      blocks.push(...buildCustomSectionBlocks(customSection, context));
    }
  }

  return blocks;
}

function paginateBlocks(blocks: PreviewBlock[], pageContentHeight: number) {
  const pages: PreviewPage[] = [];
  const usableHeight = Math.max(420, pageContentHeight - PAGE_BOTTOM_SAFETY);
  let currentBlocks: PreviewBlock[] = [];
  let currentHeight = 0;

  for (const block of blocks) {
    const gap = currentBlocks.length === 0 ? 0 : (block.gapBefore ?? PAGE_GAP);
    const nextHeight =
      currentBlocks.length === 0
        ? block.height
        : currentHeight + gap + block.height;

    if (currentBlocks.length > 0 && nextHeight > usableHeight) {
      pages.push({ blocks: currentBlocks });
      currentBlocks = [block];
      currentHeight = block.height;
      continue;
    }

    currentBlocks.push(block);
    currentHeight = nextHeight;
  }

  if (currentBlocks.length > 0) {
    pages.push({ blocks: currentBlocks });
  }

  return pages.length > 0 ? pages : [{ blocks: [] }];
}

function usePreviewWidth() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const updateWidth = () => {
      setWidth(element.getBoundingClientRect().width);
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      updateWidth();
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

function SectionHeading({ children }: { children: string }) {
  return (
    <div className="border-b border-zinc-200 pb-2">
      <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">
        {children}
      </h2>
    </div>
  );
}

export function ResumePreviewPlaceholder({
  resume,
}: {
  resume: ResumeDocument;
}) {
  const { ref, width } = usePreviewWidth();
  const measureRootRef = useRef<HTMLDivElement | null>(null);
  const measurementCacheRef = useRef<Map<string, number>>(new Map());
  const [fontVersion, setFontVersion] = useState(0);
  const [pages, setPages] = useState<PreviewPage[]>([{ blocks: [] }]);

  const pageOuterHeight = width > 0 ? Math.round(width * PAGE_RATIO) : 980;
  const pageContentHeight = Math.max(
    320,
    pageOuterHeight - PAGE_CHROME_HEIGHT,
  );
  const pageContentWidth = Math.max(240, width - PAGE_PADDING_X * 2);
  const textChunkMaxHeight = Math.max(
    140,
    Math.min(
      TEXT_CHUNK_MAX_HEIGHT_CAP,
      Math.floor(pageContentHeight * 0.36),
    ),
  );

  useEffect(() => {
    if (!("fonts" in document)) {
      return;
    }

    let cancelled = false;

    void document.fonts.ready.then(() => {
      if (!cancelled) {
        setFontVersion((currentVersion) => currentVersion + 1);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useLayoutEffect(() => {
    const measureRoot = measureRootRef.current;

    if (!measureRoot || width <= 0) {
      return;
    }

    measurementCacheRef.current.clear();
    measureRoot.style.width = `${pageContentWidth}px`;
    measureRoot.style.fontFamily = RESUME_BROWSER_FONT_FAMILY;

    const context: MeasurementContext = {
      root: measureRoot,
      cache: measurementCacheRef.current,
      contentWidth: pageContentWidth,
      textChunkMaxHeight,
    };

    const nextBlocks = buildResumeBlocks(resume, context);
    setPages(paginateBlocks(nextBlocks, pageContentHeight));
  }, [fontVersion, pageContentHeight, pageContentWidth, resume, textChunkMaxHeight, width]);

  return (
    <section className="rounded-[32px] border border-zinc-200 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
            Живой предпросмотр
          </h2>
          <p className="text-sm text-zinc-600">
            Многостраничный браузерный макет A4 со стеком страниц.
          </p>
        </div>
        <Badge>210 × 297 мм</Badge>
      </div>

      <div ref={ref} className="space-y-6">
        {pages.map((page, pageIndex) => (
          <article
            className="relative w-full overflow-visible rounded-[28px] border border-zinc-200 bg-white shadow-[0_24px_80px_rgba(24,24,27,0.10)]"
            key={`preview-page-${pageIndex}`}
            style={{
              height: `${pageOuterHeight}px`,
              color: RESUME_TOKENS.colors.ink,
              fontFamily: RESUME_BROWSER_FONT_FAMILY,
            }}
          >
            <div
              className="flex h-full flex-col overflow-visible"
              style={{
                padding: `${PAGE_PADDING_Y}px ${PAGE_PADDING_X}px`,
              }}
            >
              <div className="flex flex-col overflow-visible">
                {page.blocks.map((block) => (
                  <div
                    className="overflow-visible"
                    key={block.key}
                    style={{
                      marginTop:
                        page.blocks[0]?.key === block.key
                          ? 0
                          : block.gapBefore ?? PAGE_GAP,
                    }}
                  >
                    {block.content}
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[100000px] top-0 overflow-hidden opacity-0"
        ref={measureRootRef}
        style={{ fontFamily: RESUME_BROWSER_FONT_FAMILY }}
      />
    </section>
  );
}
