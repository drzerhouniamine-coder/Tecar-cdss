/*
 * TECAR — sw.js : service worker, fonctionnement hors ligne.
 * Stratégie : pré-cache de l'application et du contenu ; « réseau d'abord » pour /content
 * (récupère les mises à jour validées), « cache d'abord » pour le reste.
 * Incrémenter VERSION à chaque publication. scripts/verifier.js contrôle que chaque
 * fichier de contenu figure dans ASSETS.
 */
'use strict';
var VERSION = 'tecar-0.3.0';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './engine/i18n.js',
  './engine/calcul.js',
  './engine/arbre.js',
  './engine/rendu.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './content/index.json',
  './content/references.json',
  './content/demo/noeuds.json',
  './content/demo/calculateurs.json',
  './content/demo/references.demo.json',
  './content/socle/noeuds.json',
  './content/socle/calculateurs.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  var contenu = e.request.url.indexOf('/content/') >= 0;
  if (contenu) {
    e.respondWith(fetch(e.request).then(function (r) {
      var copie = r.clone();
      caches.open(VERSION).then(function (c) { c.put(e.request, copie); });
      return r;
    }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
  }
});
