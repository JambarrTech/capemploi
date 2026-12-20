const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

const PHONE_PATTERNS = [
  /(?:\+|00)\d{1,3}(?:[\s.-]?\d){7,12}/g,
  /(?:\+\d{1,3}[\s.-]?)?\(\d{1,4}\)[\s.-]?\d(?:[\s.-]?\d){5,12}/g,
  /\b0[1-9](?:[\s.-]?\d{2}){4}\b/g,
  /\b(?:7[05678]|3[03])(?:[\s.-]?\d){7}\b/g,
  /\b\d{2}(?:[\s.-]\d{2}){4}\b/g,
  /\b\d{9,15}\b/g,
];

const ADDRESS_LINE_PATTERN =
  /\b(?:adresse|adress|habite|habitation|domicile|r[ée]sidence|quartier|localit[ée]|localisation)\b/i;

const STREET_PATTERN =
  /\b\d{1,4}\s*(?:rue|avenue|av\.?|boulevard|bd|route|chemin|cit[ée]|villa|lot|r[ée]sidence|quartier)\b/i;

const POSTAL_CITY_PATTERN = /\b\d{5}\s+[A-ZÀ-Ÿ][\wÀ-ÿ'’-]*(?:\s+[A-ZÀ-Ÿ][\wÀ-ÿ'’-]*)*/g;

export function maskPersonalData(input: string): string {
  return input
    .split(/\r?\n/)
    .map((line) => {
      if (ADDRESS_LINE_PATTERN.test(line) || STREET_PATTERN.test(line)) {
        return '[adresse masquée]';
      }

      let masked = line.replace(EMAIL_PATTERN, '[e-mail masqué]');
      for (const pattern of PHONE_PATTERNS) {
        masked = masked.replace(pattern, '[téléphone masqué]');
      }
      return masked.replace(POSTAL_CITY_PATTERN, '[adresse masquée]');
    })
    .join('\n');
}
