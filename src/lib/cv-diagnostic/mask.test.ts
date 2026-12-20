import test from 'node:test';
import assert from 'node:assert/strict';
import { maskPersonalData } from './mask';

test('maskPersonalData masque e-mail, téléphone et adresse', () => {
  const input = [
    'Awa Diop',
    'E-mail : awa.diop@example.com',
    'Téléphone : +221 77 123 45 67',
    'Adresse : 12 rue des Écoles, Dakar',
    '12000 Dakar',
    'Compétences : React, gestion de projet',
  ].join('\n');

  const masked = maskPersonalData(input);

  assert.equal(masked.includes('awa.diop@example.com'), false);
  assert.equal(masked.includes('77 123 45 67'), false);
  assert.equal(masked.includes('12 rue des Écoles'), false);
  assert.equal(masked.includes('12000 Dakar'), false);
  assert.ok(masked.includes('[e-mail masqué]'));
  assert.ok(masked.includes('[téléphone masqué]'));
  assert.ok(masked.includes('[adresse masquée]'));
  assert.ok(masked.includes('React, gestion de projet'));
});

test('maskPersonalData conserve un contenu de CV sans coordonnées', () => {
  const text = "Développeuse web junior avec 3 ans d'expérience et des projets React.";
  assert.equal(maskPersonalData(text), text);
});
