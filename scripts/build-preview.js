#!/usr/bin/env node
/*
 * TECAR — scripts/build-preview.js
 * Produit dist/preview.html : une page unique autonome (CSS, moteur et contenu intégrés)
 * pour une prévisualisation sans serveur. La préview n'installe pas de service worker.
 * Refuse de construire si le garde-fou de contenu échoue.
 */
'use strict';
const fs = require('fs'), path = require('path');
const { verifier } = require('./verifier');
const R = path.join(__dirname, '..');
const lire = f => fs.readFileSync(path.join(R, f), 'utf8');
const surScript = s => s.replace(/<\/(script)/gi, '<\\/$1');

const v = verifier(R);
if (v.erreurs.length) { console.error('Garde-fou en échec : préview non construite.'); v.erreurs.forEach(e => console.error('  ✗ ' + e)); process.exit(1); }

const index = JSON.parse(lire('content/index.json'));
const contenu = { 'content/index.json': index, 'content/references.json': JSON.parse(lire('content/references.json')) };
index.modules.filter(m => m.statut !== 'en_preparation').forEach(m => {
  ['noeuds.json', 'calculateurs.json', 'references.demo.json'].forEach(f => {
    const rel = `content/${m.dossier}/${f}`;
    if (fs.existsSync(path.join(R, rel))) contenu[rel] = JSON.parse(lire(rel));
  });
});

const scripts = ['engine/i18n.js', 'engine/calcul.js', 'engine/arbre.js', 'engine/rendu.js'].map(f => `<script>/* ${f} */\n${surScript(lire(f))}</script>`).join('\n');
const icone = 'data:image/svg+xml;base64,' + Buffer.from(lire('icons/icon.svg')).toString('base64');

let html = lire('index.html')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '')
  .replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/(<\/title>)/, '$1\n  <meta name="claude:search" content="Prévisualisation d\'une application mobile d\'aide à la décision sur les thérapies extracorporelles. On parcourt par gros boutons les fiches validées du socle commun sous ECMO (anticoagulation, transfusion, complications, sevrage, transport et mobilisation), on lit un encadré de recommandation avec badges de niveau de preuve, désaccord entre sources et références, et on utilise le score 4T, des conversions d\'héparine et le calcul du transfert d\'O2 de l\'oxygénateur. Interface sombre ou claire à fort contraste.">')
  .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${icone}">`)
  .replace(/<link rel="stylesheet" href="styles.css">/, () => `<style>\n${lire('styles.css')}</style>`)
  .replace(/<!--SCRIPTS-->[\s\S]*<!--\/SCRIPTS-->/, () =>
    `<script>window.TECAR_CONTENU_EMBARQUE = ${surScript(JSON.stringify(contenu))};</script>\n${scripts}\n<script>/* app.js */\n${surScript(lire('app.js'))}</script>`);

fs.mkdirSync(path.join(R, 'dist'), { recursive: true });
fs.writeFileSync(path.join(R, 'dist/preview.html'), html);
console.log(`dist/preview.html construit (${Math.round(html.length / 1024)} Ko).`);
