# TECAR — thérapies extracorporelles en réanimation et anesthésie

Application web (PWA, hors ligne) d'aide à la décision et d'enseignement. Adulte, v1.
Voir [DISCLAIMER.md](DISCLAIMER.md) et [CHANGELOG.md](CHANGELOG.md).

## Principes

- **Contenu séparé du code** : tout le contenu clinique est dans `content/` (JSON versionné).
  Le moteur (`engine/`) ne contient aucune valeur clinique.
- **Rien sans source** : chaque élément cite ≥ 1 référence (société, année, section, niveau natif).
- **Rien sans validation** : seul un élément `"statut": "VALIDÉ"` (avec `valide_par`,
  `date_validation`) est affiché ; le moteur bloque l'affichage du reste et
  `scripts/verifier.js` fait échouer la vérification.
- **Aucune donnée patient stockée** ; calcul local.

## Arborescence

```
index.html, styles.css, app.js, manifest.json, sw.js   PWA
engine/      arbre.js, calcul.js, rendu.js, i18n.js     moteur générique
content/     index.json, references.json, <module>/{noeuds,calculateurs}.json, texte.fr.md
content/schemas/                                        schémas JSON
tests/engine/                                           tests unitaires
tests/<module>/cas_{typique,limite,piege}.json          cas simulés (étape D)
scripts/     verifier.js, cas.js, build-preview.js, make-icons.js
```

## Commandes (Node ≥ 20, sans dépendance)

| Commande | Rôle |
|---|---|
| `npm run verifier` | garde-fou de contenu (échec = code 1) |
| `npm run verifier:production` | idem, refuse la démonstration |
| `npm test` | tests unitaires du moteur et du garde-fou |
| `npm run cas -- <module>` | cas simulés : attendu vs obtenu |
| `npm run preview` | page autonome `dist/preview.html` |
| `npm run serve` | serveur local http://localhost:8080 |

## Cycle par module

A structure → B tableau sourcé validé ligne par ligne → C code après « VALIDÉ »
→ D 3 cas tests → E entrée dans CHANGELOG.md.
