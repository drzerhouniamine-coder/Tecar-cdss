/*
 * TECAR — app.js : amorçage, chargement du contenu, routage, préférences.
 * Stockage local limité aux préférences d'interface (langue, thème, avertissement lu).
 * AUCUNE donnée patient n'est stockée : les valeurs saisies restent en mémoire de l'écran.
 */
(function () {
  'use strict';
  var T = window.TECAR, R = T.rendu, t = T.i18n.t;
  var VERSION_AVERT = '2'; /* incrémenté : texte de l'avertissement modifié (v0.1.0) */
  var etat = { index: null, refs: [], modules: {}, chemin: [] };
  var ecran = document.getElementById('ecran');

  /* --- Préférences (jamais de données cliniques) --- */
  var pref = {
    lire: function (k) { try { return localStorage.getItem('tecar.' + k); } catch (e) { return null; } },
    ecrire: function (k, v) { try { localStorage.setItem('tecar.' + k, v); } catch (e) { /* stockage indisponible */ } }
  };

  function appliquerTheme(th) {
    if (!th) th = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'clair' : 'sombre';
    document.documentElement.setAttribute('data-theme', th);
  }

  /* --- Chargement du contenu --- */
  function lire(chemin) {
    var emb = window.TECAR_CONTENU_EMBARQUE;
    if (emb) return emb[chemin] ? Promise.resolve(emb[chemin]) : Promise.resolve(null);
    return fetch(chemin, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function charger() {
    return Promise.all([lire('content/index.json'), lire('content/references.json')]).then(function (res) {
      etat.index = res[0]; etat.refs = (res[1] && res[1].references) || [];
      var actifs = etat.index.modules.filter(function (m) { return m.statut !== 'en_preparation'; });
      return Promise.all(actifs.map(function (m) {
        var d = 'content/' + m.dossier + '/';
        return Promise.all([lire(d + 'noeuds.json'), lire(d + 'calculateurs.json'), m.demo ? lire(d + 'references.demo.json') : null]).then(function (f) {
          var mod = f[0] || { titre_fr: m.titre_fr, titre_en: m.titre_en, noeuds: [], elements: [] };
          mod.id = m.id; mod.demo = !!m.demo;
          mod.calculateurs = (f[1] && f[1].calculateurs) || [];
          if (f[2]) etat.refs = etat.refs.concat(f[2].references);
          etat.modules[m.id] = { mod: mod, idx: T.arbre.indexer(mod) };
        });
      }));
    });
  }

  /* --- Navigation --- */
  function nav(hash, pas) {
    if (pas) etat.chemin.push(pas);
    if (location.hash === hash) router(); else location.hash = hash;
  }

  function libelleEtape(m, pas) {
    var p = pas.split(':'), n = m.idx.noeuds[p[0]];
    if (!n) return pas;
    var o = (n.options || []).filter(function (x) { return x.id === p[1]; })[0];
    return T.i18n.champ(n, 'question').texte + ' → ' + (o ? T.i18n.champ(o, 'libelle').texte : p[1]);
  }

  function router() {
    majEntete();
    var h = location.hash.replace(/^#/, '') || '/';
    var seg = h.split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (seg[0] === 'apropos') return R.apropos(ecran, { version: etat.index.app_version, date: etat.index.date, validateur: etat.index.validateur });
    if (seg[0] === 'm' && etat.modules[seg[1]]) {
      var m = etat.modules[seg[1]];
      if (seg[2] === 'n' && m.idx.noeuds[seg[3]]) {
        if (seg[3] === m.mod.racine) etat.chemin = [];
        var chemin = etat.chemin.map(function (p) { return libelleEtape(m, p); });
        return R.noeud(ecran, m.mod, m.idx, m.idx.noeuds[seg[3]], etat.refs, chemin, nav);
      }
      if (seg[2] === 'c') {
        var c = m.mod.calculateurs.filter(function (x) { return x.id === seg[3]; })[0];
        if (c) return R.calculateur(ecran, m.mod, c, etat.refs);
      }
      etat.chemin = [];
      return R.module(ecran, m.mod, nav);
    }
    etat.chemin = [];
    R.accueil(ecran, etat.index, nav);
  }

  /* --- En-tête --- */
  function majEntete() {
    document.documentElement.lang = T.i18n.getLangue();
    document.getElementById('btn-accueil').setAttribute('aria-label', t('accueil'));
    document.getElementById('btn-retour').textContent = '‹ ' + t('retour');
    document.getElementById('btn-langue').textContent = T.i18n.getLangue() === 'fr' ? 'EN' : 'FR';
    document.getElementById('btn-langue').setAttribute('aria-label', t('langue'));
    document.getElementById('btn-theme').setAttribute('aria-label', t('theme'));
    document.getElementById('btn-apropos').setAttribute('aria-label', t('apropos'));
    document.getElementById('pied-texte').textContent = t('pied_avertissement') + ' · v' + (etat.index ? etat.index.app_version : '');
  }

  function brancherEntete() {
    document.getElementById('btn-accueil').onclick = function () { nav('#/'); };
    document.getElementById('btn-retour').onclick = function () { etat.chemin.pop(); history.back(); };
    document.getElementById('btn-langue').onclick = function () {
      T.i18n.setLangue(T.i18n.getLangue() === 'fr' ? 'en' : 'fr');
      pref.ecrire('langue', T.i18n.getLangue()); router();
    };
    document.getElementById('btn-theme').onclick = function () {
      var th = document.documentElement.getAttribute('data-theme') === 'sombre' ? 'clair' : 'sombre';
      pref.ecrire('theme', th); appliquerTheme(th);
    };
    document.getElementById('btn-apropos').onclick = function () { nav('#/apropos'); };
  }

  /* --- Démarrage --- */
  T.i18n.setLangue(pref.lire('langue') || 'fr');
  appliquerTheme(pref.lire('theme'));
  brancherEntete();
  charger().then(function () {
    window.addEventListener('hashchange', router);
    if (pref.lire('avert') === VERSION_AVERT) return router();
    majEntete();
    document.body.classList.add('premier-lancement');
    R.avertissement(ecran, function () {
      pref.ecrire('avert', VERSION_AVERT);
      document.body.classList.remove('premier-lancement');
      router();
    });
  }).catch(function (e) {
    ecran.textContent = 'Erreur de chargement du contenu : ' + e.message;
  });

  if ('serviceWorker' in navigator && !window.TECAR_CONTENU_EMBARQUE && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(function () { /* hors ligne indisponible */ });
  }
})();
