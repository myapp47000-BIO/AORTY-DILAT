/* ==========================================================================
   Données scientifiques — Battements de l’aorte abdominale (version française)
   Remarque : toutes les valeurs sont éducatives et fondées sur les données
   disponibles (2018-2025).
   ========================================================================== */
window.KH_DATA = (function () {
  "use strict";

  /* ---------- Points d’anatomie interactifs ---------- */
  const anatomy = {
    thoracic: {
      title: "Aorte thoracique descendante",
      text: "Elle passe derrière le cœur, devant les vertèbres thoraciques. Ses battements sont proches de l’œsophage et de l’estomac ; c’est pourquoi certaines personnes ressentent des « battements » au creux de l’estomac ou derrière la poitrine, surtout en position allongée."
    },
    visceral: {
      title: "Aorte abdominale et artères viscérales",
      text: "Après avoir traversé le diaphragme, elle devient l’aorte abdominale. Elle donne naissance aux artères de l’estomac, du foie et de la rate (tronc cœliaque), à l’artère mésentérique supérieure, puis aux deux artères rénales. Toute dilatation à ce niveau peut comprimer l’estomac ou le duodénum."
    },
    infrarenal: {
      title: "Zone sous-rénale — siège habituel de l’anévrisme",
      text: "Plus de 90 % des anévrismes de l’aorte se développent sous le niveau des artères rénales et avant la bifurcation. Le diamètre normal y est de 1,5 à 2,0 cm ; on parle d’anévrisme pathologique à partir de 3,0 cm."
    },
    bifurcation: {
      title: "Bifurcation iliaque",
      text: "Au niveau de la quatrième vertèbre lombaire, l’aorte se divise en deux artères iliaques, droite et gauche. Les anévrismes de cette zone sont moins fréquents mais sont pris en compte lors de la planification du traitement."
    },
    colon: {
      title: "Côlon et gaz",
      text: "Le côlon sigmoïde et le côlon descendant passent devant l’aorte. Les ballonnements augmentent parfois la distance entre la paroi abdominale et l’aorte, mais peuvent aussi jouer le rôle de « caisse de résonance » qui transmet les battements à la peau, donnant une sensation de battements."
    }
  };

  /* ---------- Chronologie ---------- */
  const timeline = [
    {
      year: "1550 av. J.-C.",
      era: "ancient",
      tag: "Égypte antique",
      title: "Papyrus Ebers : première description d’une tuméfaction battante",
      text: "Le papyrus médical Ebers décrit des tuméfactions battantes du corps ; c’est l’une des plus anciennes mentions écrites de ce que nous appelons aujourd’hui un anévrisme. Les Égyptiens liaient déjà symboliquement et médicalement le pouls à la vie."
    },
    {
      year: "400 av. J.-C.",
      era: "ancient",
      tag: "Hippocrate",
      title: "La « tumeur battante » et la mise en garde contre la chirurgie",
      text: "Hippocrate décrit dans le Corpus hippocratique une tuméfaction battante qu’il rattache à la faiblesse de la paroi du vaisseau, et déconseille de l’ouvrir ou de la cautériser car l’hémorragie est souvent mortelle. Cette mise en garde est restée valable pendant plus de deux mille ans."
    },
    {
      year: "130-200 apr. J.-C.",
      era: "ancient",
      tag: "Galien",
      title: "Le terme « anévrisme » (aneurysm)",
      text: "Galien tire le mot du grec ἀνεύρυσμα, « dilatation », décrit la dilatation vasculaire et la relie à la faiblesse de la paroi. Ce terme est à l’origine de la dénomination médicale moderne."
    },
    {
      year: "250 apr. J.-C.",
      era: "ancient",
      tag: "Antyllus",
      title: "Première description de la ligature chirurgicale",
      text: "On attribue à Antyllus la description de la ligature du vaisseau au-dessus de la dilatation et de l’exérèse du sac, un principe chirurgical toujours appliqué aujourd’hui en chirurgie ouverte."
    },
    {
      year: "854-925",
      era: "islamic",
      tag: "Al-Razi (Rhazès)",
      title: "« Al-Hawi » : palpitations et tumeurs battantes",
      text: "Al-Razi traite dans le « Kitab al-Hawi » des palpitations et des types de pouls, distingue ce qui bat spontanément des tumeurs battantes, et relie l’intensité du pouls à l’état du corps et à sa chaleur. Les médecins arabes employaient les termes « khabat » et « khafaqan » pour décrire les battements perçus par le malade."
    },
    {
      year: "936-1013",
      era: "islamic",
      tag: "Al-Zahrawi (Abulcasis)",
      title: "« Al-Tasrif » : cautérisation et ligature",
      text: "Al-Zahrawi décrit dans le « Al-Tasrif li-man ‘ajaza ‘an al-ta’lif » le traitement des tumeurs battantes par cautérisation et ligature, signale le risque d’hémorragie et les distingue de l’abcès et de l’hématome. Son texte compte parmi les premiers traités chirurgicaux méthodiques sur le sujet."
    },
    {
      year: "980-1037",
      era: "islamic",
      tag: "Avicenne (Ibn Sina)",
      title: "« Le Canon » : mise en garde contre l’incision d’une tumeur battante",
      text: "Avicenne consacre dans le « Canon de la médecine » des chapitres au pouls et aux tumeurs, considère la tumeur battante comme un signe de dilatation vasculaire et déconseille de l’inciser ou de la comprimer car cela peut provoquer une hémorragie mortelle. Il relie aussi le pouls à l’état psychique, au sommeil et à l’alimentation, des observations proches de notre compréhension moderne de l’interaction entre le système nerveux et le cœur."
    },
    {
      year: "1543",
      era: "modern",
      tag: "Vésale",
      title: "Anatomie précise de l’aorte",
      text: "Vésale redessine avec précision l’aorte et ses branches dans le « De humani corporis fabrica », préparant la compréhension du lien entre la localisation de l’anévrisme et les symptômes de compression des organes voisins."
    },
    {
      year: "1817",
      era: "modern",
      tag: "Astley Cooper",
      title: "Ligature de l’aorte abdominale",
      text: "Sir Astley Cooper réalise la première ligature chirurgicale de l’aorte abdominale ; malgré le décès du patient, il démontre la possibilité d’accéder à l’artère et pose l’idée de « ralentir le débit sanguin » pour protéger l’anévrisme."
    },
    {
      year: "1923",
      era: "modern",
      tag: "Matas",
      title: "Réparation endo-anévrismale du sac",
      text: "Rudolph Matas met au point la technique d’« endoaneurysmorrhaphie » par suture du sac de l’intérieur, ce qui réduit sensiblement l’hémorragie et la mortalité."
    },
    {
      year: "1951",
      era: "modern",
      tag: "Dubost",
      title: "Premier remplacement réussi de l’aorte",
      text: "Charles Dubost réalise la première résection réussie d’un anévrisme de l’aorte abdominale avec remplacement par une greffe humaine conservée : un tournant qui a sauvé des millions de patients."
    },
    {
      year: "1953",
      era: "modern",
      tag: "Voorhees",
      title: "La prothèse en Dacron",
      text: "Arthur Voorhees met au point un tube tissé en Vinyon/Dacron, rendant le remplacement artificiel possible, sûr et moins coûteux ; il reste à la base des prothèses utilisées aujourd’hui."
    },
    {
      year: "1991",
      era: "modern",
      tag: "Parodi et Volodos",
      title: "Premier traitement endovasculaire (EVAR)",
      text: "Juan Parodi et Nikolai Volodos réalisent la première réparation d’un anévrisme de l’aorte par cathétérisme avec une endoprothèse, transformant une chirurgie lourde en une intervention moins invasive."
    },
    {
      year: "1999-2005",
      era: "modern",
      tag: "Essais EVAR",
      title: "Comparaison EVAR / chirurgie ouverte",
      text: "Les essais EVAR-1, DREAM et OVER ont montré une mortalité précoce plus faible avec EVAR, mais aussi un besoin plus important de réinterventions à long terme. La décision est donc devenue individuelle, selon l’âge, l’anatomie et les risques."
    },
    {
      year: "2009",
      era: "modern",
      tag: "Royaume-Uni",
      title: "Programme national de dépistage par échographie",
      text: "Le NHS lance un dépistage échographique de tous les hommes de 65 ans : la mortalité par rupture baisse nettement et le dépistage devient un modèle mondial de détection précoce."
    },
    {
      year: "2018-2024",
      era: "modern",
      tag: "Recommandations actuelles",
      title: "Recommandations ACC/AHA et ESVS",
      text: "Les recommandations préconisent le dépistage des hommes de 65 à 75 ans ayant fumé au moins une fois, une surveillance échographique du diamètre tous les 3 ans (3,0-3,9 cm) ou annuelle (4,0-4,9 cm), et une intervention à 5,5 cm chez l’homme et 5,0 cm chez la femme, avec le contrôle de la tension et l’arrêt du tabac comme deux mesures prioritaires."
    }
  ];

  /* ---------- Marqueurs biologiques et examens ---------- */
  const biomarkers = [
    {
      name: "Échographie (ultrasons)",
      sample: "Imagerie",
      role: "Examen de référence pour le dépistage et la surveillance",
      status: "routine",
      note: "Sensibilité d’environ 95 à 100 % pour les anévrismes de 3 cm ou plus, sans irradiation et à faible coût. Dépend de l’expérience de l’opérateur et de l’obésité abdominale."
    },
    {
      name: "Angioscanner (CTA)",
      sample: "Imagerie",
      role: "Confirmation, mesure précise, planification EVAR et détection de rupture",
      status: "routine",
      note: "Précise le diamètre maximal, la présence de thrombus mural, une fuite, une dilatation iliaque associée et l’anatomie adaptée à l’endoprothèse. Nécessite une bonne fonction rénale."
    },
    {
      name: "Angio-IRM (MRA)",
      sample: "Imagerie",
      role: "Alternative en cas d’allergie à l’iode ou d’insuffisance rénale",
      status: "adjunct",
      note: "Précise pour mesurer le diamètre sans irradiation, mais plus longue, plus coûteuse et moins disponible en urgence ; évitée chez certains patients porteurs de dispositifs implantés."
    },
    {
      name: "D-dimères",
      sample: "Sang",
      role: "Écarter la dissection/l’embolie, ne diagnostique pas l’anévrisme",
      status: "adjunct",
      note: "Élevés en cas de rupture ou de dissection mais non spécifiques. Un taux normal avec une douleur brutale rend la dissection moins probable, sans éliminer l’anévrisme."
    },
    {
      name: "CRP ultrasensible (hs-CRP)",
      sample: "Sang",
      role: "Marqueur d’inflammation de la paroi vasculaire et d’activité de la maladie",
      status: "research",
      note: "Associée à la vitesse de croissance dans les études observationnelles, mais inadaptée au dépistage individuel et à la fixation de la date opératoire."
    },
    {
      name: "IL-6 (interleukine-6)",
      sample: "Sang",
      role: "Inflammation systémique et pronostic des complications",
      status: "research",
      note: "Augmentée dans les gros anévrismes et en cas de rupture ; étudiée comme marqueur d’appoint pour la surveillance, sans usage clinique courant."
    },
    {
      name: "MMP-2 et MMP-9 (métalloprotéases matricielles)",
      sample: "Sang/tissu",
      role: "Dégradation de l’élastine et faiblesse de la paroi aortique",
      status: "research",
      note: "Axe central de la physiopathologie de la dilatation ; leurs taux augmentent dans l’anévrisme et la rupture, mais la variabilité individuelle empêche leur usage comme test diagnostique."
    },
    {
      name: "TIMP-1 et ostéopontine",
      sample: "Sang",
      role: "Déséquilibre du remodelage pariétal",
      status: "research",
      note: "Marqueurs de recherche prometteurs pour la vitesse de croissance, pas encore entrés en pratique clinique."
    },
    {
      name: "miRNA-21 / miRNA-29b",
      sample: "Sang",
      role: "Signatures moléculaires fines (biopsie liquide)",
      status: "research",
      note: "Étudiés comme marqueurs précoces d’anévrisme ; pourraient permettre un jour une simple prise de sang, mais restent aujourd’hui au stade de la recherche."
    },
    {
      name: "Créatinine / DFG estimé (eGFR)",
      sample: "Sang",
      role: "Fonction rénale avant produit de contraste et après chirurgie",
      status: "routine",
      note: "Indispensable avant un scanner et avant EVAR ; influence le choix du type d’intervention et la posologie des médicaments."
    },
    {
      name: "Troponine et BNP",
      sample: "Sang",
      role: "Évaluation du cœur associé",
      status: "adjunct",
      note: "La maladie coronarienne et l’insuffisance cardiaque sont fréquentes avec l’anévrisme ; leur évaluation détermine l’aptitude du patient à la chirurgie."
    },
    {
      name: "Lactates, déficit en bases et hémoglobine",
      sample: "Sang",
      role: "Rupture et hémorragie aiguë",
      status: "routine",
      note: "Aux urgences : lactates élevés, acidose et baisse de l’hémoglobine confirment une hémorragie rétropéritonéale et guident la réanimation."
    },
    {
      name: "Lipase et amylase",
      sample: "Sang",
      role: "Écarter une pancréatite",
      status: "adjunct",
      note: "Une douleur épigastrique irradiant vers le dos peut être pancréatique ; le diagnostic différentiel est important avant de retenir un anévrisme."
    },
    {
      name: "Analyse d’urine",
      sample: "Urine",
      role: "Écarter un calcul et une infection urinaires",
      status: "adjunct",
      note: "Une douleur lombaire avec du sang dans les urines peut être un calcul, pas un anévrisme ; un examen simple évite une imagerie inutile."
    }
  ];

  /* ---------- Quiz ---------- */
  const quiz = [
    {
      q: "À partir de quel diamètre parle-t-on d’anévrisme pathologique de l’aorte abdominale ?",
      opts: ["2,0 cm ou plus", "2,5 cm ou plus", "3,0 cm ou plus", "4,0 cm ou plus"],
      a: 2,
      exp: "On parle d’anévrisme lorsque le diamètre sous-rénal atteint 3,0 cm ou plus (ou dépasse de plus de 50 % le diamètre normal attendu). Le diamètre normal est de 1,5 à 2,0 cm."
    },
    {
      q: "Quel examen est la référence pour la détection précoce d’un anévrisme de l’aorte ?",
      opts: ["L’électrocardiogramme", "L’échographie abdominale", "La radiographie simple", "Le dosage des D-dimères"],
      a: 1,
      exp: "L’échographie est l’examen de première intention pour le dépistage et la surveillance : rapide, sans irradiation et très sensible pour les anévrismes de 3 cm ou plus. La radiographie simple ne voit que les calcifications et n’est pas retenue pour le dépistage."
    },
    {
      q: "Homme de 70 ans, fumeur, qui ressent une masse battante dans l’abdomen avec une douleur dorsale nouvelle. Quelle est la conduite la plus adaptée ?",
      opts: ["Surveiller les symptômes pendant deux semaines", "Prescrire un antidouleur et un anti-gaz", "Évaluation médicale urgente aujourd’hui", "Commencer des exercices abdominaux intensifs"],
      a: 2,
      exp: "Une douleur nouvelle avec une masse battante chez un fumeur âgé impose une évaluation urgente pour écarter un anévrisme rompu ou en expansion rapide. La rupture peut se manifester par une douleur puis une chute brutale de la tension."
    },
    {
      q: "Quelle est la mesure non chirurgicale la plus importante pour ralentir la croissance de l’anévrisme ?",
      opts: ["L’arrêt du tabac", "Des antibiotiques préventifs", "Des anti-inflammatoires au quotidien", "Le repos complet au lit"],
      a: 0,
      exp: "Le tabac est le facteur de risque le plus puissant de croissance et de rupture. L’arrêt ralentit la croissance et réduit la mortalité ; c’est la première mesure avec le contrôle de la tension."
    },
    {
      q: "Quel groupe est invité à faire une échographie de dépistage une fois ?",
      opts: ["Toutes les femmes de plus de 40 ans", "Les hommes de 65 à 75 ans ayant fumé au moins une fois", "Toute personne ayant des gaz fréquents", "Les enfants asthmatiques"],
      a: 1,
      exp: "L’USPSTF recommande le dépistage des hommes de 65 à 75 ans ayant fumé au moins une fois (grade B) ; la SVS recommande aussi celui des femmes fumeuses ou ayant des antécédents familiaux."
    },
    {
      q: "Quand une intervention chirurgicale ou une endoprothèse est-elle généralement conseillée chez l’homme ?",
      opts: ["À 3,5 cm", "À 4,5 cm", "À 5,5 cm ou en cas de croissance rapide", "Toujours dès le diagnostic"],
      a: 2,
      exp: "Le seuil habituel est de 5,5 cm chez l’homme et 5,0 cm chez la femme, ou une croissance supérieure à 1 cm par an, ou l’apparition de symptômes. La décision est individuelle selon l’âge, les risques et l’anatomie."
    },
    {
      q: "Quel médicament a démontré dans les essais qu’il ralentit de façon certaine la croissance de l’anévrisme ?",
      opts: ["Les bêtabloquants", "La doxycycline", "Les statines", "Aucun médicament à ce jour"],
      a: 3,
      exp: "Aucun médicament n’a démontré dans des essais randomisés qu’il arrête la croissance ou prévient la rupture. Les statines sont utiles pour le cœur et les vaisseaux et pourraient être associées à une croissance plus lente dans des études observationnelles, mais elles ne sont pas un traitement établi de l’anévrisme."
    },
    {
      q: "Quel signe est un drapeau rouge imposant les secours immédiatement ?",
      opts: ["Des battements calmes plus nets uniquement en position allongée", "Une douleur abdominale brutale intense avec sueurs et pâleur", "Des gargouillis après un repas gras", "Des gaz qui s’améliorent après la selle"],
      a: 1,
      exp: "Douleur brutale intense + sueurs froides/pâleur/vertige = suspicion de rupture ou de dissection vasculaire, urgence absolue. Des battements calmes modifiés par la position sont le plus souvent bénins."
    },
    {
      q: "Quel est l’intérêt principal de l’activité physique et de la réadaptation dans ce cas ?",
      opts: ["Réduire le diamètre de l’aorte", "Faire fondre le caillot à l’intérieur du sac", "Améliorer la condition cardiorespiratoire et réduire les efforts brutaux et le risque global", "Supprimer le besoin de chirurgie"],
      a: 2,
      exp: "L’exercice ne réduit pas l’anévrisme, mais améliore la tension, la condition physique et l’équilibre et diminue le stress cardiovasculaire, en évitant de porter des charges lourdes et de bloquer la respiration (manœuvre de Valsalva)."
    },
    {
      q: "Quelle position aide le mieux à atténuer la sensation de battements au coucher ?",
      opts: ["S’allonger sur le ventre", "S’allonger sur le côté gauche avec un coussin entre les genoux", "Dormir assis toute la nuit", "Surélever les jambes au-dessus de la tête"],
      a: 1,
      exp: "Le côté gauche réduit la pression directe sur l’aorte et atténue la transmission des battements ; un coussin léger entre les genoux soulage le bassin. Surélever légèrement la tête aide aussi en cas de reflux."
    }
  ];

  return { anatomy, timeline, biomarkers, quiz };
})();
