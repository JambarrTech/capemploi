import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { formatDateLong } from '../format';

export type CertificatePdfData = {
  code: string;
  holderName: string;
  pathwayTitle: string;
  skills: readonly string[];
  score: number;
  issuedAt: Date | string;
  companyName: string | null;
  verificationUrl: string;
};

const PAGE_WIDTH = 841.89;
const PAGE_HEIGHT = 595.28;
const BLACK = rgb(0, 0, 0);
const WHITE = rgb(1, 1, 1);

/** Remplace les caractères hors WinAnsi (polices standard PDF) et normalise les apostrophes. */
export function toPdfText(value: string): string {
  const replaced = value
    .normalize('NFC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/\u20AC/g, 'EUR');

  return replaced.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const cleaned = toPdfText(text).trim();
  if (!cleaned) return [''];

  const words = cleaned.split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line) lines.push(line);
    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      line = word;
      continue;
    }

    let chunk = '';
    for (const char of word) {
      const next = chunk + char;
      if (chunk && font.widthOfTextAtSize(next, size) > maxWidth) {
        lines.push(chunk);
        chunk = char;
      } else {
        chunk = next;
      }
    }
    line = chunk;
  }

  if (line) lines.push(line);
  return lines;
}

function fitLines(
  text: string,
  font: PDFFont,
  maxWidth: number,
  maxLines: number,
  startSize: number,
  minSize: number,
): { size: number; lines: string[] } {
  let size = startSize;
  let lines = wrapText(text, font, size, maxWidth);
  while (lines.length > maxLines && size > minSize) {
    size -= 1;
    lines = wrapText(text, font, size, maxWidth);
  }
  return { size, lines };
}

function drawCentered(
  page: ReturnType<PDFDocument['addPage']>,
  text: string,
  y: number,
  font: PDFFont,
  size: number,
  color = BLACK,
): void {
  const width = font.widthOfTextAtSize(text, size);
  page.drawText(text, {
    x: (PAGE_WIDTH - width) / 2,
    y,
    size,
    font,
    color,
  });
}

export async function buildCertificatePdf(data: CertificatePdfData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Certificat ${toPdfText(data.code)} - ${toPdfText(data.pathwayTitle)}`);
  pdf.setAuthor('CAP EMPLOI');
  pdf.setSubject('Certificat de réussite à un parcours de formation pré-emploi');

  const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const italic = await pdf.embedFont(StandardFonts.TimesRomanItalic);

  page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, color: WHITE });
  page.drawRectangle({
    x: 26,
    y: 26,
    width: PAGE_WIDTH - 52,
    height: PAGE_HEIGHT - 52,
    borderColor: BLACK,
    borderWidth: 2.5,
  });
  page.drawRectangle({
    x: 35,
    y: 35,
    width: PAGE_WIDTH - 70,
    height: PAGE_HEIGHT - 70,
    borderColor: BLACK,
    borderWidth: 0.75,
  });

  const maxTextWidth = PAGE_WIDTH - 170;

  drawCentered(page, 'CAP EMPLOI', 536, bold, 15);
  page.drawLine({
    start: { x: PAGE_WIDTH / 2 - 70, y: 526 },
    end: { x: PAGE_WIDTH / 2 + 70, y: 526 },
    thickness: 0.9,
    color: BLACK,
  });

  drawCentered(page, 'CERTIFICAT DE RÉUSSITE', 486, serifBold, 34);
  drawCentered(page, 'Ce certificat est décerné à', 462, regular, 13);

  const holder = fitLines(data.holderName, serifBold, maxTextWidth, 2, 31, 20);
  let y = 430;
  for (const line of holder.lines) {
    drawCentered(page, line, y, serifBold, holder.size);
    y -= holder.size + 6;
  }

  const rulerY = y + 8;
  page.drawLine({
    start: { x: PAGE_WIDTH / 2 - 210, y: rulerY },
    end: { x: PAGE_WIDTH / 2 + 210, y: rulerY },
    thickness: 1,
    color: BLACK,
  });

  y = rulerY - 24;
  drawCentered(page, 'pour avoir complété avec succès le parcours', y, italic, 13);

  const pathway = fitLines(data.pathwayTitle, serifBold, maxTextWidth, 3, 22, 15);
  y -= 32;
  for (const line of pathway.lines) {
    drawCentered(page, line, y, serifBold, pathway.size);
    y -= pathway.size + 6;
  }

  y -= 20;
  drawCentered(page, 'COMPÉTENCES VALIDÉES', y, bold, 10);
  y -= 18;

  const skillsText =
    data.skills.length > 0 ? data.skills.join(' · ') : 'Parcours validé dans son intégralité';
  const skills = fitLines(skillsText, regular, maxTextWidth, 4, 12, 9);
  for (const line of skills.lines) {
    drawCentered(page, line, y, regular, skills.size);
    y -= skills.size + 4;
  }

  if (y > 195) {
    drawCentered(page, `Score obtenu : ${data.score} %`, Math.max(195, y - 8), bold, 10);
  }

  page.drawLine({
    start: { x: 80, y: 166 },
    end: { x: PAGE_WIDTH - 80, y: 166 },
    thickness: 0.75,
    color: BLACK,
  });

  const companyName = data.companyName?.trim() || 'CAP EMPLOI';
  const company = fitLines(companyName, bold, 275, 2, 12, 9);
  page.drawText('ENTREPRISE FORMATRICE', {
    x: 80,
    y: 148,
    size: 8.5,
    font: bold,
    color: BLACK,
  });
  let companyY = 131;
  for (const line of company.lines) {
    page.drawText(line, { x: 80, y: companyY, size: company.size, font: bold, color: BLACK });
    companyY -= company.size + 3;
  }

  page.drawText('DATE DE DÉLIVRANCE', {
    x: PAGE_WIDTH - 280,
    y: 148,
    size: 8.5,
    font: bold,
    color: BLACK,
  });
  page.drawText(toPdfText(formatDateLong(data.issuedAt)), {
    x: PAGE_WIDTH - 280,
    y: 131,
    size: 12,
    font: bold,
    color: BLACK,
  });

  drawCentered(page, `Code de vérification : ${toPdfText(data.code)}`, 104, bold, 11);

  const url = fitLines(data.verificationUrl, regular, maxTextWidth, 2, 9.5, 8);
  let urlY = 86;
  for (const line of url.lines) {
    drawCentered(page, line, urlY, regular, url.size);
    urlY -= url.size + 2;
  }

  return pdf.save();
}
