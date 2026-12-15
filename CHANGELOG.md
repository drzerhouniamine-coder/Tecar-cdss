# Journal des modifications

Format : version · date · changements · validateur. Une version par module validé.

## v1.0.0 — 2026-12-15 — Module 1 complet : sous-module 1e (transport et mobilisation)

**Validateur :** Pr Zerhouni Amine (« Oui », validation du tableau 1e, 15/12/2026)

- **1e Transport et mobilisation** : 15 éléments VALIDÉS (1e-01 à 1e-15), tous « avis d'experts »,
  badge « non gradé ». Transport (ELSO 2022) : types, équipe, matériel, arrimage, énergie et gaz,
  départ, transport aérien, arrivée. Mobilisation (ELSO 2024) : faisabilité, préparation,
  précautions selon la canule, stades 0–4, critères d'arrêt, check-list, complications.
- Aucune contre-indication chiffrée à la mobilisation. Seuils « > 7/10 » de 1e-13 marqués
  « suggestion ELSO (Figure 1), non validée ».
- Check-list ELSO « Mobile ECMO » et formulaire d'admission ELSO : liens externes seulement
  (fiche 1e-06), non reproduits. Moteur : champ `liens` (documents externes) sur un élément.
- Références ajoutées (PubMed, 15/12/2026) : ELSO Transport 2022, ELSO Mobilisation 2024.
- Module 1 « Socle commun » complet (1a à 1e, 81 fiches VALIDÉES, 4 calculateurs).
- Cas tests : 20/20 cas du socle conformes.

## v0.3.0 — 2026-12-15 — Module 1 : sous-modules 1c (complications) et 1d (sevrage), corrections 1b

**Validateur :** Pr Zerhouni Amine (« Validé » 1c, « Oui » 1d et corrections 1b, 15/12/2026)

- **1c Complications** : 18 éléments VALIDÉS (1c-01 à 1c-17 ; 1c-06 scindé en 1c-06 « avis d'experts »
  et 1c-06-aspiration « pratique courante », seuil −100 mmHg). Thrombose du circuit, hémolyse,
  hémorragie (renvoi 1a/1b), neurologique, ischémie de membre, infection (SAVECMO 2026, mention
  « résumé seul »), urgences du circuit. Badge « non gradé » partout. Aucune procédure affichée
  pour l'embolie gazeuse massive ni la décanulation accidentelle. Critère « CO2 < 10 mmHg » exclu.
- **Calculateur V'O2 de l'oxygénateur** (ELSO Circuits 2022) : V'O2 = débit × (CpostO2 − CpréO2),
  CxO2 = 13,4 × Hb × SxO2 + 0,03 × PxO2 ; SO2 saisie en % (plage 10–100 %, ce qui refuse une
  saisie en fraction) ; repère VO2 adulte 3–5 mL/kg/min.
- **1d Sevrage, cadre générique** : 7 éléments VALIDÉS (1d-01 à 1d-07) ; 1d-06 porte la mention
  « Source VV (ELSO 2021, Tableau 7), applicabilité VA à vérifier ».
- **Corrections 1b approuvées** : 1b-02 PROTECMO « surmortalité à J28 » → « surmortalité en
  réanimation (modèle de Cox dépendant du temps) » ; 1b-11 niveau ESICM : certitude très faible
  (plaquettes) et faible (plasma).
- Références ajoutées (PubMed, 15/12/2026) : ELSO Circuits 2022, ELSO VA 2021, ELSO Neuro 2024,
  SAVECMO 2026, ELSO VV 2021.
- Cas tests : 17/17 cas du socle conformes (3 pour 1c, 3 pour 1d, 2 complémentaires).

## v0.2.0 — 2026-12-15 — Module 1, sous-module 1b : transfusion sous ECMO

**Validateur :** Pr Zerhouni Amine (validation écrite « Validé » du tableau étape B, 15/12/2026)

- Contenu clinique (transcription fidèle du tableau validé) : 16 éléments 1b-01 à 1b-16, tous `VALIDÉ`.
  - A. Patient sans hémorragie (1b-01 à 1b-09) ; B. Patient avec hémorragie (1b-10 à 1b-16).
  - Désaccords côte à côte : seuil d'Hb sous ECMO (ELSO 2021, ELSO 2024, PROTECMO, 1b-02) ;
    plaquettes (1b-05) et plasma (1b-06), ELSO contre ESICM.
  - Lignes ESICM établies hors ECMO (1b-03, 1b-05, 1b-06) étiquetées « Population non ECMO,
    applicabilité indirecte ».
  - Hémoglobine affichée en g/L, avec g/dL entre parenthèses.
  - Aucun objectif chiffré de fibrinogène en 1b-12 (coquille « 1,5 g/dL » de l'ESICM 2021) ;
    volumes et doses de produits du tableau 6 de l'ELSO non affichés.
- Arbre : nouvelle racine « Socle commun » (1a, 1b) ; les fiches 1a sont inchangées.
- Références ajoutées (PubMed, vérifiées le 15/12/2026) : ESICM 2020, ESICM 2021, ELSO 2024,
  PROTECMO 2023. Sections ESICM précisées d'après le texte intégral (numéro de question,
  partie et paragraphe).
- Cas tests : champ `texte_exclut` (chaînes interdites dans le texte affiché) ;
  `tests/socle/cas_1b_*.json` (typique, limite, piège) : 9/9 cas du socle conformes.

## v0.1.0 — 2026-12-15 — Module 1, sous-module 1a : anticoagulation sous ECMO

**Validateur :** Pr Zerhouni Amine (validation écrite « Validé » du tableau étape B, 15/12/2026)

- Contenu clinique (transcription fidèle du tableau validé, sans ajout) : `content/socle/noeuds.json`,
  25 éléments 1a-01 à 1a-25, tous `VALIDÉ` (valide_par « Pr Zerhouni Amine », date 2026-12-15).
  - A. Choix de l'agent (1a-01 à 1a-06) ; B. Suivi et cibles (1a-07 à 1a-16) ; C. TIH (1a-17 à 1a-25).
  - Désaccords affichés côte à côte : cibles de l'HNF ISTH / ELSO (1a-08) avec l'essai RATE 2026 en
    « donnée récente », non intégré aux recommandations ; antithrombine ISTH / ELSO (1a-15).
  - Aucune dose d'ITD ni bolus d'HNF affiché (1a-05).
- Arbre de navigation par thème (agent, suivi, TIH) : un écran = une ligne validée ; aucune logique
  clinique ajoutée.
- Calculateurs (`content/socle/calculateurs.json`) : score 4T (Lo 2006 ; usage recommandé par ASH 2018,
  2.1), catégories 0–3 / 4–5 / 6–8 renvoyant aux fiches 1a-19, 1a-20, 1a-21 ; conversions d'HNF
  UI/h → UI/kg/h et UI/h → mL/h, purement arithmétiques, sans interprétation.
- Références (`content/references.json`, métadonnées PubMed vérifiées le 15/12/2026) : ELSO 2021,
  ISTH 2023 (corrigendum 2025), ASH 2018, Lo 2006, RATE 2026.
- Moteur : entrées « entier » (refus d'une saisie décimale dans un item de score) ; calculateurs
  « arithmétique » (seule exception admise à la règle « aucune donnée sans source », sans plage
  d'interprétation, contrôlée par `scripts/verifier.js`).
- Avertissement de premier lancement mis à jour (réaffiché une fois).
- Étape D : `tests/socle/` — 3 cas (typique, limite, piège) + 3 cas complémentaires : 6/6 conformes.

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
