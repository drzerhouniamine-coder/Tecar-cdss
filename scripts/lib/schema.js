/*
 * Validateur JSON Schema minimal (sous-ensemble draft 2020-12), sans dépendance.
 * Mots-clés gérés : type, enum, required, properties, additionalProperties(false),
 * items, minItems, minLength, pattern, $ref (local "#/$defs/x" et inter-fichiers).
 */
'use strict';
const fs = require('fs');
const path = require('path');

function chargeur(dossier) {
  const cache = {};
  return function (nom) {
    if (!cache[nom]) cache[nom] = JSON.parse(fs.readFileSync(path.join(dossier, nom), 'utf8'));
    return cache[nom];
  };
}

function typeDe(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v;
}

function pointeur(doc, p) {
  return p.replace(/^#\/?/, '').split('/').filter(Boolean).reduce((o, k) => o[k], doc);
}

function valider(charger, nomSchema, valeur) {
  const erreurs = [];
  function v(schema, doc, val, chemin) {
    if (schema.$ref) {
      const [fichier, frag] = schema.$ref.split('#');
      const cible = fichier ? charger(fichier) : doc;
      return v(frag ? pointeur(cible, '#' + frag) : cible, cible, val, chemin);
    }
    if (schema.type) {
      const types = [].concat(schema.type), t = typeDe(val);
      if (!types.includes(t) && !(t === 'integer' && types.includes('number'))) {
        erreurs.push(`${chemin} : type ${t}, attendu ${types.join('|')}`); return;
      }
    }
    if (schema.enum && !schema.enum.includes(val)) erreurs.push(`${chemin} : valeur « ${val} » hors liste (${schema.enum.join(', ')})`);
    if (typeof val === 'string') {
      if (schema.minLength && val.length < schema.minLength) erreurs.push(`${chemin} : texte vide`);
      if (schema.pattern && !new RegExp(schema.pattern).test(val)) erreurs.push(`${chemin} : format invalide (« ${val} »)`);
    }
    if (Array.isArray(val)) {
      if (schema.minItems && val.length < schema.minItems) erreurs.push(`${chemin} : au moins ${schema.minItems} élément(s) requis`);
      if (schema.items) val.forEach((x, i) => v(schema.items, doc, x, `${chemin}[${i}]`));
    }
    if (typeDe(val) === 'object') {
      (schema.required || []).forEach(k => { if (!(k in val)) erreurs.push(`${chemin} : champ obligatoire « ${k} » absent`); });
      const props = schema.properties || {};
      Object.keys(val).forEach(k => {
        if (props[k]) v(props[k], doc, val[k], `${chemin}.${k}`);
        else if (schema.additionalProperties === false) erreurs.push(`${chemin} : champ inconnu « ${k} »`);
      });
    }
  }
  const racine = charger(nomSchema);
  v(racine, racine, valeur, '$');
  return erreurs;
}

module.exports = { chargeur, valider };
