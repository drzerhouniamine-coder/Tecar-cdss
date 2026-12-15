/*
 * TECAR — engine/calcul.js
 * Moteur de calcul générique. AUCUNE valeur clinique ici.
 * - Analyse d'expressions arithmétiques sans eval() (descente récursive).
 * - Contrôle des plages de validité des entrées.
 * - Interprétation d'un résultat selon des plages définies dans le contenu.
 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (root.TECAR = root.TECAR || {}).calcul = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FONCTIONS = {
    min: { n: [1, Infinity], f: Math.min },
    max: { n: [1, Infinity], f: Math.max },
    abs: { n: [1, 1], f: Math.abs },
    sqrt: { n: [1, 1], f: Math.sqrt },
    exp: { n: [1, 1], f: Math.exp },
    ln: { n: [1, 1], f: Math.log },
    log10: { n: [1, 1], f: Math.log10 },
    pow: { n: [2, 2], f: Math.pow },
    round: { n: [1, 2], f: function (x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; } }
  };

  function ErreurFormule(msg, pos) {
    var e = new Error(msg + (pos !== undefined ? ' (position ' + pos + ')' : ''));
    e.name = 'ErreurFormule';
    return e;
  }

  function tokeniser(src) {
    var t = [], i = 0;
    while (i < src.length) {
      var c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        var j = i;
        while (j < src.length && /[0-9.]/.test(src[j])) j++;
        if (j < src.length && /[eE]/.test(src[j]) && /[-+0-9]/.test(src[j + 1] || '')) {
          j++; if (/[-+]/.test(src[j])) j++;
          while (j < src.length && /[0-9]/.test(src[j])) j++;
        }
        var s = src.slice(i, j);
        if (isNaN(Number(s))) throw ErreurFormule('Nombre invalide « ' + s + ' »', i);
        t.push({ k: 'num', v: Number(s), p: i }); i = j; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        var k = i;
        while (k < src.length && /[A-Za-z0-9_]/.test(src[k])) k++;
        t.push({ k: 'id', v: src.slice(i, k), p: i }); i = k; continue;
      }
      if ('+-*/^(),'.indexOf(c) >= 0) { t.push({ k: c, p: i }); i++; continue; }
      throw ErreurFormule('Caractère non autorisé « ' + c + ' »', i);
    }
    t.push({ k: 'fin', p: src.length });
    return t;
  }

  /* Grammaire : expr := terme (('+'|'-') terme)* ; terme := facteur (('*'|'/') facteur)* ;
     facteur := unaire ('^' facteur)? ; unaire := '-' unaire | primaire ;
     primaire := num | id | id '(' args ')' | '(' expr ')' */
  function analyser(src) {
    if (typeof src !== 'string' || !src.trim()) throw ErreurFormule('Formule vide');
    var t = tokeniser(src), i = 0;
    function voir() { return t[i]; }
    function prendre(k) { if (t[i].k !== k) throw ErreurFormule('« ' + k + ' » attendu', t[i].p); return t[i++]; }
    function expr() {
      var g = terme();
      while (voir().k === '+' || voir().k === '-') { var op = t[i++].k; g = { op: op, g: g, d: terme() }; }
      return g;
    }
    function terme() {
      var g = facteur();
      while (voir().k === '*' || voir().k === '/') { var op = t[i++].k; g = { op: op, g: g, d: facteur() }; }
      return g;
    }
    function facteur() {
      var b = unaire();
      if (voir().k === '^') { i++; return { op: '^', g: b, d: facteur() }; }
      return b;
    }
    function unaire() {
      if (voir().k === '-') { i++; return { op: 'neg', g: unaire() }; }
      if (voir().k === '+') { i++; return unaire(); }
      return primaire();
    }
    function primaire() {
      var tk = voir();
      if (tk.k === 'num') { i++; return { num: tk.v }; }
      if (tk.k === 'id') {
        i++;
        if (voir().k === '(') {
          i++;
          var f = FONCTIONS[tk.v];
          if (!f) throw ErreurFormule('Fonction inconnue « ' + tk.v + ' »', tk.p);
          var args = [];
          if (voir().k !== ')') { args.push(expr()); while (voir().k === ',') { i++; args.push(expr()); } }
          prendre(')');
          if (args.length < f.n[0] || args.length > f.n[1]) throw ErreurFormule('Nombre d\'arguments incorrect pour ' + tk.v, tk.p);
          return { fn: tk.v, args: args };
        }
        return { v: tk.v };
      }
      if (tk.k === '(') { i++; var e = expr(); prendre(')'); return e; }
      throw ErreurFormule('Expression inattendue', tk.p);
    }
    var arbre = expr();
    if (voir().k !== 'fin') throw ErreurFormule('Élément en trop', voir().p);
    return arbre;
  }

  function variables(arbre, acc) {
    acc = acc || [];
    if (arbre.v !== undefined && acc.indexOf(arbre.v) < 0) acc.push(arbre.v);
    if (arbre.g) variables(arbre.g, acc);
    if (arbre.d) variables(arbre.d, acc);
    if (arbre.args) arbre.args.forEach(function (a) { variables(a, acc); });
    return acc;
  }

  function evaluer(arbre, vals) {
    if (arbre.num !== undefined) return arbre.num;
    if (arbre.v !== undefined) {
      if (typeof vals[arbre.v] !== 'number' || !isFinite(vals[arbre.v])) throw ErreurFormule('Valeur manquante : ' + arbre.v);
      return vals[arbre.v];
    }
    if (arbre.fn) return FONCTIONS[arbre.fn].f.apply(null, arbre.args.map(function (a) { return evaluer(a, vals); }));
    var g = evaluer(arbre.g, vals);
    switch (arbre.op) {
      case 'neg': return -g;
      case '+': return g + evaluer(arbre.d, vals);
      case '-': return g - evaluer(arbre.d, vals);
      case '*': return g * evaluer(arbre.d, vals);
      case '/': return g / evaluer(arbre.d, vals);
      case '^': return Math.pow(g, evaluer(arbre.d, vals));
    }
    throw ErreurFormule('Opérateur inconnu');
  }

  /* Contrôle des entrées : retourne { ok, erreurs:[{id, code, min, max}] }.
     code : manquante | hors_plage | non_entier (entrée déclarée « entier »). */
  function verifierEntrees(calc, vals) {
    var erreurs = [];
    calc.entrees.forEach(function (e) {
      var x = vals[e.id];
      if (typeof x !== 'number' || !isFinite(x)) erreurs.push({ id: e.id, code: 'manquante' });
      else if (x < e.min || x > e.max) erreurs.push({ id: e.id, code: 'hors_plage', min: e.min, max: e.max, unite: e.unite });
      else if (e.entier && Math.floor(x) !== x) erreurs.push({ id: e.id, code: 'non_entier' });
    });
    return { ok: erreurs.length === 0, erreurs: erreurs };
  }

  /* Plages d'interprétation : min inclus, max exclu ; bornes absentes = infinies. */
  function interpreter(calc, resultat) {
    var plages = calc.interpretation || [];
    for (var i = 0; i < plages.length; i++) {
      var p = plages[i];
      var lo = (p.min === undefined || p.min === null) ? -Infinity : p.min;
      var hi = (p.max === undefined || p.max === null) ? Infinity : p.max;
      if (resultat >= lo && resultat < hi) return p;
    }
    return null;
  }

  function calculer(calc, vals) {
    var v = verifierEntrees(calc, vals);
    if (!v.ok) return { ok: false, erreurs: v.erreurs };
    var r = evaluer(analyser(calc.formule), vals);
    if (!isFinite(r)) return { ok: false, erreurs: [{ code: 'resultat_non_fini' }] };
    var d = calc.sortie && typeof calc.sortie.decimales === 'number' ? calc.sortie.decimales : 2;
    var arrondi = Math.round(r * Math.pow(10, d)) / Math.pow(10, d);
    return { ok: true, valeur: arrondi, brut: r, plage: interpreter(calc, r) };
  }

  return {
    analyser: analyser,
    variables: function (src) { return variables(analyser(src)); },
    evaluer: function (src, vals) { return evaluer(analyser(src), vals || {}); },
    verifierEntrees: verifierEntrees,
    interpreter: interpreter,
    calculer: calculer,
    FONCTIONS: Object.keys(FONCTIONS)
  };
});
