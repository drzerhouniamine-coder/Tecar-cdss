#!/usr/bin/env node
/*
 * TECAR — scripts/verifier.js
 * Garde-fou de contenu. Échoue (code de sortie 1) si :
 *  - un fichier ne respecte pas son schéma ;
 *  - un élément n'a pas de source (seule exception : calculateur « arithmetique », sans
 *    plage d'interprétation), ou cite une référence inexistante ;
 *  - un élément n'est pas VALIDÉ (hors démonstration explicitement marquée) ;
 *  - un élément VALIDÉ n'indique pas son validateur et sa date de validation ;
 *  - l'arbre est incohérent (cible absente, cycle) ;
 *  - un calculateur a une formule invalide, une variable non déclarée, une plage incohérente ;
 *  - un fichier de contenu n'est pas mis en cache hors ligne par sw.js.
 * Option --production : refuse en plus tout module ou élément de démonstration.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chargeur, valider } = require('./lib/schema');
const arbre = require('../engine/arbre');
const calcul = require('../engine/calcul');

function verifier(racine, opts) {
  opts = opts || {};
  const E = [], A = [];
  const lire = rel => JSON.parse(fs.readFileSync(path.join(racine, rel), 'utf8'));
  const existe = rel => fs.existsSync(path.join(racine, rel));
  const schemas = chargeur(path.join(racine, 'content/schemas'));
  const fichiersContenu = ['content/index.json', 'content/references.json'];
  const schema = (nom, val, ou) => valider(schemas, nom, val).forEach(m => E.push(`${ou} ${m}`));

  const index = lire('content/index.json');
  const refsFichier = lire('content/references.json');
  schema('references-fichier.schema.json', refsFichier, '[references.json]');
  const refs = new Map();
  refsFichier.references.forEach(r => {
    if (refs.has(r.ref_id)) E.push(`[references.json] ref_id dupliqué : ${r.ref_id}`);
    refs.set(r.ref_id, { ...r, _demo: false });
  });

  let nbElements = 0, nbValides = 0, nbDemo = 0;

  function controlerElement(el, mod, ou) {
    nbElements++;
    (el.sources || []).forEach(s => {
      const r = refs.get(s.ref_id);
      if (!r) E.push(`${ou} source « ${s.ref_id} » absente des références`);
      else if (r._demo && !mod.demo) E.push(`${ou} référence fictive « ${s.ref_id} » utilisée hors module de démonstration`);
    });
    if ((!el.sources || !el.sources.length) && !el.arithmetique) E.push(`${ou} aucune source`);
    if (el.desaccord) el.desaccord.positions.forEach(p => {
      if (!refs.has(p.ref_id)) E.push(`${ou} désaccord : référence « ${p.ref_id} » absente`);
    });
    if (el.statut === 'VALIDÉ') {
      nbValides++;
      if (!el.valide_par) E.push(`${ou} VALIDÉ sans « valide_par »`);
      else if (el.valide_par !== index.validateur) E.push(`${ou} valide_par « ${el.valide_par} » ≠ validateur déclaré « ${index.validateur} »`);
      if (!el.date_validation) E.push(`${ou} VALIDÉ sans « date_validation »`);
      if (el.demo) E.push(`${ou} un élément de démonstration ne peut pas être VALIDÉ`);
    } else if (el.statut === 'DÉMO') {
      nbDemo++;
      if (!mod.demo || !el.demo) E.push(`${ou} statut DÉMO hors module de démonstration`);
      if (opts.production) E.push(`${ou} contenu de démonstration interdit en production`);
    } else {
      E.push(`${ou} non validé (statut « ${el.statut} ») : bloque la publication`);
    }
  }

  const ids = new Set();
  index.modules.forEach(m => {
    if (ids.has(m.id)) E.push(`[index.json] module dupliqué : ${m.id}`);
    ids.add(m.id);
    if (m.statut === 'en_preparation') return;
    if (m.demo && opts.production) E.push(`[index.json] module de démonstration « ${m.id} » interdit en production`);
    const dos = 'content/' + m.dossier + '/';
    const mod = { id: m.id, demo: !!m.demo };

    if (m.demo && existe(dos + 'references.demo.json')) {
      const rd = lire(dos + 'references.demo.json');
      fichiersContenu.push(dos + 'references.demo.json');
      schema('references-fichier.schema.json', rd, `[${m.id}/references.demo.json]`);
      rd.references.forEach(r => {
        if (refs.has(r.ref_id)) E.push(`[${m.id}] ref_id dupliqué : ${r.ref_id}`);
        refs.set(r.ref_id, { ...r, _demo: true });
      });
    }

    let trouve = false;
    if (existe(dos + 'noeuds.json')) {
      trouve = true;
      fichiersContenu.push(dos + 'noeuds.json');
      const n = lire(dos + 'noeuds.json');
      schema('module.schema.json', n, `[${m.id}/noeuds.json]`);
      if (n.module !== m.id) E.push(`[${m.id}/noeuds.json] champ module « ${n.module} » ≠ « ${m.id} »`);
      if (!!n.demo !== !!m.demo) E.push(`[${m.id}/noeuds.json] indicateur demo incohérent avec index.json`);
      const g = arbre.verifierGraphe(n);
      g.erreurs.forEach(x => E.push(`[${m.id}/noeuds.json] ${x}`));
      g.avertissements.forEach(x => A.push(`[${m.id}/noeuds.json] ${x}`));
      const vus = new Set();
      n.elements.forEach(el => {
        if (vus.has(el.id)) E.push(`[${m.id}] élément dupliqué : ${el.id}`);
        vus.add(el.id);
        schema('element.schema.json', el, `[${m.id}/${el.id}]`);
        controlerElement(el, mod, `[${m.id}/${el.id}]`);
      });
      const utilises = new Set(n.noeuds.filter(x => x.type === 'resultat').map(x => x.element_id));
      n.elements.forEach(el => { if (!utilises.has(el.id)) A.push(`[${m.id}/${el.id}] élément jamais affiché par l'arbre`); });
    }
    if (existe(dos + 'calculateurs.json')) {
      trouve = true;
      fichiersContenu.push(dos + 'calculateurs.json');
      const c = lire(dos + 'calculateurs.json');
      schema('calculateurs-fichier.schema.json', c, `[${m.id}/calculateurs.json]`);
      c.calculateurs.forEach(calc => {
        const ou = `[${m.id}/calc:${calc.id}]`;
        controlerElement(calc, mod, ou);
        if (calc.arithmetique && calc.interpretation.length) E.push(`${ou} calculateur arithmétique : aucune plage d'interprétation autorisée`);
        if (calc.arithmetique && calc.sources.length) E.push(`${ou} calculateur arithmétique : ne doit citer aucune source clinique`);
        let vars = [];
        try { vars = calcul.variables(calc.formule); } catch (e) { E.push(`${ou} formule invalide : ${e.message}`); }
        const decl = calc.entrees.map(e => e.id);
        vars.forEach(v => { if (!decl.includes(v)) E.push(`${ou} variable « ${v} » non déclarée dans entrees`); });
        decl.forEach(d => { if (!vars.includes(d)) A.push(`${ou} entrée « ${d} » non utilisée par la formule`); });
        calc.entrees.forEach(e => { if (!(e.min < e.max)) E.push(`${ou} entrée « ${e.id} » : min doit être < max`); });
        const plages = calc.interpretation.slice().sort((a, b) => (a.min ?? -Infinity) - (b.min ?? -Infinity));
        plages.forEach((p, i) => {
          controlerElement(p, mod, `${ou}/plage:${p.id}`);
          const lo = p.min ?? -Infinity, hi = p.max ?? Infinity;
          if (!(lo < hi)) E.push(`${ou}/plage:${p.id} borne basse ≥ borne haute`);
          const suiv = plages[i + 1];
          if (suiv) {
            const slo = suiv.min ?? -Infinity;
            if (slo < hi) E.push(`${ou} plages « ${p.id} » et « ${suiv.id} » se chevauchent`);
            if (slo > hi) A.push(`${ou} trou entre « ${p.id} » et « ${suiv.id} » (${hi} – ${slo})`);
          }
        });
      });
    }
    if (!trouve) E.push(`[${m.id}] module actif sans noeuds.json ni calculateurs.json`);
  });

  // Hors ligne : chaque fichier de contenu doit être pré-mis en cache.
  if (existe('sw.js')) {
    const sw = fs.readFileSync(path.join(racine, 'sw.js'), 'utf8');
    fichiersContenu.forEach(f => { if (!sw.includes(`'./${f}'`)) E.push(`[sw.js] « ${f} » absent du cache hors ligne`); });
  } else E.push('[sw.js] fichier absent');

  return { erreurs: E, avertissements: A, stats: { elements: nbElements, valides: nbValides, demo: nbDemo, references: refs.size } };
}

if (require.main === module) {
  const production = process.argv.includes('--production');
  const r = verifier(path.join(__dirname, '..'), { production });
  console.log(`TECAR — vérification du contenu${production ? ' (mode production)' : ''}`);
  console.log(`Éléments : ${r.stats.elements} · VALIDÉS : ${r.stats.valides} · démonstration : ${r.stats.demo} · références : ${r.stats.references}`);
  r.avertissements.forEach(a => console.log('  ⚠ ' + a));
  r.erreurs.forEach(e => console.log('  ✗ ' + e));
  if (r.erreurs.length) { console.log(`ÉCHEC : ${r.erreurs.length} erreur(s).`); process.exit(1); }
  console.log('OK : aucune erreur bloquante.');
}

module.exports = { verifier };
