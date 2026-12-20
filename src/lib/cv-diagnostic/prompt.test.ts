import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCvDiagnosticPrompt } from './prompt';

test('buildCvDiagnosticPrompt inclut le métier, le CV et les parcours', () => {
  const { system, user } = buildCvDiagnosticPrompt({
    cvText: 'Texte du CV',
    targetJob: 'Développeuse web',
    pathways: [{ id: 'p1', title: 'Parcours web', level: 'BEGINNER', description: 'Description' }],
  });

  assert.match(system, /JSON valide/);
  assert.ok(user.includes('Développeuse web'));
  assert.ok(user.includes('Texte du CV'));
  assert.ok(user.includes('id="p1"'));
});
