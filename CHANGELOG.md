# Journal des modifications

Format : version · date · changements · validateur. Une version par module validé.

## v0.0.1 — 2026-12-14 — Squelette technique (Module 0)

**Validateur :** Pr Zerhouni Amine (validation du cadrage et de l'architecture, Module 0, 14/12/2026)

- Cadrage validé : réanimateurs seniors, ton pédagogique ; contenu international ; adulte seul (v1) ;
  désaccords entre sociétés présentés côte à côte ; niveau de preuve natif + badge GRADE ;
  références Vancouver, liens en ligne ; PWA installable à usage personnel ; dépôt GitHub ;
  validation du contenu dans le fil de discussion.
- Moteur générique sans valeur clinique : `engine/arbre.js`, `engine/calcul.js` (sans `eval`),
  `engine/rendu.js`, `engine/i18n.js` (FR/EN).
- Schémas JSON : élément de contenu, référence, calculateur, module, cas test.
- Garde-fou `scripts/verifier.js` : bloque tout élément non sourcé, non VALIDÉ, ou incohérent ;
  `--production` refuse le contenu de démonstration.
- PWA hors ligne (`manifest.json`, `sw.js`), avertissement au premier lancement, mode sombre,
  contraste élevé, interface mobile.
- Module de démonstration **fictif** (« Exemple — contenu non clinique ») et 3 cas tests fictifs.
- **Aucun contenu clinique.**
