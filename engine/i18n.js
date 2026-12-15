/*
 * TECAR — engine/i18n.js
 * Chaînes d'interface FR/EN. Aucun contenu clinique : le contenu clinique
 * bilingue est porté par les champs *_fr / *_en des fichiers /content.
 */
(function (root, factory) {
  var m = factory();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (root.TECAR = root.TECAR || {}).i18n = m;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CHAINES = {
    fr: {
      app_titre: 'TECAR',
      app_sous_titre: 'Thérapies extracorporelles en réanimation et anesthésie',
      accueil: 'Accueil',
      modules: 'Modules',
      en_preparation: 'En préparation',
      demo_badge: 'DÉMONSTRATION',
      demo_bandeau: 'Exemple — contenu non clinique. Toutes les données de cet écran sont fictives.',
      retour: 'Retour',
      recommencer: 'Recommencer',
      recommandation: 'Recommandation',
      justification: 'Justification',
      desaccord: 'Désaccord entre sources',
      source: 'Source',
      sources: 'Sources',
      revise_le: 'Révisé le',
      valide_par: 'Validé par',
      niveau_natif: 'Niveau de preuve (natif)',
      type_recommandation_formelle: 'Recommandation formelle',
      type_avis_experts: 'Avis d\'experts',
      type_pratique_courante: 'Pratique courante non référencée',
      grade_eleve: 'GRADE : élevé',
      grade_modere: 'GRADE : modéré',
      grade_faible: 'GRADE : faible',
      grade_tres_faible: 'GRADE : très faible',
      grade_non_grade: 'GRADE : non gradé',
      contenu_masque: 'Contenu non validé : affichage bloqué.',
      calculateurs: 'Calculateurs',
      formule: 'Formule',
      calculer: 'Calculer',
      resultat: 'Résultat',
      plage_validite: 'Plage de validité',
      erreur_manquante: 'Valeur manquante',
      erreur_hors_plage: 'Hors plage de validité',
      erreur_resultat: 'Résultat non calculable',
      erreur_non_entier: 'Valeur entière attendue',
      liens_externes: 'Documents externes (non reproduits dans l\'application)',
      valeurs_entieres: 'valeurs entières',
      arithmetique: 'Conversion arithmétique, sans source clinique ni interprétation',
      aucune_interpretation: 'Aucune interprétation définie pour cette valeur.',
      pied_avertissement: 'Outil d\'aide à la décision et d\'enseignement. Ne remplace pas le jugement clinique.',
      avert_titre: 'Avertissement',
      avert_texte: [
        'TECAR est un outil d\'aide à la décision et d\'enseignement destiné à des médecins réanimateurs et anesthésistes. Il ne remplace en aucun cas le jugement clinique, l\'examen du patient, ni les protocoles de votre établissement.',
        'Chaque recommandation affichée cite sa source, son niveau de preuve et sa date de révision. Les recommandations évoluent : vérifiez la version en vigueur avant toute décision.',
        'Aucune donnée patient n\'est transmise ni enregistrée : les calculs sont effectués localement sur votre appareil et effacés à la fermeture de l\'écran.',
        'Version de développement : seul le contenu validé par le validateur scientifique est affiché ; les modules non encore validés sont signalés « En préparation ».'
      ],
      avert_case: 'J\'ai lu et compris cet avertissement.',
      avert_accepter: 'Accéder à l\'application',
      apropos: 'Avertissement et à propos',
      version: 'Version',
      langue: 'Langue',
      theme: 'Thème clair/sombre',
      hors_ligne_pret: 'Disponible hors ligne',
      traduction_absente: '(texte anglais non disponible, affiché en français)',
      option_choisie: 'Réponse',
      chemin: 'Parcours'
    },
    en: {
      app_titre: 'TECAR',
      app_sous_titre: 'Extracorporeal therapies in critical care and anaesthesia',
      accueil: 'Home',
      modules: 'Modules',
      en_preparation: 'In preparation',
      demo_badge: 'DEMONSTRATION',
      demo_bandeau: 'Example — non-clinical content. All data on this screen are fictitious.',
      retour: 'Back',
      recommencer: 'Restart',
      recommandation: 'Recommendation',
      justification: 'Rationale',
      desaccord: 'Disagreement between sources',
      source: 'Source',
      sources: 'Sources',
      revise_le: 'Reviewed on',
      valide_par: 'Validated by',
      niveau_natif: 'Level of evidence (native)',
      type_recommandation_formelle: 'Formal recommendation',
      type_avis_experts: 'Expert opinion',
      type_pratique_courante: 'Common practice, not referenced',
      grade_eleve: 'GRADE: high',
      grade_modere: 'GRADE: moderate',
      grade_faible: 'GRADE: low',
      grade_tres_faible: 'GRADE: very low',
      grade_non_grade: 'GRADE: not graded',
      contenu_masque: 'Content not validated: display blocked.',
      calculateurs: 'Calculators',
      formule: 'Formula',
      calculer: 'Calculate',
      resultat: 'Result',
      plage_validite: 'Valid range',
      erreur_manquante: 'Missing value',
      erreur_hors_plage: 'Outside valid range',
      erreur_resultat: 'Result cannot be computed',
      erreur_non_entier: 'Whole number expected',
      liens_externes: 'External documents (not reproduced in the app)',
      valeurs_entieres: 'whole numbers',
      arithmetique: 'Arithmetic conversion, no clinical source or interpretation',
      aucune_interpretation: 'No interpretation defined for this value.',
      pied_avertissement: 'Decision-support and teaching tool. Does not replace clinical judgement.',
      avert_titre: 'Disclaimer',
      avert_texte: [
        'TECAR is a decision-support and teaching tool intended for intensivists and anaesthesiologists. It never replaces clinical judgement, bedside assessment or your institution\'s protocols.',
        'Every recommendation shows its source, level of evidence and review date. Guidelines change: check the current version before any decision.',
        'No patient data are transmitted or stored: calculations run locally on your device and are cleared when the screen is closed.',
        'Development version: only content validated by the scientific reviewer is shown; modules not yet validated are marked “In preparation”.'
      ],
      avert_case: 'I have read and understood this disclaimer.',
      avert_accepter: 'Enter the application',
      apropos: 'Disclaimer and about',
      version: 'Version',
      langue: 'Language',
      theme: 'Light/dark theme',
      hors_ligne_pret: 'Available offline',
      traduction_absente: '(English text unavailable, shown in French)',
      option_choisie: 'Answer',
      chemin: 'Path'
    }
  };

  var langue = 'fr';

  function t(cle) {
    var s = CHAINES[langue][cle];
    return s !== undefined ? s : (CHAINES.fr[cle] !== undefined ? CHAINES.fr[cle] : cle);
  }

  /* Lecture d'un champ bilingue : obj[base_fr] / obj[base_en], repli FR signalé. */
  function champ(obj, base) {
    if (!obj) return { texte: '', repli: false };
    var en = obj[base + '_en'], fr = obj[base + '_fr'];
    if (langue === 'en') return en ? { texte: en, repli: false } : { texte: fr || '', repli: !!fr };
    return { texte: fr || '', repli: false };
  }

  return {
    CHAINES: CHAINES,
    t: t,
    champ: champ,
    langues: Object.keys(CHAINES),
    getLangue: function () { return langue; },
    setLangue: function (l) { if (CHAINES[l]) langue = l; }
  };
});
