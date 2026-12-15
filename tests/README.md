# Tests

- `tests/engine/` : tests unitaires du moteur et du garde-fou (`npm test`).
- `tests/<module>/cas_typique.json`, `cas_limite.json`, `cas_piege.json` : cas cliniques simulés
  de l'étape D, exécutés par `node scripts/cas.js <module>` (format : `content/schemas/cas-test.schema.json`).

Le module `demo` ne contient que des cas fictifs servant à éprouver le moteur.
`tests/socle/` : cas simulés du sous-module 1a (score 4T, conversions d'HNF, arbre).
