import {
  PDFDocument,
  PageSizes,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { ResumeDocument } from "@/lib/resume-document-core";

const pageWidth = PageSizes.A4[0];
const pageHeight = PageSizes.A4[1];
const margin = 52;
const bodyColor = rgb(0.12, 0.16, 0.22);
const mutedColor = rgb(0.34, 0.39, 0.47);
const accentColor = rgb(0.08, 0.32, 0.62);
const ruleColor = rgb(0.82, 0.85, 0.89);

function pdfSafeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/×/g, "x")
    .replace(/•/g, "-")
    .replace(/[^\x20-\x7E]/g, "");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = pdfSafeText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderResumePdf(document: ResumeDocument): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${document.targetRole} Resume | ${document.identity}`);
  pdf.setAuthor(document.identity);
  pdf.setSubject(`Professional profile for the ${document.targetRole} opportunity`);
  pdf.setKeywords(["resume", "professional profile", document.targetRole]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pages: PDFPage[] = [];
  let page!: PDFPage;
  let y = pageHeight - margin;
  let pageNumber = 0;

  const addPage = () => {
    page = pdf.addPage(PageSizes.A4);
    pages.push(page);
    pageNumber += 1;
    y = pageHeight - margin;
    page.drawText(`${document.identity} | ${document.targetRole}`, {
      x: margin,
      y: pageHeight - 29,
      size: 8,
      font: regular,
      color: mutedColor,
    });
    page.drawLine({
      start: { x: margin, y: pageHeight - 36 },
      end: { x: pageWidth - margin, y: pageHeight - 36 },
      thickness: 0.5,
      color: ruleColor,
    });
    page.drawText(`Page ${pageNumber}`, {
      x: pageWidth - margin - 35,
      y: 25,
      size: 8,
      font: regular,
      color: mutedColor,
    });
  };

  const ensureSpace = (height: number) => {
    if (y - height < margin + 18) addPage();
  };

  const drawParagraph = (
    text: string,
    options: { size?: number; font?: PDFFont; color?: typeof bodyColor; indent?: number } = {},
  ) => {
    const size = options.size ?? 9.5;
    const font = options.font ?? regular;
    const indent = options.indent ?? 0;
    const lines = wrapText(text, font, size, pageWidth - margin * 2 - indent);
    const lineHeight = size * 1.45;

    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: margin + indent,
        y,
        size,
        font,
        color: options.color ?? bodyColor,
      });
      y -= lineHeight;
    }
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(34);
    y -= 8;
    page.drawText(pdfSafeText(title.toUpperCase()), {
      x: margin,
      y,
      size: 10,
      font: bold,
      color: accentColor,
    });
    y -= 7;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.6,
      color: ruleColor,
    });
    y -= 14;
  };

  const drawSubheading = (title: string, subtitle?: string) => {
    ensureSpace(30);
    drawParagraph(title, { size: 10, font: bold });
    if (subtitle) drawParagraph(subtitle, { size: 8.5, color: mutedColor });
  };

  addPage();
  page.drawText(pdfSafeText(document.identity), {
    x: margin,
    y,
    size: 22,
    font: bold,
    color: bodyColor,
  });
  y -= 28;
  drawParagraph(document.professionalTitle, { size: 11, font: bold, color: accentColor });
  drawParagraph(`Target opportunity profile: ${document.targetRole}`, { size: 9, color: mutedColor });
  drawParagraph(document.location, { size: 9, color: mutedColor });
  for (const contact of document.contact) {
    drawParagraph(`${contact.label}: ${contact.value}`, { size: 8.5, color: mutedColor });
  }

  drawSectionTitle("Professional summary");
  drawParagraph(document.professionalSummary);

  if (document.skillGroups.length) {
    drawSectionTitle("Capabilities");
    for (const group of document.skillGroups) {
      drawSubheading(group.title);
      drawParagraph(group.items.join(" · "), { size: 9, indent: 8 });
    }
  }

  if (document.employmentSections.length) {
    drawSectionTitle("Professional experience");
    for (const job of document.employmentSections) {
      drawSubheading(
        `${job.role} — ${job.organization}`,
        job.period,
      );
      if (job.summary) drawParagraph(job.summary);
      for (const responsibility of job.responsibilities) {
        drawParagraph(`- ${responsibility}`, { indent: 8 });
      }
      y -= 5;
    }
  }

  if (document.projectSections.length) {
    drawSectionTitle("Selected projects");
    for (const project of document.projectSections) {
      const descriptors = [
        project.category,
        project.projectType,
        project.lifecycleStatus,
      ].filter(Boolean);
      drawSubheading(project.title, descriptors.join(" | "));
      drawParagraph(project.summary);
      if (project.technologies.length) {
        drawParagraph(`Technologies: ${project.technologies.join(", ")}`, {
          size: 8.5,
          color: mutedColor,
        });
      }
      y -= 5;
    }
  }

  if (document.campaignSections.length) {
    drawSectionTitle("Selected campaign work");
    for (const campaign of document.campaignSections) {
      drawSubheading(campaign.title, campaign.category);
      drawParagraph(campaign.summary);
      for (const contribution of campaign.contributions) {
        drawParagraph(`- ${contribution}`, { indent: 8 });
      }
      if (campaign.campaignOutcome) {
        drawParagraph(campaign.campaignOutcome, { size: 8.5, color: mutedColor });
      }
      y -= 5;
    }
  }

  if (document.education.length) {
    drawSectionTitle("Education");
    for (const item of document.education) {
      drawSubheading(item.qualification, item.institution);
      if (item.field) drawParagraph(item.field, { size: 8.5, color: mutedColor });
    }
  }

  if (document.recognition.length) {
    drawSectionTitle("Recognition");
    for (const item of document.recognition) {
      drawSubheading(item.title, item.awardingBody);
      if (item.description) drawParagraph(item.description);
    }
  }

  if (document.certifications.length) {
    drawSectionTitle("Certification");
    for (const item of document.certifications) {
      drawParagraph(`${item.name} — ${item.status} (${item.issuer})`);
    }
  }

  return pdf.save();
}
