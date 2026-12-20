/* ==========================================================================
   الخباط — نصوص الواجهة الديناميكية (عربي / فرنسي)
   ========================================================================== */
(function () {
  "use strict";

  const ar = {
    themeDark: "الوضع الليلي",
    themeLight: "الوضع النهاري",
    itemsSep: "، ",

    bioStatusRoutine: "روتيني",
    bioStatusAdjunct: "مساعد",
    bioStatusResearch: "بحثي",
    bioEmpty: "لا توجد نتائج.",

    triageNone: '<h4>لم تختر أي عَرَض</h4><p>إذا كان لديك إحساس بنبض في البطن وتريد الاطمئنان، فابدأ بمراجعة طبيب عام أو باطني. وإذا ظهرت أعراض جديدة لاحقاً، أعد التقييم.</p>',
    triageRed: '<h4>⚠ توجيه عاجل — اتصل بالإسعاف</h4><p>اخترت علامة أو أكثر تستوجب تقييماً فورياً: <b>{items}</b>. لا تنتظر ولا تقود بنفسك.</p><div class="triage-actions"><a class="btn btn-danger btn-sm" href="tel:14">اتصل بالإسعاف</a><a class="btn btn-ghost btn-sm" href="#emergency">اقرأ إرشادات الطوارئ</a></div>',
    triageAmber: '<h4>يُنصح بمراجعة طبيب خلال أيام</h4><p>لديك: <b>{items}</b>. هذه علامات لا تعني بالضرورة تمدداً، لكنها تستحق فحصاً سريرياً وربما سوناراً للبطن. اطلب موعداً قريباً، وأسرع فوراً إذا ظهر ألم شديد أو دوخة.</p><div class="triage-actions"><a class="btn btn-primary btn-sm" href="#diagnosis">كيف يتم التشخيص؟</a><a class="btn btn-ghost btn-sm" href="#measure">قيّم عوامل الخطر</a></div>',
    triageGreen: '<h4>الاحتمال الأكبر حميد</h4><p>الأعراض التي اخترتها (<b>{items}</b>) تتوافق غالباً مع نبض طبيعي أو غازات أو توتر. جرّب: وجبة عشاء خفيفة، النوم على الجانب الأيسر، وتنفّساً بطيئاً. راجع الطبيب إذا تغيّر نمط الإحساس أو ظهر ألم.</p><div class="triage-actions"><a class="btn btn-primary btn-sm" href="#daily">خطة يومية</a><a class="btn btn-ghost btn-sm" href="#measure">مقياس القطر</a></div>',

    diaNormalTitle: "قطر طبيعي",
    diaNormalBody: "القطر أقل من 3.0 سم، أي ضمن المدى الطبيعي (1.5-2.0 سم تقريباً). لا حاجة لمتابعة روتينية بالسونار، إلا إذا ظهرت أعراض أو أوصى طبيبك بغير ذلك.",
    diaNormalExtra: "حافظ على ضغط طبيعي، نشاط بدني، وإقلاع عن التدخين.",
    diaSmallTitle: "تمدد صغير (3.0-3.9 سم)",
    diaSmallBody: "يُنصح بسونار متابعة كل 3 سنوات. أهم ما يمكن فعله الآن هو ضبط الضغط والإقلاع عن التدخين، فهما يبطئان النمو.",
    diaSmallExtra: "راجع عوامل الخطر في الأداة المجاورة.",
    diaMediumTitle: "تمدد متوسط (4.0-4.9 سم)",
    diaMediumBody: "متابعة سنوية بالسونار، مع تقييم القلب والكلى والأدوية. ناقش مع طبيبك علامات الإنذار وخطط الطوارئ.",
    diaMediumExtra: "احمل بطاقة طبية دوّن فيها القطر وتاريخ آخر تصوير.",
    diaLargeTitle: "تمدد كبير (5.0-{max} سم)",
    diaLargeBody: "متابعة كل 6 أشهر وإحالة إلى جراح أوعية للتقييم المسبق. قد يُناقش التدخل قبل بلوغ العتبة إذا كان النمو سريعاً أو ظهرت أعراض.",
    diaLargeExtra: "تجنّب رفع الأثقال وحبس النفس، وأبلغ الطبيب فوراً عن أي ألم جديد.",
    diaRepairTitle: "بلغت عتبة التدخل ({thr} سم {sex})",
    diaRepairBody: "يُنصح بإحالة لتقييم التدخل: دعامة داخل الأوعية (EVAR) أو جراحة مفتوحة، بحسب التشريح والعمر والمخاطر. النمو السريع (أكثر من 1 سم/سنة) أو الأعراض تستدعي تقييماً عاجلاً حتى دون هذه العتبة.",
    diaRepairExtra: "لا تؤجّل الموعد، واطلب تقييماً عاجلاً عند أي ألم بطن أو ظهر.",
    diaMale: "للرجال",
    diaFemale: "للنساء",

    gMissingTitle: "بيانات ناقصة",
    gMissingBody: "أدخل القياسين مع تاريخيهما.",
    gBadDatesTitle: "التاريخان غير صحيحين",
    gBadDatesBody: "يجب أن يكون تاريخ القياس الثاني بعد الأول.",
    gShortTitle: "الفترة قصيرة جداً",
    gShortBody: "القياسات المتقاربة (أقل من شهر) لا تعطي معدل نمو موثوقاً. أعد القياس بعد 3-6 أشهر.",
    gNegativeTitle: "القياس الثاني أصغر",
    gNegativeBody: "قد يكون اختلافاً في طريقة القياس أو الفاحص. راجع التقريرين مع طبيبك قبل الاستنتاج.",
    gFastTitle: "نمو سريع: {rate} مم/سنة",
    gFastBody: "النمو أكبر من 1 سم سنوياً يستدعي تقييماً عاجلاً لدى جراح الأوعية، حتى لو كان القطر أقل من عتبة التدخل.",
    gMidTitle: "نمو متوسط: {rate} مم/سنة",
    gMidBody: "أسرع من المتوسط (~2-3 مم/سنة). راجع الطبيب لمناقشة تقصير فاصل المتابعة وضبط عوامل الخطر.",
    gSlowTitle: "نمو بطيء: {rate} مم/سنة",
    gSlowBody: "ضمن المدى المعتاد. استمر في المتابعة حسب جدول القطر وضبط الضغط والتدخين.",

    riskNone: "لم يتم اختيار أي عامل بعد.",
    riskLowTitle: "عوامل خطر منخفضة",
    riskLowBody: "احتمال أن يكون النبض وعائياً منخفض، لكن الفحص بالسونار يبقى الطريقة الوحيدة للتأكد عند وجود أعراض.",
    riskMidTitle: "عوامل خطر متوسطة",
    riskMidBody: "ناقش مع طبيبك إجراء سونار للبطن، خصوصاً إذا كان العمر 65 سنة أو أكثر أو كنت مدخّناً سابقاً. لا تنتظر الأعراض.",
    riskHighTitle: "عوامل خطر مرتفعة",
    riskHighBody: "يُستحسن طلب سونار أبهر بطني وتقييم طبي. إذا كان لديك ألم جديد في البطن أو الظهر، فاذهب إلى الطوارئ اليوم.",
    riskScore: "النقاط: {score}",

    breathInhale: "شهيق",
    breathHold: "احبس",
    breathExhale: "زفير",
    breathStart: "ابدأ",
    breathStop: "إيقاف",
    breathPressStart: "اضغط «ابدأ»",

    diaryEmpty: "لا توجد سجلات بعد. أضف أول ملاحظة لتتابع نمط الأعراض.",
    diaryDelete: "حذف السجل",
    diarySaved: "تم حفظ السجل على جهازك.",
    diaryClearConfirm: "هل تريد مسح كل السجلات؟ لا يمكن التراجع.",
    diaryCleared: "تم مسح السجلات.",
    diaryExportEmpty: "لا توجد سجلات للتصدير.",
    diaryExported: "تم تصدير الملف.",
    diaryHeaders: ["التاريخ", "الوقت", "الشدة", "الوضعية", "المحفّز", "ملاحظة"],

    erSaved: "تم حفظ بطاقة الطوارئ على جهازك.",

    quizCorrect: "الإجابة الصحيحة: ",
    quizScore: "نتيجتك: {score} من {total} ({pct}%) — {msg}",
    quizExcellent: "ممتاز! معرفتك قوية.",
    quizGood: "جيد، راجع الأسئلة التي أخطأت فيها.",
    quizLow: "يستحق الأمر مراجعة الأقسام الأساسية بهدوء.",

    installHint: "لتثبيت التطبيق على هاتفك: افتح قائمة المتصفح ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».",
    installIos: "على iPhone/iPad: اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».",
    installDone: "تم تثبيت التطبيق على جهازك.",
    installedAlready: "التطبيق مثبّت بالفعل على جهازك.",
    shareTitle: "الخباط ونبض الأبهر البطني",
    shareText: "دليل تفاعلي عربي لكبار السن عن نبض الأبهر البطني وتمدد الأبهر: تقييم، أدوات، وقاية، وإرشادات طوارئ.",
    shareCopied: "تم نسخ رابط التطبيق. أرسله لمن تحب.",
    shareFailed: "تعذّر نسخ الرابط. انسخه من شريط العنوان.",
    shareError: "لم تكتمل المشاركة. حاول مرة أخرى."
  };

  const fr = {
    themeDark: "Mode nuit",
    themeLight: "Mode clair",
    itemsSep: ", ",

    bioStatusRoutine: "Routinier",
    bioStatusAdjunct: "Complémentaire",
    bioStatusResearch: "Recherche",
    bioEmpty: "Aucun résultat.",

    triageNone: '<h4>Vous n’avez coché aucun symptôme</h4><p>Si vous ressentez des battements dans l’abdomen et souhaitez être rassuré, commencez par consulter un médecin généraliste ou un interniste. Si de nouveaux symptômes apparaissent, refaites l’évaluation.</p>',
    triageRed: '<h4>⚠ Orientation urgente — appelez les secours</h4><p>Vous avez coché un ou plusieurs signes qui imposent une évaluation immédiate : <b>{items}</b>. N’attendez pas et ne conduisez pas vous-même.</p><div class="triage-actions"><a class="btn btn-danger btn-sm" href="tel:112">Appeler les secours (112)</a><a class="btn btn-ghost btn-sm" href="#emergency">Lire les consignes d’urgence</a></div>',
    triageAmber: '<h4>Un avis médical est conseillé dans les jours qui viennent</h4><p>Vous avez : <b>{items}</b>. Ces signes ne signifient pas forcément un anévrisme, mais ils justifient un examen clinique et peut-être une échographie abdominale. Demandez un rendez-vous proche, et consultez immédiatement en cas de douleur intense ou de vertige.</p><div class="triage-actions"><a class="btn btn-primary btn-sm" href="#diagnosis">Comment se fait le diagnostic ?</a><a class="btn btn-ghost btn-sm" href="#measure">Évaluer les facteurs de risque</a></div>',
    triageGreen: '<h4>L’hypothèse bénigne est la plus probable</h4><p>Les signes que vous avez cochés (<b>{items}</b>) correspondent souvent à un pouls normal, à des gaz ou au stress. Essayez : un dîner léger, le sommeil sur le côté gauche et une respiration lente. Consultez si le ressenti change ou si une douleur apparaît.</p><div class="triage-actions"><a class="btn btn-primary btn-sm" href="#daily">Plan quotidien</a><a class="btn btn-ghost btn-sm" href="#measure">Mesure du diamètre</a></div>',

    diaNormalTitle: "Diamètre normal",
    diaNormalBody: "Le diamètre est inférieur à 3,0 cm, donc dans la norme (environ 1,5 à 2,0 cm). Aucune surveillance échographique systématique n’est nécessaire, sauf symptômes ou avis médical contraire.",
    diaNormalExtra: "Gardez une tension normale, une activité physique régulière et arrêtez le tabac.",
    diaSmallTitle: "Petit anévrisme (3,0-3,9 cm)",
    diaSmallBody: "Une échographie de surveillance tous les 3 ans est recommandée. Le plus utile est de contrôler la tension et d’arrêter de fumer : cela ralentit la croissance.",
    diaSmallExtra: "Consultez les facteurs de risque dans l’outil voisin.",
    diaMediumTitle: "Anévrisme moyen (4,0-4,9 cm)",
    diaMediumBody: "Surveillance échographique annuelle, avec évaluation du cœur, des reins et des médicaments. Discutez avec votre médecin des signes d’alerte et du plan d’urgence.",
    diaMediumExtra: "Gardez une carte médicale mentionnant le diamètre et la date de la dernière imagerie.",
    diaLargeTitle: "Anévrisme large (5,0-{max} cm)",
    diaLargeBody: "Surveillance tous les 6 mois et avis d’un chirurgien vasculaire pour une évaluation préalable. Une intervention peut être discutée avant le seuil si la croissance est rapide ou si des symptômes apparaissent.",
    diaLargeExtra: "Évitez de porter des charges lourdes et de bloquer la respiration ; signalez immédiatement toute nouvelle douleur.",
    diaRepairTitle: "Seuil d’intervention atteint ({thr} cm {sex})",
    diaRepairBody: "Un avis pour une intervention est recommandé : endoprothèse (EVAR) ou chirurgie ouverte, selon l’anatomie, l’âge et les risques. Une croissance rapide (plus de 1 cm/an) ou des symptômes imposent une évaluation urgente, même sous ce seuil.",
    diaRepairExtra: "Ne reportez pas le rendez-vous et demandez un avis urgent en cas de douleur abdominale ou dorsale.",
    diaMale: "chez l’homme",
    diaFemale: "chez la femme",

    gMissingTitle: "Données incomplètes",
    gMissingBody: "Saisissez les deux mesures avec leurs dates.",
    gBadDatesTitle: "Dates incorrectes",
    gBadDatesBody: "La date de la deuxième mesure doit être postérieure à la première.",
    gShortTitle: "Période trop courte",
    gShortBody: "Des mesures trop rapprochées (moins d’un mois) ne donnent pas un taux de croissance fiable. Refaites la mesure après 3 à 6 mois.",
    gNegativeTitle: "La deuxième mesure est plus petite",
    gNegativeBody: "Cela peut venir d’une différence de méthode ou d’opérateur. Revoyez les deux comptes rendus avec votre médecin avant de conclure.",
    gFastTitle: "Croissance rapide : {rate} mm/an",
    gFastBody: "Une croissance supérieure à 1 cm/an justifie un avis urgent d’un chirurgien vasculaire, même si le diamètre reste sous le seuil d’intervention.",
    gMidTitle: "Croissance modérée : {rate} mm/an",
    gMidBody: "Plus rapide que la moyenne (~2-3 mm/an). Voyez votre médecin pour discuter d’un suivi plus rapproché et du contrôle des facteurs de risque.",
    gSlowTitle: "Croissance lente : {rate} mm/an",
    gSlowBody: "Dans la plage habituelle. Poursuivez la surveillance selon le tableau du diamètre et le contrôle de la tension et du tabac.",

    riskNone: "Aucun facteur sélectionné pour l’instant.",
    riskLowTitle: "Facteurs de risque faibles",
    riskLowBody: "La probabilité que ces battements soient vasculaires est faible, mais l’échographie reste le seul moyen de vérifier en cas de symptômes.",
    riskMidTitle: "Facteurs de risque modérés",
    riskMidBody: "Discutez d’une échographie abdominale avec votre médecin, surtout si vous avez 65 ans ou plus ou si vous avez fumé. N’attendez pas les symptômes.",
    riskHighTitle: "Facteurs de risque élevés",
    riskHighBody: "Il est conseillé de demander une échographie de l’aorte abdominale et un avis médical. En cas de nouvelle douleur abdominale ou dorsale, rendez-vous aux urgences aujourd’hui.",
    riskScore: "Score : {score}",

    breathInhale: "Inspirez",
    breathHold: "Retenez",
    breathExhale: "Expirez",
    breathStart: "Démarrer",
    breathStop: "Arrêter",
    breathPressStart: "Appuyez sur « Démarrer »",

    diaryEmpty: "Aucun enregistrement pour l’instant. Ajoutez une première note pour suivre le profil des symptômes.",
    diaryDelete: "Supprimer l’enregistrement",
    diarySaved: "Enregistrement sauvegardé sur votre appareil.",
    diaryClearConfirm: "Voulez-vous effacer tous les enregistrements ? Cette action est irréversible.",
    diaryCleared: "Enregistrements effacés.",
    diaryExportEmpty: "Aucun enregistrement à exporter.",
    diaryExported: "Fichier exporté.",
    diaryHeaders: ["Date", "Heure", "Intensité", "Position", "Déclencheur", "Note"],

    erSaved: "Carte d’urgence sauvegardée sur votre appareil.",

    quizCorrect: "Bonne réponse : ",
    quizScore: "Votre score : {score} sur {total} ({pct} %) — {msg}",
    quizExcellent: "Excellent ! Vos connaissances sont solides.",
    quizGood: "Bien, revoyez les questions manquées.",
    quizLow: "Il vaut la peine de relire tranquillement les sections essentielles.",

    installHint: "Pour installer l’application sur votre téléphone : ouvrez le menu du navigateur puis choisissez « Ajouter à l’écran d’accueil » ou « Installer l’application ».",
    installIos: "Sur iPhone/iPad : touchez le bouton Partager dans Safari puis « Sur l’écran d’accueil ».",
    installDone: "L’application a été installée sur votre appareil.",
    installedAlready: "L’application est déjà installée sur votre appareil.",
    shareTitle: "Battements de l’aorte abdominale — guide interactif",
    shareText: "Guide interactif en français pour les seniors sur les battements de l’aorte abdominale et l’anévrisme : évaluation, outils, prévention et consignes d’urgence.",
    shareCopied: "Lien de l’application copié. Envoyez-le à vos proches.",
    shareFailed: "Impossible de copier le lien. Copiez-le depuis la barre d’adresse.",
    shareError: "Le partage n’a pas abouti. Réessayez."
  };

  const dict = { ar: ar, fr: fr };
  const lang = (document.documentElement.lang || "ar").slice(0, 2) === "fr" ? "fr" : "ar";
  window.KH_LANG = lang;
  window.KH_I18N = dict;
  window.KH_T = function (key, vars) {
    let s = (dict[lang] && dict[lang][key] != null) ? dict[lang][key] : dict.ar[key];
    if (s == null) return key;
    if (vars && typeof s === "string") {
      Object.keys(vars).forEach(k => { s = s.split("{" + k + "}").join(String(vars[k])); });
    }
    return s;
  };
})();
