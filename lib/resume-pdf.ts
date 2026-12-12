import {
  PDFArray,
  PDFDocument,
  PDFName,
  PDFString,
  PageSizes,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { ResumeDocument } from "@/lib/resume-document-core";

export type ResumePageFormat = "letter" | "a4";

const margin = 52;
const bodyColor = rgb(0.12, 0.16, 0.22);
const mutedColor = rgb(0.34, 0.39, 0.47);
const accentColor = rgb(0.08, 0.32, 0.62);
const ruleColor = rgb(0.82, 0.85, 0.89);

function pdfSafeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/\u00a0/g, " ")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/×/g, "x")
    .replace(/·/g, " | ")
    .replace(/•/g, "-")
    .replace(/[^\x20-\x7E]/g, "?");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of pdfSafeText(text).split(/\s+/).filter(Boolean)) {
    let remaining = word;
    const candidate = line ? `${line} ${remaining}` : remaining;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line) {
      lines.push(line);
      line = "";
    }

    while (remaining && font.widthOfTextAtSize(remaining, size) > maxWidth) {
      let splitAt = 1;
      while (
        splitAt < remaining.length &&
        font.widthOfTextAtSize(remaining.slice(0, splitAt + 1), size) <= maxWidth
      ) {
        splitAt += 1;
      }
      lines.push(remaining.slice(0, splitAt));
      remaining = remaining.slice(splitAt);
    }
    line = remaining;
  }
  if (line) lines.push(line);
  return lines;
}

function contactUri(label: string, value: string): string | null {
  if (label === "Email" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
    return `mailto:${value}`;
  }
  return /^https?:\/\/\S+$/i.test(value) ? value : null;
}

function addLinkAnnotation(
  pdf: PDFDocument,
  page: PDFPage,
  rect: readonly [number, number, number, number],
  uri: string,
) {
  const rectangle = PDFArray.withContext(pdf.context);
  for (const value of rect) rectangle.push(pdf.context.obj(value));
  const action = pdf.context.obj({
    Type: PDFName.of("Action"),
    S: PDFName.of("URI"),
    URI: PDFString.of(uri),
  });
  const annotation = pdf.context.obj({
    Type: PDFName.of("Annot"),
    Subtype: PDFName.of("Link"),
    Rect: rectangle,
    Border: [0, 0, 0],
    A: action,
  });
  page.node.addAnnot(pdf.context.register(annotation));
}

export async function renderResumePdf(
  document: ResumeDocument,
  format: ResumePageFormat = "letter",
): Promise<Uint8Array> {
  const pageSize = format === "a4" ? PageSizes.A4 : PageSizes.Letter;
  const [pageWidth, pageHeight] = pageSize;
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${document.targetRole} Resume | ${document.identity}`);
  pdf.setAuthor(document.identity);
  pdf.setSubject(`Professional profile for the ${document.targetRole} opportunity`);
  pdf.setKeywords(["resume", "professional profile", document.targetRole]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page!: PDFPage;
  let y = pageHeight - margin;
  let pageNumber = 0;

  const addPage = () => {
    page = pdf.addPage(pageSize);
    pageNumber += 1;
    y = pageHeight - margin;
    page.drawText(`${pdfSafeText(document.identity)} | ${pdfSafeText(document.targetRole)}`, {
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

  const drawLines = (
    lines: readonly string[],
    options: { size: number; font: PDFFont; color: typeof bodyColor; indent?: number },
  ) => {
    const lineHeight = options.size * 1.45;
    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: margin + (options.indent ?? 0),
        y,
        size: options.size,
        font: options.font,
        color: options.color,
      });
      y -= lineHeight;
    }
  };

  const drawParagraph = (
    text: string,
    options: { size?: number; font?: PDFFont; color?: typeof bodyColor; indent?: number } = {},
  ) => {
    const size = options.size ?? 9.5;
    const lines = wrapText(text, options.font ?? regular, size, pageWidth - margin * 2 - (options.indent ?? 0));
    drawLines(lines, {
      size,
      font: options.font ?? regular,
      color: options.color ?? bodyColor,
      indent: options.indent,
    });
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(54);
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
    const titleLines = wrapText(title, bold, 10, pageWidth - margin * 2);
    const subtitleLines = subtitle ? wrapText(subtitle, regular, 8.5, pageWidth - margin * 2) : [];
    const titleHeight = titleLines.length * 10 * 1.45;
    const subtitleHeight = subtitleLines.length * 8.5 * 1.45;
    ensureSpace(titleHeight + subtitleHeight);
    drawLines(titleLines, { size: 10, font: bold, color: bodyColor });
    if (subtitleLines.length) {
      drawLines(subtitleLines, { size: 8.5, font: regular, color: mutedColor });
    }
  };

  const drawContact = (label: string, value: string) => {
    const fontSize = 8.5;
    const prefix = pdfSafeText(`${label}: `);
    const cleanValue = pdfSafeText(value);
    const prefixWidth = regular.widthOfTextAtSize(prefix, fontSize);
    const valueWidth = regular.widthOfTextAtSize(cleanValue, fontSize);
    const uri = contactUri(label, value);
    if (!uri || prefixWidth + valueWidth > pageWidth - margin * 2) {
      drawParagraph(`${label}: ${value}`, { size: fontSize, color: mutedColor });
      return;
    }

    ensureSpace(fontSize * 1.45);
    page.drawText(prefix, { x: margin, y, size: fontSize, font: regular, color: mutedColor });
    page.drawText(cleanValue, {
      x: margin + prefixWidth,
      y,
      size: fontSize,
      font: regular,
      color: accentColor,
    });
    addLinkAnnotation(
      pdf,
      page,
      [margin + prefixWidth, y - 2, margin + prefixWidth + valueWidth, y + fontSize + 2],
      uri,
    );
    y -= fontSize * 1.45;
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
  for (const contact of document.contact) drawContact(contact.label, contact.value);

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
      drawSubheading(`${job.role} — ${job.organization}`, job.period);
      if (job.summary) drawParagraph(job.summary);
      for (const responsibility of job.responsibilities) drawParagraph(`- ${responsibility}`, { indent: 8 });
      y -= 5;
    }
  }

  if (document.projectSections.length) {
    drawSectionTitle("Selected projects");
    for (const project of document.projectSections) {
      const descriptors = [project.category, project.projectType, project.lifecycleStatus].filter(Boolean);
      drawSubheading(project.title, descriptors.join(" | "));
      drawParagraph(project.summary);
      if (project.technologies.length) {
        drawParagraph(`Technologies: ${project.technologies.join(", ")}`, { size: 8.5, color: mutedColor });
      }
      y -= 5;
    }
  }

  if (document.campaignSections.length) {
    drawSectionTitle("Selected campaign work");
    for (const campaign of document.campaignSections) {
      drawSubheading(campaign.title, campaign.category);
      drawParagraph(campaign.summary);
      for (const contribution of campaign.contributions) drawParagraph(`- ${contribution}`, { indent: 8 });
      if (campaign.campaignOutcome) drawParagraph(campaign.campaignOutcome, { size: 8.5, color: mutedColor });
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
