import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { buildCertificatePdf, toPdfText } from './pdf';

test('toPdfText normalise les caractères pour les polices PDF standard', () => {
  const cleaned = toPdfText('L’été — “test” 😀 €');
  assert.equal(cleaned.replace(/\s+/g, ' '), "L'été - \"test\" EUR");
  assert.doesNotMatch(cleaned, /[\u2019\u2014\u{1F600}\u20AC]/u);
});

test('buildCertificatePdf génère un PDF d’une page avec ses métadonnées', async () => {
  const bytes = await buildCertificatePdf({
    code: 'ABCDEFGH2345',
    holderName: 'Awa Diop',
    pathwayTitle: 'Découvrir le monde professionnel',
    skills: ['Communication professionnelle', 'Travail en équipe'],
    score: 80,
    issuedAt: new Date('2026-12-20T12:00:00Z'),
    companyName: 'Jambarr Tech',
    verificationUrl: 'https://capemploi.sn/verification/ABCDEFGH2345',
  });

  assert.ok(bytes.length > 1000);
  assert.equal(Buffer.from(bytes).subarray(0, 5).toString('ascii'), '%PDF-');

  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(pdf.getAuthor(), 'CAP EMPLOI');
  assert.equal(pdf.getTitle(), 'Certificat ABCDEFGH2345 - Découvrir le monde professionnel');
});

test('buildCertificatePdf supporte les textes longs et les caractères spéciaux', async () => {
  const bytes = await buildCertificatePdf({
    code: 'XYZ2345678AB',
    holderName: 'Awa 😀’Diop—Ndiaye',
    pathwayTitle: 'Un parcours très complet pour découvrir les métiers du numérique et préparer son insertion professionnelle '.repeat(2),
    skills: Array.from({ length: 20 }, (_, index) => `Compétence professionnelle numéro ${index + 1}`),
    score: 100,
    issuedAt: new Date('2026-12-20T12:00:00Z'),
    companyName: 'Entreprise partenaire au nom particulièrement long pour tester la mise en page',
    verificationUrl: 'https://capemploi.sn/verification/XYZ2345678AB',
  });

  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 1);
});
