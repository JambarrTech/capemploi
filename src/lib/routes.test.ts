import test from 'node:test';
import assert from 'node:assert/strict';
import { routes } from './routes';

test('routes expose les chemins publics principaux', () => {
  assert.equal(routes.home, '/');
  assert.equal(routes.offers, '/offres');
  assert.equal(routes.login, '/connexion');
  assert.equal(routes.candidate.cvDiagnostic, '/candidat/diagnostic-cv');
  assert.equal(routes.admin.login, '/admin/connexion');
});

test('routes dynamiques construisent un chemin stable', () => {
  assert.equal(routes.offerDetail('abc123'), '/offres/abc123');
});

test('routes du module certification et évaluation', () => {
  assert.equal(routes.candidate.certificates, '/candidat/certificats');
  assert.equal(routes.candidate.pathwayEvaluation('p1'), '/candidat/parcours/p1/evaluation');
  assert.equal(routes.company.pathwayQuestions('p1'), '/entreprise/formations/p1/questions');
  assert.equal(routes.admin.certifications, '/admin/certifications');
  assert.equal(routes.verification('ABCD2345EFGH'), '/verification/ABCD2345EFGH');
});
