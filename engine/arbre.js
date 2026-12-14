/*
 * TECAR — engine/arbre.js
 * Moteur d'arbre décisionnel générique. AUCUNE valeur clinique ici.
 * Un module = { racine, noeuds[], elements[] } (voir content/schemas/module.schema.json).
 * Nœud "question" : options[] -> suivant (id d'un autre nœud).
 * Nœud "resultat" : element_id -> élément de contenu sourcé.
 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (root.TECAR = root.TECAR || {}).arbre = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function indexer(mod) {
    var noeuds = {}, elements = {};
    (mod.noeuds || []).forEach(function (n) { noeuds[n.id] = n; });
    (mod.elements || []).forEach(function (e) { elements[e.id] = e; });
    return { mod: mod, noeuds: noeuds, elements: elements };
  }

  /* Un élément n'est affichable que s'il est VALIDÉ, ou s'il s'agit d'une
     démonstration explicitement marquée dans un module de démonstration. */
  function estAffichable(element, mod) {
    if (!element) return false;
    if (element.statut === 'VALIDÉ') return true;
    return !!(mod && mod.demo === true && element.demo === true);
  }

  function noeud(idx, id) { return idx.noeuds[id] || null; }

  function suivant(idx, idNoeud, idOption) {
    var n = noeud(idx, idNoeud);
    if (!n || n.type !== 'question') return null;
    var opt = (n.options || []).filter(function (o) { return o.id === idOption; })[0];
    return opt ? noeud(idx, opt.suivant) : null;
  }

  /* Parcours complet à partir de la racine selon une liste d'id d'options.
     Utilisé par les cas tests (étape D). */
  function parcourir(idx, reponses) {
    var courant = noeud(idx, idx.mod.racine), chemin = [];
    if (!courant) return { ok: false, erreur: 'racine_absente' };
    for (var i = 0; i < reponses.length; i++) {
      chemin.push(courant.id);
      var s = suivant(idx, courant.id, reponses[i]);
      if (!s) return { ok: false, erreur: 'option_invalide', noeud: courant.id, option: reponses[i], chemin: chemin };
      courant = s;
    }
    chemin.push(courant.id);
    var res = { ok: true, noeud: courant, chemin: chemin };
    if (courant.type === 'resultat') {
      res.element = idx.elements[courant.element_id] || null;
      res.affichable = estAffichable(res.element, idx.mod);
    }
    return res;
  }

  /* Contrôle structurel du graphe : cibles existantes, absence de cycle, nœuds orphelins. */
  function verifierGraphe(mod) {
    var idx = indexer(mod), erreurs = [], avert = [];
    if (!idx.noeuds[mod.racine]) erreurs.push('Racine « ' + mod.racine + ' » introuvable');
    Object.keys(idx.noeuds).forEach(function (id) {
      var n = idx.noeuds[id];
      if (n.type === 'question') {
        if (!n.options || n.options.length < 2) erreurs.push('Nœud « ' + id + ' » : au moins 2 options requises');
        (n.options || []).forEach(function (o) {
          if (!idx.noeuds[o.suivant]) erreurs.push('Nœud « ' + id + ' », option « ' + o.id + ' » : cible « ' + o.suivant + ' » introuvable');
        });
      } else if (n.type === 'resultat') {
        if (!idx.elements[n.element_id]) erreurs.push('Nœud « ' + id + ' » : élément « ' + n.element_id + ' » introuvable');
      }
    });
    // Cycles + accessibilité (parcours en profondeur)
    var etat = {}, atteints = {};
    function dfs(id, pile) {
      if (etat[id] === 1) { erreurs.push('Cycle détecté : ' + pile.concat(id).join(' → ')); return; }
      if (etat[id] === 2 || !idx.noeuds[id]) return;
      etat[id] = 1; atteints[id] = true;
      (idx.noeuds[id].options || []).forEach(function (o) { dfs(o.suivant, pile.concat(id)); });
      etat[id] = 2;
    }
    if (idx.noeuds[mod.racine]) dfs(mod.racine, []);
    Object.keys(idx.noeuds).forEach(function (id) { if (!atteints[id]) avert.push('Nœud « ' + id + ' » inaccessible depuis la racine'); });
    return { erreurs: erreurs, avertissements: avert };
  }

  return { indexer: indexer, noeud: noeud, suivant: suivant, parcourir: parcourir, estAffichable: estAffichable, verifierGraphe: verifierGraphe };
});
