export const RESUME_FONT_FAMILY = "ResumeArial";
export const RESUME_BROWSER_FONT_FAMILY = "Arial, Helvetica, sans-serif";

export const RESUME_TOKENS = {
  colors: {
    ink: "#18181b",
    body: "#3f3f46",
    muted: "#52525b",
    subtle: "#71717a",
    soft: "#a1a1aa",
    border: "#e4e4e7",
    paper: "#ffffff",
    paperAlt: "#fafafa",
  },
  typography: {
    eyebrow: 8,
    sectionTitle: 8.5,
    name: 24,
    headline: 11.5,
    body: 10,
    meta: 9.5,
    date: 8,
    itemTitle: 11.5,
    groupTitle: 10.5,
    chip: 9.5,
  },
  spacing: {
    pagePaddingX: 32,
    pagePaddingY: 28,
    sectionGap: 14,
    itemGap: 6,
    paragraphGap: 6,
    bulletGap: 6,
    contactGapX: 8,
    contactGapY: 0,
    headerBottom: 18,
    sectionHeadingBottom: 8,
    sectionHeadingPaddingBottom: 4,
    itemHeaderGap: 12,
    chipGap: 6,
    rowGap: 10,
    pageChromeHeight: 156,
    pageGap: 14,
    pageBottomSafety: 20,
    textMeasureSafety: 8,
    textChunkMaxHeightCap: 240,
  },
  radii: {
    page: 28,
    chip: 999,
    row: 12,
  },
  lineHeight: {
    header: 1.45,
    body: 1.6,
    bullet: 1.55,
    meta: 1.4,
  },
  letterSpacing: {
    eyebrow: 1.7,
    sectionTitle: 1.6,
    date: 1.2,
    contact: 0,
  },
} as const;

export function joinParts(parts: Array<string | false | undefined | null>) {
  return parts.filter(Boolean).join(" • ");
}

export function splitParagraphs(text: string) {
  const normalized = text.replace(/\r\n/g, "\n").trim();

  if (!normalized) {
    return [];
  }

  return normalized
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  current?: boolean,
) {
  return joinParts([startDate, current ? "Настоящее время" : endDate]);
}
