'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../../engine/arbre');

const el = (id, statut, demo) => ({ id, statut, demo, sources: [{ ref_id: 'X', section: 's', niveau_natif: 'n' }] });
const mod = {
  racine: 'q1',
  noeuds: [
    { id: 'q1', type: 'question', options: [{ id: 'oui', suivant: 'r1' }, { id: 'non', suivant: 'r2' }] },
    { id: 'r1', type: 'resultat', element_id: 'e1' },
    { id: 'r2', type: 'resultat', element_id: 'e2' }
  ],
  elements: [el('e1', 'VALIDÉ'), el('e2', 'brouillon')]
};

test('parcours et blocage des éléments non validés', () => {
  const idx = A.indexer(mod);
  const r1 = A.parcourir(idx, ['oui']);
  assert.equal(r1.noeud.id, 'r1'); assert.equal(r1.affichable, true);
  const r2 = A.parcourir(idx, ['non']);
  assert.equal(r2.affichable, false, 'un brouillon ne doit jamais être affiché');
  assert.equal(A.parcourir(idx, ['peut-etre']).erreur, 'option_invalide');
});

test('la démonstration n\'est affichable que dans un module de démonstration', () => {
  assert.equal(A.estAffichable(el('d', 'DÉMO', true), { demo: true }), true);
  assert.equal(A.estAffichable(el('d', 'DÉMO', true), { demo: false }), false);
  assert.equal(A.estAffichable(el('d', 'DÉMO', false), { demo: true }), false);
});

test('détection des cycles, cibles absentes et nœuds orphelins', () => {
  const g = A.verifierGraphe({
    racine: 'a',
    noeuds: [
      { id: 'a', type: 'question', options: [{ id: 'x', suivant: 'b' }, { id: 'y', suivant: 'zz' }] },
      { id: 'b', type: 'question', options: [{ id: 'x', suivant: 'a' }, { id: 'y', suivant: 'a' }] },
      { id: 'o', type: 'resultat', element_id: 'absent' }
    ],
    elements: []
  });
  assert.ok(g.erreurs.some(e => /Cycle/.test(e)));
  assert.ok(g.erreurs.some(e => /zz/.test(e)));
  assert.ok(g.erreurs.some(e => /absent/.test(e)));
  assert.ok(g.avertissements.some(e => /« o »/.test(e)));
});
