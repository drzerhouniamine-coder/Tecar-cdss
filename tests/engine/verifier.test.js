'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { verifier } = require('../../scripts/verifier');
const RACINE = path.join(__dirname, '..', '..');

/* Copie du dépôt dans un dossier temporaire, puis altération ciblée. */
function copie(alterer) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tecar-'));
  for (const f of ['content', 'engine', 'sw.js']) fs.cpSync(path.join(RACINE, f), path.join(dir, f), { recursive: true });
  const lire = rel => JSON.parse(fs.readFileSync(path.join(dir, rel), 'utf8'));
  const ecrire = (rel, o) => fs.writeFileSync(path.join(dir, rel), JSON.stringify(o));
  alterer({ dir, lire, ecrire });
  return dir;
}
const N = 'content/demo/noeuds.json';

test('le contenu actuel passe (mode développement)', () => {
  const r = verifier(RACINE);
  assert.deepEqual(r.erreurs, []);
});

test('le mode production refuse la démonstration', () => {
  const r = verifier(RACINE, { production: true });
  assert.ok(r.erreurs.some(e => /production/.test(e)));
});

test('échec si un élément n\'a pas de source', () => {
  const d = copie(({ lire, ecrire }) => { const m = lire(N); m.elements[0].sources = []; ecrire(N, m); });
  assert.ok(verifier(d).erreurs.some(e => /au moins 1|aucune source/.test(e)));
});

test('échec si une référence citée n\'existe pas', () => {
  const d = copie(({ lire, ecrire }) => { const m = lire(N); m.elements[0].sources[0].ref_id = 'INEXISTANTE'; ecrire(N, m); });
  assert.ok(verifier(d).erreurs.some(e => /INEXISTANTE/.test(e)));
});

test('échec si un élément est en brouillon', () => {
  const d = copie(({ lire, ecrire }) => { const m = lire(N); m.elements[0].statut = 'brouillon'; ecrire(N, m); });
  assert.ok(verifier(d).erreurs.some(e => /non validé/.test(e)));
});

test('échec si VALIDÉ sans validateur ni date', () => {
  const d = copie(({ lire, ecrire }) => {
    const m = lire(N); m.elements[0].statut = 'VALIDÉ'; delete m.elements[0].demo; ecrire(N, m);
  });
  const e = verifier(d).erreurs;
  assert.ok(e.some(x => /valide_par/.test(x)));
  assert.ok(e.some(x => /date_validation/.test(x)));
});

test('échec si une référence fictive est utilisée dans un module réel', () => {
  const d = copie(({ lire, ecrire }) => {
    const i = lire('content/index.json'); i.modules[0].demo = false; ecrire('content/index.json', i);
  });
  assert.ok(verifier(d).erreurs.some(e => /fictive|DÉMO/.test(e)));
});

test('échec si un fichier de contenu n\'est pas en cache hors ligne', () => {
  const d = copie(({ dir }) => {
    const p = path.join(dir, 'sw.js');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace("'./content/demo/noeuds.json',", ''));
  });
  assert.ok(verifier(d).erreurs.some(e => /cache hors ligne/.test(e)));
});

test('échec si une formule utilise une variable non déclarée', () => {
  const C = 'content/demo/calculateurs.json';
  const d = copie(({ lire, ecrire }) => { const c = lire(C); c.calculateurs[0].formule = 'alpha + gamma'; ecrire(C, c); });
  assert.ok(verifier(d).erreurs.some(e => /gamma/.test(e)));
});

test('échec si des plages d\'interprétation se chevauchent', () => {
  const C = 'content/demo/calculateurs.json';
  const d = copie(({ lire, ecrire }) => { const c = lire(C); c.calculateurs[0].interpretation[1].min = 40; ecrire(C, c); });
  assert.ok(verifier(d).erreurs.some(e => /chevauchent/.test(e)));
});

test('échec sur champ inconnu (faute de frappe)', () => {
  const d = copie(({ lire, ecrire }) => { const m = lire(N); m.elements[0].texte_Fr = 'x'; ecrire(N, m); });
  assert.ok(verifier(d).erreurs.some(e => /texte_Fr/.test(e)));
});

test('échec si valide_par diffère du validateur déclaré', () => {
  const d = copie(({ lire, ecrire }) => {
    const m = lire(N); Object.assign(m.elements[0], { statut: 'VALIDÉ', valide_par: 'A. Zerhouni', date_validation: '2026-12-14' });
    delete m.elements[0].demo; ecrire(N, m);
  });
  assert.ok(verifier(d).erreurs.some(e => /validateur déclaré/.test(e)));
});

const CS = 'content/socle/calculateurs.json';
test('calculateur arithmétique : sans source admis, mais aucune plage d\'interprétation', () => {
  const d = copie(({ lire, ecrire }) => {
    const c = lire(CS); const a = c.calculateurs.find(x => x.arithmetique);
    a.interpretation = [JSON.parse(JSON.stringify(c.calculateurs[0].interpretation[0]))]; ecrire(CS, c);
  });
  assert.ok(verifier(d).erreurs.some(e => /arithmétique : aucune plage/.test(e)));
});

test('un calculateur non arithmétique sans source échoue', () => {
  const d = copie(({ lire, ecrire }) => { const c = lire(CS); c.calculateurs[0].sources = []; ecrire(CS, c); });
  assert.ok(verifier(d).erreurs.some(e => /score-4t\] aucune source/.test(e)));
});
