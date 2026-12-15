#!/usr/bin/env node
/*
 * TECAR — scripts/cas.js : exécution des cas cliniques simulés (étape D).
 * Usage : node scripts/cas.js <module>    (ex. node scripts/cas.js demo)
 * Lit tests/<module>/cas_*.json, exécute le moteur, affiche « attendu » vs « obtenu ».
 */
'use strict';
const fs = require('fs'), path = require('path');
const arbre = require('../engine/arbre'), calcul = require('../engine/calcul');
const { chargeur, valider } = require('./lib/schema');

function executer(racine, idModule) {
  const index = JSON.parse(fs.readFileSync(path.join(racine, 'content/index.json'), 'utf8'));
  const m = index.modules.find(x => x.id === idModule);
  if (!m) throw new Error('Module inconnu : ' + idModule);
  const dos = path.join(racine, 'content', m.dossier);
  const lire = f => fs.existsSync(path.join(dos, f)) ? JSON.parse(fs.readFileSync(path.join(dos, f), 'utf8')) : null;
  const mod = lire('noeuds.json'), calcs = (lire('calculateurs.json') || {}).calculateurs || [];
  const idx = mod ? arbre.indexer(mod) : null;
  const schemas = chargeur(path.join(racine, 'content/schemas'));
  const dosTests = path.join(racine, 'tests', idModule);
  const fichiers = fs.existsSync(dosTests) ? fs.readdirSync(dosTests).filter(f => /^cas_.*\.json$/.test(f)).sort() : [];

  const ordre = { typique: 0, limite: 1, piege: 2 };
  return fichiers.map(f => {
    const cas = JSON.parse(fs.readFileSync(path.join(dosTests, f), 'utf8'));
    const errSchema = valider(schemas, 'cas-test.schema.json', cas);
    const obtenu = {};
    if (cas.calculateur) {
      const c = calcs.find(x => x.id === cas.calculateur);
      const r = c ? calcul.calculer(c, cas.valeurs || {}) : { ok: false, erreurs: [{ code: 'calculateur_absent' }] };
      if (r.ok) { obtenu.valeur = r.valeur; obtenu.plage_id = r.plage ? r.plage.id : null; }
      else obtenu.erreurs = r.erreurs.map(e => (e.id ? e.id + ':' : '') + e.code);
    } else {
      const r = arbre.parcourir(idx, cas.reponses || []);
      if (r.ok) {
        obtenu.noeud = r.noeud.id;
        if (r.element) {
          obtenu.element_id = r.element.id; obtenu.affichable = r.affichable;
          if (cas.attendu.texte_exclut) {
            // Texte réellement affiché : énoncé + positions du désaccord. Obtenu = chaînes effectivement absentes.
            const affiche = [r.element.texte_fr, r.element.justification_fr || '', ...((r.element.desaccord || {}).positions || []).map(p => p.position_fr)].join(' ');
            obtenu.texte_exclut = cas.attendu.texte_exclut.filter(s => !affiche.includes(s));
          }
        }
      }
      else obtenu.erreurs = [r.erreur];
    }
    const ecarts = Object.keys(cas.attendu).filter(k => JSON.stringify(cas.attendu[k]) !== JSON.stringify(obtenu[k]));
    return { fichier: f, cas, obtenu, conforme: !errSchema.length && !ecarts.length, ecarts, errSchema };
  }).sort((a, b) => (ordre[a.cas.categorie] ?? 9) - (ordre[b.cas.categorie] ?? 9));
}

if (require.main === module) {
  const idModule = process.argv[2];
  if (!idModule) { console.log('Usage : node scripts/cas.js <module>'); process.exit(2); }
  const res = executer(path.join(__dirname, '..'), idModule);
  if (!res.length) { console.log('Aucun cas trouvé dans tests/' + idModule); process.exit(1); }
  res.forEach(r => {
    console.log(`\n[${r.conforme ? 'CONFORME' : 'NON CONFORME'}] ${r.cas.categorie.toUpperCase()} — ${r.cas.id}`);
    console.log('  ' + r.cas.description_fr);
    console.log('  Attendu : ' + JSON.stringify(r.cas.attendu));
    console.log('  Obtenu  : ' + JSON.stringify(r.obtenu));
    r.errSchema.forEach(e => console.log('  ✗ schéma : ' + e));
    if (r.ecarts.length) console.log('  ✗ écarts : ' + r.ecarts.join(', '));
  });
  const ko = res.filter(r => !r.conforme).length;
  console.log(`\n${res.length - ko}/${res.length} cas conformes.`);
  process.exit(ko ? 1 : 0);
}
module.exports = { executer };
