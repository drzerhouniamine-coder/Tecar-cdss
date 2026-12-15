'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../engine/calcul');

test('priorité des opérateurs et parenthèses', () => {
  assert.equal(C.evaluer('1 + 2 * 3'), 7);
  assert.equal(C.evaluer('(1 + 2) * 3'), 9);
  assert.equal(C.evaluer('2 ^ 3 ^ 2'), 512);
  assert.equal(C.evaluer('-2 ^ 2'), 4);
  assert.equal(C.evaluer('10 / 4'), 2.5);
  assert.equal(C.evaluer('1.5e2'), 150);
});

test('variables et fonctions', () => {
  assert.equal(C.evaluer('max(a, b) - min(a, b)', { a: 3, b: 10 }), 7);
  assert.equal(C.evaluer('round(x, 1)', { x: 2.345 }), 2.3);
  assert.equal(C.evaluer('sqrt(x)', { x: 16 }), 4);
  assert.deepEqual(C.variables('a * b + ln(c)').sort(), ['a', 'b', 'c']);
});

test('refuse le code arbitraire et les formules invalides', () => {
  assert.throws(() => C.analyser('alert(1)'), /Fonction inconnue/);
  assert.throws(() => C.analyser('a; b'), /non autorisé/);
  assert.throws(() => C.analyser('1 +'), /inattendue/);
  assert.throws(() => C.analyser('(1 + 2'), /attendu/);
  assert.throws(() => C.analyser(''), /vide/);
  assert.throws(() => C.evaluer('a + 1', {}), /Valeur manquante/);
});

const calc = {
  formule: 'a / b',
  entrees: [{ id: 'a', unite: 'u', min: 0, max: 10 }, { id: 'b', unite: 'u', min: 0, max: 10 }],
  sortie: { unite: 'u', decimales: 1 },
  interpretation: [{ id: 'bas', min: null, max: 1 }, { id: 'haut', min: 1, max: null }]
};

test('plages de validité et interprétation (min inclus, max exclu)', () => {
  assert.deepEqual(C.calculer(calc, { a: 11, b: 1 }).erreurs[0].code, 'hors_plage');
  assert.deepEqual(C.calculer(calc, { a: 1 }).erreurs[0].code, 'manquante');
  assert.equal(C.calculer(calc, { a: 1, b: 1 }).plage.id, 'haut');
  assert.equal(C.calculer(calc, { a: 0.5, b: 1 }).plage.id, 'bas');
  assert.equal(C.calculer(calc, { a: 1, b: 3 }).valeur, 0.3);
  assert.equal(C.calculer(calc, { a: 1, b: 0 }).ok, false);
});

test('entrée déclarée « entier » : refuse une valeur décimale', () => {
  const c = { formule: 'a + b', entrees: [{ id: 'a', unite: 'pt', min: 0, max: 2, entier: true }, { id: 'b', unite: 'pt', min: 0, max: 2 }],
    sortie: { unite: 'pt', decimales: 0 }, interpretation: [] };
  assert.deepEqual(C.calculer(c, { a: 1.5, b: 1 }).erreurs, [{ id: 'a', code: 'non_entier' }]);
  assert.equal(C.calculer(c, { a: 1, b: 1.5 }).ok, true);
});
