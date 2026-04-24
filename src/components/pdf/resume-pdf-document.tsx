import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";

import {
  RESUME_FONT_FAMILY,
  RESUME_TOKENS,
  formatDateRange,
  joinParts,
  splitParagraphs,
} from "@/lib/resume-design";
import { RESUME_PDF_LAYOUT } from "@/lib/resume-pdf-layout";
import type {
  CustomSection,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ResumeDocument,
} from "@/types/resume";

let fontsRegistered = false;

function registerFonts() {
  if (fontsRegistered) {
    return;
  }

  const fontBaseUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/fonts`
      : "/fonts";

  Font.register({
    family: RESUME_FONT_FAMILY,
    fonts: [
      { src: `${fontBaseUrl}/arial.ttf`, fontWeight: 400 },
      { src: `${fontBaseUrl}/arialbd.ttf`, fontWeight: 700 },
      { src: `${fontBaseUrl}/ariali.ttf`, fontStyle: "italic" },
      { src: `${fontBaseUrl}/arialbi.ttf`, fontWeight: 700, fontStyle: "italic" },
    ],
  });

  fontsRegistered = true;
}

registerFonts();

const PDF = RESUME_PDF_LAYOUT;

const styles = StyleSheet.create({
  page: {
    paddingTop: PDF.pagePaddingY,
    paddingBottom: PDF.pagePaddingY,
    paddingHorizontal: PDF.pagePaddingX,
    fontFamily: RESUME_FONT_FAMILY,
    color: RESUME_TOKENS.colors.ink,
    fontSize: RESUME_TOKENS.typography.body,
    lineHeight: RESUME_TOKENS.lineHeight.body,
  },
  header: {
    marginBottom: PDF.headerBottom,
  },
  headerIntro: {
    marginBottom: PDF.headerIntroBottom,
  },
  fullName: {
    fontSize: RESUME_TOKENS.typography.name,
    fontWeight: 700,
    marginBottom: PDF.headerNameBottom,
    lineHeight: 1.25,
  },
  headline: {
    fontSize: RESUME_TOKENS.typography.headline,
    color: RESUME_TOKENS.colors.body,
    marginBottom: PDF.headerHeadlineBottom,
    lineHeight: 1.25,
  },
  contacts: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: PDF.contactsTop,
    marginBottom: PDF.contactsBottom,
  },
  contact: {
    color: RESUME_TOKENS.colors.muted,
    fontSize: RESUME_TOKENS.typography.meta,
    marginRight: PDF.contactGapX,
    marginBottom: 0,
  },
  section: {
    marginBottom: PDF.sectionGap,
  },
  sectionHeading: {
    marginBottom: PDF.sectionHeadingBottom,
    paddingBottom: PDF.sectionHeadingPaddingBottom,
    borderBottomWidth: 1,
    borderBottomColor: RESUME_TOKENS.colors.border,
  },
  sectionHeadingText: {
    fontSize: RESUME_TOKENS.typography.sectionTitle,
    fontWeight: 700,
    color: RESUME_TOKENS.colors.subtle,
    letterSpacing: RESUME_TOKENS.letterSpacing.sectionTitle,
    textTransform: "uppercase",
  },
  sectionBody: {
    marginTop: PDF.sectionBodyTop,
  },
  paragraph: {
    fontSize: RESUME_TOKENS.typography.body,
    color: RESUME_TOKENS.colors.body,
    lineHeight: RESUME_TOKENS.lineHeight.body,
  },
  paragraphSpacing: {
    marginTop: PDF.paragraphGap,
  },
  itemBodySpacing: {
    marginTop: PDF.itemBodyTop,
  },
  item: {
    marginBottom: PDF.itemGap,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  itemLeft: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: RESUME_TOKENS.typography.itemTitle,
    fontWeight: 700,
    color: RESUME_TOKENS.colors.ink,
    marginBottom: PDF.itemTitleBottom,
  },
  itemMeta: {
    fontSize: RESUME_TOKENS.typography.meta,
    color: RESUME_TOKENS.colors.muted,
    lineHeight: RESUME_TOKENS.lineHeight.meta,
  },
  itemDate: {
    flexShrink: 0,
    fontSize: RESUME_TOKENS.typography.date,
    color: RESUME_TOKENS.colors.soft,
    textTransform: "uppercase",
    letterSpacing: RESUME_TOKENS.letterSpacing.date,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 2,
  },
  bulletMarker: {
    fontSize: 11,
    lineHeight: 1.4,
    color: RESUME_TOKENS.colors.soft,
    width: 10,
    marginRight: PDF.bulletGap,
  },
  bulletText: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    fontSize: RESUME_TOKENS.typography.body,
    lineHeight: RESUME_TOKENS.lineHeight.bullet,
    color: RESUME_TOKENS.colors.body,
  },
  group: {
    marginBottom: PDF.paragraphGap,
  },
  groupTitle: {
    fontSize: RESUME_TOKENS.typography.groupTitle,
    fontWeight: 700,
    color: "#27272a",
    marginBottom: PDF.groupTitleBottom,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  chip: {
    borderWidth: 1,
    borderColor: RESUME_TOKENS.colors.border,
    backgroundColor: RESUME_TOKENS.colors.paperAlt,
    borderRadius: RESUME_TOKENS.radii.chip,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: PDF.chipGap,
    marginBottom: PDF.chipGap,
  },
  chipText: {
    fontSize: RESUME_TOKENS.typography.chip,
    color: RESUME_TOKENS.colors.body,
  },
  languageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: PDF.languagePaddingY,
    paddingHorizontal: PDF.languagePaddingX,
    borderWidth: 1,
    borderColor: RESUME_TOKENS.colors.border,
    backgroundColor: RESUME_TOKENS.colors.paperAlt,
    borderRadius: RESUME_TOKENS.radii.row,
    marginBottom: PDF.languageGapBottom,
  },
  languageName: {
    fontSize: RESUME_TOKENS.typography.body,
    fontWeight: 700,
    color: RESUME_TOKENS.colors.ink,
  },
  languageLevel: {
    fontSize: RESUME_TOKENS.typography.meta,
    color: RESUME_TOKENS.colors.muted,
  },
});

function resolveCustomSection(
  resume: ResumeDocument,
  sectionId: string,
) {
  return resume.customSections.find((section) => section.id === sectionId);
}

function SectionHeading({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeading} minPresenceAhead={80} wrap={false}>
      <Text style={styles.sectionHeadingText}>{title}</Text>
    </View>
  );
}

function SectionTextBlock({
  paragraphs,
}: {
  paragraphs: string[];
}) {
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        index > 0 ? (
          <View key={`${paragraph.slice(0, 16)}-${index}`} style={styles.paragraphSpacing}>
            <Text style={styles.paragraph}>{paragraph}</Text>
          </View>
        ) : (
          <Text key={`${paragraph.slice(0, 16)}-${index}`} style={styles.paragraph}>
            {paragraph}
          </Text>
        )
      ))}
    </>
  );
}

function ExperienceEntry({ item }: { item: ExperienceItem }) {
  return (
    <View style={styles.item} wrap={false}>
      <View style={styles.itemHeader} wrap={false}>
        <View style={styles.itemLeft}>
          <Text style={styles.itemTitle}>{item.role}</Text>
          <Text style={styles.itemMeta}>{joinParts([item.company, item.location])}</Text>
        </View>
        <Text style={styles.itemDate}>
          {formatDateRange(item.startDate, item.endDate, item.current)}
        </Text>
      </View>

      {item.description.trim() ? (
        <View style={styles.itemBodySpacing}>
          <Text style={styles.paragraph}>{item.description}</Text>
        </View>
      ) : null}

      {item.bullets.length > 0 ? (
        <View style={styles.itemBodySpacing}>
          {item.bullets.map((bullet, bulletIndex) => (
            <View key={bulletIndex} style={styles.bulletRow} wrap={false}>
              <Text style={styles.bulletMarker}>•</Text>
              <Text style={styles.bulletText}>{bullet}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function EducationEntry({ item }: { item: EducationItem }) {
  return (
    <View style={styles.item} wrap={false}>
      <View style={styles.itemHeader} wrap={false}>
        <View style={styles.itemLeft}>
          <Text style={styles.itemTitle}>{item.degree}</Text>
          <Text style={styles.itemMeta}>{joinParts([item.institution, item.location])}</Text>
        </View>
        <Text style={styles.itemDate}>{joinParts([item.startDate, item.endDate])}</Text>
      </View>

      {item.description.trim() ? (
        <View style={styles.itemBodySpacing}>
          <Text style={styles.paragraph}>{item.description}</Text>
        </View>
      ) : null}
    </View>
  );
}

function CustomSectionEntry({
  item,
}: {
  item: CustomSection["data"]["items"][number];
}) {
  return (
    <View style={styles.item} wrap={false}>
      <View style={styles.itemHeader} wrap={false}>
        <View style={styles.itemLeft}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemMeta}>{joinParts([item.subtitle, item.location])}</Text>
        </View>
        <Text style={styles.itemDate}>{joinParts([item.startDate, item.endDate])}</Text>
      </View>

      {item.description.trim() ? (
        <View style={styles.itemBodySpacing}>
          <Text style={styles.paragraph}>{item.description}</Text>
        </View>
      ) : null}

      {item.bullets.length > 0 ? (
        <View style={styles.itemBodySpacing}>
          {item.bullets.map((bullet, bulletIndex) => (
            <View key={bulletIndex} style={styles.bulletRow} wrap={false}>
              <Text style={styles.bulletMarker}>•</Text>
              <Text style={styles.bulletText}>{bullet}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function SkillsSection({
  title,
  groups,
}: {
  title: string;
  groups: ResumeDocument["skills"]["data"]["groups"];
}) {
  return (
    <View style={styles.section}>
      <SectionHeading title={title} />
      <View style={styles.sectionBody}>
        {groups.map((group) => (
          <View key={group.id} style={styles.group} wrap={false}>
            <Text style={styles.groupTitle}>{group.name}</Text>
            <View style={styles.chips}>
              {group.skills.map((skill, index) => (
                <View key={`${group.id}-skill-${index}`} style={styles.chip}>
                  <Text style={styles.chipText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function LanguagesSection({
  title,
  items,
}: {
  title: string;
  items: LanguageItem[];
}) {
  return (
    <View style={styles.section}>
      <SectionHeading title={title} />
      <View style={styles.sectionBody}>
        {items.map((language) => (
          <View key={language.id} style={styles.languageRow} wrap={false}>
            <Text style={styles.languageName}>{language.name}</Text>
            <Text style={styles.languageLevel}>{language.proficiency}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function buildSectionBlocks(resume: ResumeDocument) {
  return resume.sectionOrder
    .map((section): ReactNode | null => {
      if (section.type === "header") {
        if (!resume.header.visible) {
          return null;
        }

        const header = resume.header.data;
        const contacts = [
          header.email,
          header.phone,
          header.location,
          header.website,
          header.linkedIn,
          header.github,
        ].filter(Boolean);

        return (
          <View key={section.id} style={styles.section}>
            <View style={styles.header}>
              <View style={styles.headerIntro}>
                <Text style={styles.fullName}>{header.fullName}</Text>
                <Text style={styles.headline}>{header.headline}</Text>
              </View>
              {contacts.length > 0 ? (
                <View style={styles.contacts}>
                  {contacts.map((contact, contactIndex) => (
                    <Text key={`${section.id}-contact-${contactIndex}`} style={styles.contact}>
                      {contact}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        );
      }

      if (section.type === "summary") {
        if (!resume.summary.visible || !resume.summary.data.content.trim()) {
          return null;
        }

        return (
          <View key={section.id} style={styles.section}>
            <SectionHeading title={resume.summary.title} />
            <View style={styles.sectionBody}>
              <SectionTextBlock paragraphs={splitParagraphs(resume.summary.data.content)} />
            </View>
          </View>
        );
      }

      if (section.type === "experience") {
        if (!resume.experience.visible || resume.experience.data.items.length === 0) {
          return null;
        }

        return (
          <View key={section.id} style={styles.section}>
            <SectionHeading title={resume.experience.title} />
            <View style={styles.sectionBody}>
              {resume.experience.data.items.map((item) => (
                <ExperienceEntry key={item.id} item={item} />
              ))}
            </View>
          </View>
        );
      }

      if (section.type === "education") {
        if (!resume.education.visible || resume.education.data.items.length === 0) {
          return null;
        }

        return (
          <View key={section.id} style={styles.section}>
            <SectionHeading title={resume.education.title} />
            <View style={styles.sectionBody}>
              {resume.education.data.items.map((item) => (
                <EducationEntry key={item.id} item={item} />
              ))}
            </View>
          </View>
        );
      }

      if (section.type === "skills") {
        if (!resume.skills.visible || resume.skills.data.groups.length === 0) {
          return null;
        }

        return (
          <SkillsSection
            key={section.id}
            groups={resume.skills.data.groups}
            title={resume.skills.title}
          />
        );
      }

      if (section.type === "languages") {
        if (!resume.languages.visible || resume.languages.data.items.length === 0) {
          return null;
        }

        return (
          <LanguagesSection
            key={section.id}
            items={resume.languages.data.items}
            title={resume.languages.title}
          />
        );
      }

      if (section.type === "custom") {
        const customSection = resolveCustomSection(resume, section.id);

        if (!customSection || !customSection.visible || customSection.data.items.length === 0) {
          return null;
        }

        return (
          <View key={section.id} style={styles.section}>
            <SectionHeading title={customSection.title} />
            <View style={styles.sectionBody}>
              {customSection.data.items.map((item) => (
                <CustomSectionEntry key={item.id} item={item} />
              ))}
            </View>
          </View>
        );
      }

      return null;
    })
    .filter(Boolean) as ReactNode[];
}

export function ResumePdfDocument({
  resume,
}: {
  resume: ResumeDocument;
}) {
  const fileTitle = resume.header.data.fullName || "resume";

  return (
    <Document
      author="Resume Builder"
      subject="Resume export"
      title={fileTitle}
    >
      <Page size="A4" style={styles.page} wrap>
        {buildSectionBlocks(resume)}
      </Page>
    </Document>
  );
}
