/*
 * TECAR — engine/rendu.js
 * Rendu des écrans (navigateur uniquement). Aucune valeur clinique ici :
 * tout le texte clinique provient des fichiers /content.
 * Construction DOM sans innerHTML pour le contenu (pas d'injection).
 */
(function (root) {
  'use strict';
  var T = root.TECAR = root.TECAR || {};

  function h(tag, attrs, enfants) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    [].concat(enfants || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  function t(c) { return T.i18n.t(c); }

  function texte(obj, base, tag, cls) {
    var r = T.i18n.champ(obj, base);
    if (!r.texte) return null;
    return h(tag || 'p', { class: cls }, [r.texte, r.repli ? h('span', { class: 'repli', text: ' ' + t('traduction_absente') }) : null]);
  }

  function dateFr(iso) {
    if (!iso) return '—';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    return m ? m[3] + '/' + m[2] + '/' + m[1] : iso;
  }

  function bandeauDemo(mod) {
    if (!mod || !mod.demo) return null;
    return h('div', { class: 'bandeau-demo', role: 'note' }, [h('strong', { text: t('demo_badge') + ' · ' }), t('demo_bandeau')]);
  }

  /* --- Références --- */
  function refParId(refs, id) {
    return (refs || []).filter(function (r) { return r.ref_id === id; })[0] || null;
  }

  function puceSource(src, refs) {
    var r = refParId(refs, src.ref_id);
    var libelle = (src.niveau_natif ? src.niveau_natif + ' · ' : '') + (r ? r.sigle + ' ' + r.annee : src.ref_id);
    return h('span', { class: 'badge badge-niveau', title: t('niveau_natif') }, libelle);
  }

  function blocSource(src, refs) {
    var r = refParId(refs, src.ref_id);
    if (!r) return h('li', { class: 'erreur', text: 'Référence introuvable : ' + src.ref_id });
    return h('li', null, [
      h('span', { text: r.vancouver }),
      src.section ? h('span', { class: 'section', text: ' — ' + src.section }) : null,
      r.url ? h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', class: 'lien-source' }, ' ' + t('source') + ' ↗') : null
    ]);
  }

  function badges(el, refs) {
    var wrap = h('div', { class: 'badges' });
    (el.sources || []).forEach(function (s) { wrap.appendChild(puceSource(s, refs)); });
    if (el.grade) wrap.appendChild(h('span', { class: 'badge badge-grade grade-' + el.grade, text: t('grade_' + el.grade) }));
    if (el.type) wrap.appendChild(h('span', { class: 'badge badge-type type-' + el.type, text: t('type_' + el.type) }));
    return wrap;
  }

  function blocDesaccord(d, refs) {
    if (!d || !d.positions || !d.positions.length) return null;
    var grille = h('div', { class: 'desaccord-grille' });
    d.positions.forEach(function (p) {
      var r = refParId(refs, p.ref_id);
      grille.appendChild(h('div', { class: 'desaccord-position' }, [
        h('div', { class: 'desaccord-societe', text: r ? r.sigle + ' ' + r.annee : p.ref_id }),
        texte(p, 'position'),
        p.niveau_natif ? h('span', { class: 'badge badge-niveau', text: p.niveau_natif }) : null
      ]));
    });
    return h('section', { class: 'desaccord', 'aria-label': t('desaccord') }, [
      h('h3', { text: '⚠ ' + t('desaccord') }),
      texte(d, 'resume'),
      grille
    ]);
  }

  /* Documents externes cités sans être reproduits (lien sortant). */
  function blocLiens(liens) {
    if (!liens || !liens.length) return null;
    return h('section', { class: 'liens-externes' }, [
      h('h3', { text: t('liens_externes') }),
      h('ul', null, liens.map(function (l) {
        return h('li', null, [h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer', class: 'lien-source' }, T.i18n.champ(l, 'libelle').texte + ' ↗')]);
      }))
    ]);
  }

  /* --- Écran : élément de contenu (recommandation) --- */
  function blocElement(el, mod, refs) {
    if (!T.arbre.estAffichable(el, mod)) {
      return h('div', { class: 'reco reco-bloquee', role: 'alert', text: t('contenu_masque') });
    }
    var srcs = h('ul', { class: 'liste-sources' });
    (el.sources || []).forEach(function (s) { srcs.appendChild(blocSource(s, refs)); });
    return h('article', { class: 'reco' }, [
      h('h2', { class: 'reco-titre', text: '▶ ' + t('recommandation') }),
      texte(el, 'texte', 'p', 'reco-texte'),
      el.justification_fr ? h('h3', { text: t('justification') }) : null,
      texte(el, 'justification', 'p', 'reco-justif'),
      badges(el, refs),
      blocDesaccord(el.desaccord, refs),
      blocLiens(el.liens),
      h('details', { class: 'sources' }, [h('summary', { text: t('sources') }), srcs]),
      h('p', { class: 'revision' }, [
        t('revise_le') + ' ' + dateFr(el.date_revision),
        el.valide_par ? ' · ' + t('valide_par') + ' ' + el.valide_par : ''
      ])
    ]);
  }

  /* --- Écran : avertissement de premier lancement --- */
  function avertissement(racine, onAccept) {
    var btn = h('button', { class: 'btn btn-principal', disabled: true, text: t('avert_accepter'), onclick: onAccept });
    var cb = h('input', { type: 'checkbox', id: 'avert-cb', onchange: function () { btn.disabled = !cb.checked; } });
    racine.replaceChildren(h('div', { class: 'avertissement', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'avert-titre' }, [
      h('h1', { id: 'avert-titre', text: t('avert_titre') })
    ].concat(t('avert_texte').map(function (p) { return h('p', { text: p }); })).concat([
      h('label', { class: 'case', for: 'avert-cb' }, [cb, ' ' + t('avert_case')]),
      btn
    ])));
  }

  /* --- Écran : accueil --- */
  function accueil(racine, index, nav) {
    var liste = h('div', { class: 'grille-modules' });
    index.modules.forEach(function (m) {
      var actif = m.statut !== 'en_preparation';
      liste.appendChild(h(actif ? 'button' : 'div', {
        class: 'carte-module' + (actif ? '' : ' inactif') + (m.demo ? ' demo' : ''),
        onclick: actif ? function () { nav('#/m/' + m.id); } : null,
        'aria-disabled': actif ? null : 'true'
      }, [
        h('span', { class: 'carte-num', text: m.numero !== undefined ? String(m.numero) : '' }),
        h('span', { class: 'carte-titre', text: T.i18n.champ(m, 'titre').texte }),
        m.demo ? h('span', { class: 'badge badge-demo', text: t('demo_badge') }) : null,
        !actif ? h('span', { class: 'carte-etat', text: t('en_preparation') }) : null
      ]));
    });
    racine.replaceChildren(h('main', null, [
      h('p', { class: 'sous-titre', text: t('app_sous_titre') }),
      h('h2', { text: t('modules') }),
      liste
    ]));
  }

  /* --- Écran : sommaire d'un module --- */
  function module(racine, mod, nav) {
    var calcs = (mod.calculateurs || []).map(function (c) {
      return h('button', { class: 'btn btn-large', onclick: function () { nav('#/m/' + mod.id + '/c/' + c.id); } }, T.i18n.champ(c, 'titre').texte);
    });
    racine.replaceChildren(h('main', null, [
      bandeauDemo(mod),
      h('h1', { text: T.i18n.champ(mod, 'titre').texte }),
      texte(mod, 'description'),
      mod.racine ? h('button', { class: 'btn btn-principal btn-large', onclick: function () { nav('#/m/' + mod.id + '/n/' + mod.racine); } }, T.i18n.champ(mod, 'libelle_demarrer').texte || '▶') : null,
      calcs.length ? h('h2', { text: t('calculateurs') }) : null
    ].concat(calcs)));
  }

  /* --- Écran : nœud (question ou résultat) --- */
  function noeud(racine, mod, idx, n, refs, chemin, nav) {
    var contenu = [bandeauDemo(mod), h('nav', { class: 'fil', 'aria-label': t('chemin') }, T.i18n.champ(mod, 'titre').texte + ' ▸ ' + (T.i18n.champ(n, 'titre').texte || n.id))];
    if (n.type === 'question') {
      contenu.push(h('h1', { class: 'question', text: T.i18n.champ(n, 'question').texte }));
      contenu.push(texte(n, 'aide', 'p', 'aide'));
      var opts = h('div', { class: 'options' });
      n.options.forEach(function (o) {
        opts.appendChild(h('button', { class: 'btn btn-option', onclick: function () { nav('#/m/' + mod.id + '/n/' + o.suivant, n.id + ':' + o.id); } }, T.i18n.champ(o, 'libelle').texte));
      });
      contenu.push(opts);
    } else {
      if (chemin && chemin.length) {
        contenu.push(h('ol', { class: 'chemin' }, chemin.map(function (c) { return h('li', { text: c }); })));
      }
      contenu.push(blocElement(idx.elements[n.element_id], mod, refs));
      contenu.push(h('button', { class: 'btn', onclick: function () { nav('#/m/' + mod.id + '/n/' + mod.racine); } }, '↺ ' + t('recommencer')));
    }
    racine.replaceChildren(h('main', null, contenu));
  }

  /* --- Écran : calculateur --- */
  function calculateur(racine, mod, calc, refs) {
    var champs = {}, sortie = h('div', { class: 'calc-sortie', 'aria-live': 'polite' });
    var form = h('form', { class: 'calc', autocomplete: 'off', onsubmit: function (e) {
      e.preventDefault();
      var vals = {};
      Object.keys(champs).forEach(function (k) { var v = champs[k].value.replace(',', '.'); vals[k] = v === '' ? NaN : Number(v); });
      afficher(T.calcul.calculer(calc, vals));
    } });
    calc.entrees.forEach(function (e) {
      var inp = h('input', { type: 'text', inputmode: e.entier ? 'numeric' : 'decimal', id: 'in-' + e.id, name: e.id, 'aria-describedby': 'pl-' + e.id });
      champs[e.id] = inp;
      form.appendChild(h('div', { class: 'champ' }, [
        h('label', { for: 'in-' + e.id }, [T.i18n.champ(e, 'libelle').texte, h('span', { class: 'unite', text: ' (' + e.unite + ')' })]),
        inp,
        h('small', { id: 'pl-' + e.id, text: t('plage_validite') + ' : ' + e.min + ' – ' + e.max + ' ' + e.unite + (e.entier ? ' (' + t('valeurs_entieres') + ')' : '') })
      ]));
    });
    form.appendChild(h('button', { type: 'submit', class: 'btn btn-principal btn-large', text: t('calculer') }));

    function afficher(r) {
      if (!r.ok) {
        sortie.replaceChildren(h('ul', { class: 'erreurs', role: 'alert' }, r.erreurs.map(function (er) {
          var e = calc.entrees.filter(function (x) { return x.id === er.id; })[0];
          var lib = e ? T.i18n.champ(e, 'libelle').texte + ' : ' : '';
          if (er.code === 'hors_plage') return h('li', { text: lib + t('erreur_hors_plage') + ' (' + er.min + ' – ' + er.max + ' ' + er.unite + ')' });
          if (er.code === 'manquante') return h('li', { text: lib + t('erreur_manquante') });
          if (er.code === 'non_entier') return h('li', { text: lib + t('erreur_non_entier') });
          return h('li', { text: t('erreur_resultat') });
        })));
        return;
      }
      var blocs = [h('p', { class: 'calc-valeur' }, [t('resultat') + ' : ', h('strong', { text: String(r.valeur) }), ' ' + (calc.sortie.unite || '')])];
      if (r.plage) blocs.push(blocElement(r.plage, mod, refs));
      else if (!calc.arithmetique) blocs.push(h('p', { text: t('aucune_interpretation') }));
      sortie.replaceChildren.apply(sortie, blocs);
    }

    racine.replaceChildren(h('main', null, [
      bandeauDemo(mod),
      h('h1', { text: T.i18n.champ(calc, 'titre').texte }),
      h('div', { class: 'formule' }, [h('strong', { text: t('formule') + ' : ' }), h('code', { text: T.i18n.champ(calc, 'formule_affichee').texte || calc.formule })]),
      calc.arithmetique ? null : badges(calc, refs),
      calc.arithmetique ? h('p', { class: 'aide', text: t('arithmetique') }) : null,
      calc.valide_par ? h('p', { class: 'revision', text: t('revise_le') + ' ' + dateFr(calc.date_revision) + ' · ' + t('valide_par') + ' ' + calc.valide_par }) : null,
      form,
      sortie
    ]));
  }

  /* --- Écran : à propos --- */
  function apropos(racine, meta) {
    racine.replaceChildren(h('main', null, [
      h('h1', { text: t('avert_titre') })
    ].concat(t('avert_texte').map(function (p) { return h('p', { text: p }); })).concat([
      h('p', null, [h('strong', { text: t('version') + ' : ' }), meta.version + ' (' + dateFr(meta.date) + ')']),
      h('p', null, [h('strong', { text: t('valide_par') + ' : ' }), meta.validateur])
    ])));
  }

  T.rendu = { h: h, dateFr: dateFr, avertissement: avertissement, accueil: accueil, module: module, noeud: noeud, calculateur: calculateur, apropos: apropos, blocElement: blocElement };
})(typeof self !== 'undefined' ? self : this);
