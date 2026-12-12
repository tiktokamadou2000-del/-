import type {
  CommitmentTier,
  Language,
  StudentNotificationDoc,
} from '../types/firestore';

export const TRANSLATIONS = {
  ar: {
    appTitle: 'مساهمات ثاني الثانوي',
    appSubtitleBrand: 'شباب الهمة',
    loginTagline:
      'نظام آمن وموثوق لمتابعة المساهمات الأسبوعية للفصل الدراسي بالفرنك الأفريقي (FCFA)',
    chooseLanguageLabel: 'اختر لغتك المفضلة:',
    arabic: 'العربية',
    french: 'Français',
    feature1: 'حساب شخصي لكل طالب يمنع التكرار ويعزل بياناتك تماماً عن الآخرين.',
    feature2: 'صلاحيات مالية محمية للمشرف فقط مع تحديث فوري لإجمالي الفصل.',
    signInGoogle: 'تسجيل الدخول بحساب Google',
    signingIn: 'جاري تسجيل الدخول...',
    loginFooterNote: 'يدخل الطلاب عبر حساب Google لضمان أمان البيانات.',
    installAppTitle: 'تثبيت سريع على الآيفون (iOS Safari)',
    installAppBtn: 'إضافة للشاشة الرئيسية',
    installAndroidBtn: 'تثبيت التطبيق',
    iosGuideTitle: 'التثبيت على الآيفون / الآيباد',
    iosStep1: '1. اضغط على زر «مشاركة» (Share) في شريط سفاري السفلي.',
    iosStep2: '2. مرر للأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).',
    iosStep3: '3. اضغط «إضافة» ليظهر التطبيق بأيقونة «شباب الهمة» على شاشتك.',
    close: 'إغلاق',
    offlineBanner: 'وضع عدم الاتصال — يتم عرض البيانات المحفوظة مؤقتاً.',
    loadingAccount: 'جاري التحقق من حسابك...',
    authErrorGeneric: 'تعذر تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.',
    authUnauthorizedDomain:
      'هذا النطاق غير مضاف في إعدادات النطاقات المصرح بها في Firebase Auth.',
    adminNoticeTitle: 'هذا الحساب مخصص للمشرف',
    adminNoticeBody:
      'هذه البوابة مخصصة للطلاب فقط. تتم إدارة السجل المالي والأسابيع من خلال تطبيق الأندرويد الخاص بالمشرف.',
    signOut: 'تسجيل الخروج',
    registerTitle: 'إنشاء حساب طالب جديد',
    registerSubtitle:
      'أدخل اسمك بالكامل لمرة واحدة لتسجيل حسابك، وعند تشابه الأسماء يُضاف رقم مميز تلقائياً (٢، ٣).',
    fullNameLabel: 'الاسم بالكامل',
    fullNamePlaceholder: 'مثال: محمد أمين باه',
    nameHelperPrefix: 'أدخل الاسم واللقب بالكامل (كلمتان على الأقل · من 5 إلى 100 حرف).',
    wordsLabel: 'الكلمات',
    charsLabel: 'الأحرف',
    nameErrorShort: 'يجب أن يكون الاسم 5 أحرف على الأقل.',
    nameErrorLong: 'يجب ألا يتجاوز الاسم 100 حرف.',
    nameErrorWords: 'يرجى إدخال الاسم واللقب (كلمتين على الأقل).',
    nameErrorExhausted: 'هذا الاسم محجوز بالكامل حالياً، يرجى إضافة اسم ثالث.',
    nameErrorSave: 'حدث خطأ أثناء حفظ البيانات. يرجى المحاولة مجدداً.',
    nameErrorServerVerify:
      'لم يتم تأكيد حفظ الحساب على الخادم. تأكد من الاتصال بالإنترنت ومن صلاحيات قاعدة البيانات ثم أعد المحاولة.',
    createAccountBtn: 'إنشاء الحساب والمتابعة',
    creatingAccount: 'جاري إنشاء الحساب...',
    disabledTitle: 'تم إيقاف الحساب مؤقتاً',
    disabledBody:
      'حالة حسابك الحالية معطلة من قبل المشرف. يمكنك إعادة التحقق من الحالة أو التواصل مع مشرف الفصل.',
    recheckStatusBtn: 'إعادة التحقق من الحالة',
    checkingStatus: 'جاري التحقق...',
    welcomePrefix: 'مرحباً بك',
    tierNew: 'طالب جديد',
    tierHigh: 'ملتزم',
    tierMedium: 'متوسط',
    tierLow: 'يحتاج متابعة',
    classTotalLabel: 'إجمالي ما جمعه الفصل',
    currencyUnit: 'فرنك (FCFA)',
    currencyShort: 'FCFA',
    classSummaryDefaultName: 'صندوق الفصل الدراسي',
    weeklyAmountLabel: 'المبلغ الأسبوعي الافتراضي',
    statTotalContributed: 'إجمالي مساهماتك',
    statContributedWeeks: 'مرات المساهمة',
    statMissedWeeks: 'لم تساهم',
    filterAll: 'كل الأسابيع',
    filterContributed: 'ساهم',
    filterMissed: 'لم يساهم',
    statusContributed: 'ساهم',
    statusMissed: 'غير مساهم',
    noWeeksTitle: 'لا توجد أسابيع مسجلة في حسابك بعد',
    noWeeksBody:
      'ستظهر هنا تفاصيل كل أسبوع والمبلغ الذي ساهمت به بمجرد تسجيله من قبل المشرف.',
    noFilteredWeeks: 'لا توجد أسابيع مطابقة للتصنيف المحدد.',
    notificationsTitle: 'التنبيهات',
    markAllRead: 'تحديد الكل كمقروء',
    markingRead: 'جاري التحديث...',
    noNotificationsTitle: 'لا توجد تنبيهات حالياً',
    noNotificationsBody: 'ستصلك هنا إشعارات حالة التزامك والأسابيع المسجلة.',
    notifReadBadge: 'مقروء',
    notifUnreadBadge: 'جديد',
    lightMode: 'الوضع النهاري',
    darkMode: 'الوضع الليلي',
  },
  fr: {
    appTitle: 'Contributions 2nde',
    appSubtitleBrand: 'Jeunesse de la Détermination',
    loginTagline:
      'Système fiable et sécurisé pour suivre les cotisations hebdomadaires de la classe en Franc CFA (FCFA)',
    chooseLanguageLabel: 'Choisissez votre langue :',
    arabic: 'العربية',
    french: 'Français',
    feature1:
      'Compte personnel unique par élève, protégeant vos données et évitant les doublons.',
    feature2:
      'Gestion financière réservée au superviseur avec mise à jour instantanée du solde.',
    signInGoogle: 'Se connecter avec Google',
    signingIn: 'Connexion en cours...',
    loginFooterNote:
      'Les élèves se connectent avec Google pour garantir la sécurité des données.',
    installAppTitle: 'Installation rapide sur iPhone (iOS Safari)',
    installAppBtn: "Ajouter à l'écran d'accueil",
    installAndroidBtn: "Installer l'application",
    iosGuideTitle: 'Installer sur iPhone / iPad',
    iosStep1: '1. Appuyez sur le bouton « Partager » dans la barre Safari.',
    iosStep2: "2. Faites défiler et choisissez « Sur l'écran d'accueil ».",
    iosStep3: '3. Appuyez sur « Ajouter » pour placer l’icône sur votre écran.',
    close: 'Fermer',
    offlineBanner: 'Mode hors ligne — Affichage des données en cache.',
    loadingAccount: 'Vérification de votre compte...',
    authErrorGeneric: 'Impossible de se connecter avec Google. Veuillez réessayer.',
    authUnauthorizedDomain:
      "Ce domaine n'est pas encore autorisé dans la console Firebase Auth.",
    adminNoticeTitle: 'Compte réservé au superviseur',
    adminNoticeBody:
      "Ce portail est réservé uniquement aux élèves. La gestion du registre s'effectue via l'application Android du superviseur.",
    signOut: 'Se déconnecter',
    registerTitle: 'Créer un compte élève',
    registerSubtitle:
      "Entrez votre nom complet une seule fois. En cas d'homonymie, un numéro distinctif est ajouté automatiquement (2, 3).",
    fullNameLabel: 'Nom complet',
    fullNamePlaceholder: 'Ex : Mohamed Amine Bah',
    nameHelperPrefix: 'Entrez votre prénom et nom (2 mots minimum · 5 à 100 caractères).',
    wordsLabel: 'Mots',
    charsLabel: 'Caractères',
    nameErrorShort: 'Le nom doit contenir au moins 5 caractères.',
    nameErrorLong: 'Le nom ne doit pas dépasser 100 caractères.',
    nameErrorWords: 'Veuillez saisir au moins deux mots (prénom et nom).',
    nameErrorExhausted:
      'Ce nom est déjà entièrement réservé. Veuillez ajouter un troisième nom.',
    nameErrorSave: "Erreur lors de l'enregistrement. Veuillez réessayer.",
    nameErrorServerVerify:
      "L'enregistrement n'a pas été confirmé par le serveur. Vérifiez votre connexion et les permissions puis réessayez.",
    createAccountBtn: 'Créer le compte et continuer',
    creatingAccount: 'Création du compte...',
    disabledTitle: 'Compte temporairement suspendu',
    disabledBody:
      'Votre compte est actuellement désactivé par le superviseur. Vous pouvez vérifier à nouveau le statut ou contacter votre responsable.',
    recheckStatusBtn: 'Vérifier à nouveau le statut',
    checkingStatus: 'Vérification...',
    welcomePrefix: 'Bienvenue',
    tierNew: 'Nouvel élève',
    tierHigh: 'Assidu',
    tierMedium: 'Moyen',
    tierLow: 'À suivre',
    classTotalLabel: 'Total collecté par la classe',
    currencyUnit: 'FCFA',
    currencyShort: 'FCFA',
    classSummaryDefaultName: 'Caisse de la classe',
    weeklyAmountLabel: 'Cotisation hebdomadaire',
    statTotalContributed: 'Total contribué',
    statContributedWeeks: 'Semaines payées',
    statMissedWeeks: 'Semaines manquées',
    filterAll: 'Toutes',
    filterContributed: 'Payées',
    filterMissed: 'Manquées',
    statusContributed: 'Payé',
    statusMissed: 'Non payé',
    noWeeksTitle: 'Aucune semaine enregistrée pour le moment',
    noWeeksBody:
      'Le détail de chaque semaine et vos contributions apparaîtront ici dès que le superviseur les aura enregistrées.',
    noFilteredWeeks: 'Aucune semaine ne correspond à ce filtre.',
    notificationsTitle: 'Notifications',
    markAllRead: 'Tout marquer comme lu',
    markingRead: 'Mise à jour...',
    noNotificationsTitle: 'Aucune notification',
    noNotificationsBody:
      "Vous recevrez ici les alertes concernant votre assiduité et l'état de vos cotisations.",
    notifReadBadge: 'Lu',
    notifUnreadBadge: 'Nouveau',
    lightMode: 'Mode clair',
    darkMode: 'Mode sombre',
  },
} as const;

export function formatAmountFCFA(amount: number, lang: Language): string {
  const num = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'en-US' : 'fr-FR').format(
    num
  );
  return formatted;
}

export function getTierLabel(tier: CommitmentTier, lang: Language): string {
  const t = TRANSLATIONS[lang];
  switch (tier) {
    case 'high':
      return t.tierHigh;
    case 'medium':
      return t.tierMedium;
    case 'low':
      return t.tierLow;
    default:
      return t.tierNew;
  }
}

export function buildLocalizedNotification(
  notif: StudentNotificationDoc,
  lang: Language
): { title: string; body: string; isCompliant: boolean } {
  const isCompliant = Boolean(notif.compliant);
  const weekTitle = notif.currentWeekTitle || (lang === 'ar' ? 'الأسبوع الحالي' : 'Semaine en cours');
  const expectedAmount = Number(notif.expectedAmount ?? 0);
  const totalContributions = Number(
    notif.totalContributions ?? notif.totalContributed ?? 0
  );
  const paidWeeksCount = Number(notif.paidWeeksCount ?? 0);
  const missedWeeksCount = Number(notif.missedWeeksCount ?? 0);
  const missedTitles = Array.isArray(notif.missedWeekTitles)
    ? notif.missedWeekTitles.filter(Boolean)
    : [];

  const rawLevel = String(notif.complianceLevel ?? '').toLowerCase();
  let levelLabel: string;
  if (rawLevel.includes('high') || rawLevel.includes('ملتزم') || rawLevel.includes('assidu')) {
    levelLabel = lang === 'ar' ? 'ملتزم' : 'Assidu';
  } else if (
    rawLevel.includes('medium') ||
    rawLevel.includes('متوسط') ||
    rawLevel.includes('moyen')
  ) {
    levelLabel = lang === 'ar' ? 'متوسط' : 'Moyen';
  } else if (
    rawLevel.includes('low') ||
    rawLevel.includes('يحتاج') ||
    rawLevel.includes('suivre')
  ) {
    levelLabel = lang === 'ar' ? 'يحتاج متابعة' : 'À suivre';
  } else {
    levelLabel = notif.complianceLevel || (isCompliant ? (lang === 'ar' ? 'ملتزم' : 'Assidu') : (lang === 'ar' ? 'يحتاج متابعة' : 'À suivre'));
  }

  if (lang === 'ar') {
    const title = isCompliant
      ? `تحديث الالتزام · ${weekTitle}`
      : `تذكير بالمساهمة · ${weekTitle}`;

    const parts: string[] = [
      `حالة الالتزام: ${levelLabel}.`,
      `المبلغ المتوقع للأسبوع (${weekTitle}): ${formatAmountFCFA(expectedAmount, 'ar')} FCFA.`,
      `إجمالي مساهماتك: ${formatAmountFCFA(totalContributions, 'ar')} FCFA (${paidWeeksCount} أسابيع مدفوعة · ${missedWeeksCount} فائتة).`,
    ];

    if (missedTitles.length > 0) {
      parts.push(`الأسابيع الفائتة: ${missedTitles.join('، ')}.`);
    }

    return {
      title,
      body: parts.join(' '),
      isCompliant,
    };
  }

  const title = isCompliant
    ? `Suivi d'assiduité · ${weekTitle}`
    : `Rappel de cotisation · ${weekTitle}`;

  const parts: string[] = [
    `Niveau d'assiduité : ${levelLabel}.`,
    `Montant attendu (${weekTitle}) : ${formatAmountFCFA(expectedAmount, 'fr')} FCFA.`,
    `Total contribué : ${formatAmountFCFA(totalContributions, 'fr')} FCFA (${paidWeeksCount} payées · ${missedWeeksCount} manquées).`,
  ];

  if (missedTitles.length > 0) {
    parts.push(`Semaines manquées : ${missedTitles.join(', ')}.`);
  }

  return {
    title,
    body: parts.join(' '),
    isCompliant,
  };
}
