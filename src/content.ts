import type { Signal, Level } from './engine.ts'
export type Words = [string, string, string]
export type Locale = 0 | 1 | 2
export const languages = ['Français', 'الدارجة', 'العربية']
export const codes = ['fr', 'ary', 'ar']
export const signals: Record<Signal, Words> = {
  secret: [
    'Un code ou un mot de passe est mentionné. Gardez-le pour vous, même si la personne dit travailler pour votre banque.',
    'كاين كود ولا كلمة السر. ما تعطيهم لحتى واحد واخا يقول لك خدام فالبنك.',
    'ذُكر رمز أو كلمة مرور. لا تشاركهما حتى مع من يدّعي أنه موظف بنك.',
  ],
  card: [
    'Il est question de données personnelles ou bancaires. Vérifiez qui les demande et pourquoi.',
    'كاين كلام على معلومات شخصية ولا بنكية. تأكد شكون طالبها وعلاش.',
    'ورد ذكر بيانات شخصية أو مصرفية. تحقق من هوية طالبها والسبب.',
  ],
  rush: [
    'Le message vous presse d’agir. Une urgence annoncée peut vous empêcher de vérifier.',
    'كاين الزرب باش ما تاخدش وقتك وتتأكد.',
    'الضغط للتصرف بسرعة قد يمنعك من التحقق.',
  ],
  pay: [
    'Une somme ou un paiement est évoqué. Confirmez le montant et le destinataire par un autre moyen.',
    'كاين مبلغ ولا طلب الخلاص. تأكد من الثمن وشكون غادي يشد الفلوس بطريقة أخرى.',
    'ورد ذكر مبلغ أو دفعة. تحقق من المبلغ والمستفيد بوسيلة أخرى.',
  ],
  prize: [
    'Un gain est annoncé. Ne payez rien pour réclamer un prix inattendu.',
    'كيهضرو على رباح. ما تخلص والو باش تشد شي جائزة ما كنتيش كتسناها.',
    'هناك حديث عن ربح. لا تدفع للحصول على جائزة غير متوقعة.',
  ],
  remote: [
    'Le message parle d’accès à distance. Ne laissez personne piloter votre appareil à votre place.',
    'ما تخلي حتى واحد يتحكم فالتليفون ولا الحاسوب ديالك عن بعد.',
    'هناك ذكر للتحكم عن بُعد. لا تسمح لأحد بالتحكم في جهازك.',
  ],
  trap: [
    'Un paiement pourrait être demandé avant la visite ou le recrutement. Vérifiez l’offre en personne.',
    'يقدر يطلبو منك تخلص قبل الزيارة ولا الخدمة. تأكد من العرض مباشرة.',
    'قد يُطلب منك دفع مبلغ قبل المعاينة أو التوظيف. تحقق من العرض بنفسك.',
  ],
  short: [
    'Un lien raccourci cache la destination finale. AMAN ne suit pas les redirections.',
    'اللينك مقصّر وما باينش فين غادي يديك. أمان ما كيفتحوش.',
    'الرابط المختصر يخفي الوجهة النهائية. أمان لا يتتبّع إعادة التوجيه.',
  ],
  mask: [
    'Le texte avant le signe @ peut cacher le vrai site. Lisez le nom d’hôte ci-dessous.',
    'داكشي اللي قبل @ يقدر يخبي الموقع الحقيقي. شوف الاسم لتحت.',
    'ما قبل علامة @ قد يخفي الموقع الحقيقي. راجع اسم المضيف أدناه.',
  ],
  plain: [
    'Le lien utilise HTTP sans chiffrement. N’y saisissez aucune information.',
    'الرابط كيستعمل HTTP بلا تشفير. ما تدخل فيه حتى معلومة.',
    'الرابط يستخدم HTTP دون تشفير. لا تدخل أي معلومات.',
  ],
  ip: [
    'Le site est indiqué par une adresse IP. Il est difficile d’identifier l’organisme.',
    'الموقع باين غير بعنوان IP. صعيب تعرف شكون مولاه.',
    'الموقع عنوان IP يصعب ربطه بجهة بعينها.',
  ],
  encoded: [
    'Le nom internationalisé peut contenir des lettres ressemblantes. Comparez-le avec une source indépendante.',
    'حروف الموقع يقدرو يتشابهو. قارن الاسم مع مصدر آخر موثوق.',
    'قد تتشابه أحرف اسم النطاق الدولي. قارنه بمصدر مستقل.',
  ],
  link: [
    'Un lien est présent. Ouvrez vous-même l’application officielle pour vérifier la demande.',
    'كاين لينك. حل التطبيق الرسمي براسك وتأكد من الطلب.',
    'يوجد رابط. افتح التطبيق الرسمي بنفسك للتحقق من الطلب.',
  ],
  control: [
    'Des caractères invisibles peuvent changer la lecture du texte.',
    'كاينين حروف مخبيين يقدرو يبدلو كيفاش كيبان النص.',
    'أحرف مخفية قد تغيّر طريقة عرض النص.',
  ],
  unsafe: [
    'Cette adresse peut lancer une action ou ouvrir une autre application. Ne l’activez pas.',
    'هاد العنوان يقدر يشغل تطبيق ولا يدير شي عملية. ما تفتحوش.',
    'قد يفتح هذا العنوان تطبيقًا أو ينفّذ إجراءً. لا تفعّله.',
  ],
  lookalike: [
    'Le nom imite une adresse officielle marocaine, mais le domaine est différent.',
    'الاسم كيشبه لموقع رسمي مغربي ولكن الدومين مختلف.',
    'يشبه الاسم عنوانًا رسميًا مغربيًا لكن النطاق مختلف.',
  ],
  file: [
    'Le lien semble proposer un programme à installer. Évitez tout téléchargement.',
    'اللينك باين فيه برنامج للتثبيت. ما تحمل والو.',
    'يبدو أن الرابط يقدّم برنامجًا للتثبيت. تجنّب التنزيل.',
  ],
  unreadable: [
    'Une adresse est illisible. Demandez une confirmation indépendante.',
    'كاين عنوان ما تقراش مزيان. تأكد بطريقة أخرى.',
    'عنوان غير مقروء. تحقق بوسيلة مستقلة.',
  ],
}
export const levels: Record<Level, Words> = {
  stop: ['Risque élevé', 'الخطر كبير', 'خطر مرتفع'],
  check: ['À vérifier', 'خاصك تتأكد', 'يحتاج إلى تحقق'],
  unknown: ['Aucun signal reconnu', 'ما بان حتى مؤشر معروف', 'لم تظهر مؤشرات معروفة'],
}
export const caution: Words = [
  'Cette analyse peut se tromper. Elle ne confirme ni l’identité de l’expéditeur ni la sûreté du site.',
  'التحليل يقدر يغلط. ما كيضمنش شكون صيفط الميساج ولا واش الموقع آمن.',
  'قد يخطئ التحليل. لا يثبت هوية المرسل ولا سلامة الموقع.',
]
export const nextStep: Words = [
  'Ne cliquez pas et ne payez rien. Contactez l’organisme par un numéro que vous connaissez déjà.',
  'ما تكليكيش وما تخلص والو. عيط للجهة المعنية من رقم كتعرفو من قبل.',
  'لا تضغط على الرابط ولا تدفع. اتصل بالجهة من خلال رقم تعرفه مسبقًا.',
]
export const source =
  'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing'
export const examples: { name: Words; text: Words }[] = [
  {
    name: ['Faux colis', 'طرد مزيّف', 'طرد وهمي'],
    text: [
      'Votre colis est bloqué. Réglez 15 DH de frais maintenant sur https://livraison.example/ma',
      'الكولي ديالك واقف. خلص 15 درهم دابا فـ https://livraison.example/ma',
      'طردك معلّق. ادفع رسوم التوصيل فورًا عبر https://livraison.example/ma',
    ],
  },
  {
    name: ['SMS bancaire', 'ميساج البنك', 'رسالة بنكية'],
    text: [
      'Urgent ! Votre compte sera suspendu. Envoyez le code SMS reçu à notre conseiller.',
      'الحساب غادي يتبلوكا. صيفط ليا الكود لي وصلك دابا.',
      'سيتم تعليق حسابك. أرسل رمز التحقق فورًا إلى مستشارنا.',
    ],
  },
  {
    name: ['Offre d’emploi', 'عرض خدمة', 'عرض عمل'],
    text: [
      'Recrutement sans entretien. Versez 250 DH de frais de dossier pour réserver votre place.',
      'خدمة بلا مقابلة. خلص 250 درهم مصاريف التسجيل.',
      'توظيف بلا مقابلة. ادفع 250 درهم رسوم التسجيل.',
    ],
  },
]
export const guides: { title: Words; tag: Words; summary: Words; tip: Words; url?: string }[] = [
  {
    title: ['La fausse amende', 'غرامة مزيّفة', 'غرامة وهمية'],
    tag: ['SMS', 'ميساج', 'رسالة نصية'],
    summary: [
      'Un SMS exige le paiement immédiat d’une infraction routière.',
      'ميساج كيطلب منك تخلص مخالفة السير دابا.',
      'رسالة تطلب سداد مخالفة مرورية فورًا.',
    ],
    tip: [
      'Ignorez le lien du SMS. Saisissez vous-même amendes.justice.gov.ma pour consulter le portail.',
      'ما تفتحش اللينك. كتب بيدك amendes.justice.gov.ma باش تدخل للبوابة.',
      'تجاهل رابط الرسالة. اكتب amendes.justice.gov.ma بنفسك لزيارة البوابة.',
    ],
    url: 'https://www.dgssi.gov.ma/fr/bulletins/campagne-de-phishing-par-sms-liee-de-fausses-amendes-routieres/',
  },
  {
    title: ['Le faux conseiller', 'مستشار بنكي مزيّف', 'موظف البنك المزيّف'],
    tag: ['Banque', 'البنك', 'البنك'],
    summary: [
      'Un appelant demande votre code pour annuler un débit.',
      'شي واحد كيطلب الكود باش يلغي اقتطاع من حسابك.',
      'متصل يطلب رمزك لإلغاء عملية خصم.',
    ],
    tip: [
      'Raccrochez. Appelez votre banque au numéro figurant sur votre carte. Ne communiquez jamais un code à usage unique.',
      'سد الخط وعيط للبنك من الرقم فالظهر ديال الكارطة. ما تعطي الكود لحتى واحد.',
      'أنهِ المكالمة واتصل بالبنك بالرقم على بطاقتك. لا تشارك رمز الاستخدام الواحد.',
    ],
  },
  {
    title: ['Le colis bloqué', 'الكولي المحبوس', 'الطرد العالق'],
    tag: ['Livraison', 'التوصيل', 'التوصيل'],
    summary: [
      'Un petit supplément semble nécessaire pour libérer votre colis.',
      'كيطلبو شوية دالفلوس باش يطلقو ليك الكولي.',
      'تُطلب رسوم بسيطة للإفراج عن طردك.',
    ],
    tip: [
      'Retrouvez le numéro de suivi dans votre commande et vérifiez-le sur le site habituel du transporteur.',
      'قلب على رقم التتبع فالطلب ديالك وشوفو فالموقع ديال شركة التوصيل.',
      'خذ رقم التتبع من طلبك وتحقق منه في الموقع المعتاد لشركة التوصيل.',
    ],
  },
  {
    title: ['L’aide sociale détournée', 'الدعم الاجتماعي المزيّف', 'انتحال بوابة الدعم'],
    tag: ['Web', 'مواقع', 'مواقع'],
    summary: [
      'Une copie du portail demande une pièce d’identité et des données bancaires.',
      'نسخة من الموقع كاتطلب البطاقة الوطنية ومعلومات البنك.',
      'نسخة مقلدة من البوابة تطلب بيانات الهوية والبنك.',
    ],
    tip: [
      'Tapez vous-même asd.ma. Comparez le nom complet du site avant de fournir un document.',
      'كتب asd.ma براسك وتأكد من سميت الموقع كاملة قبل ما تعطي شي ورقة.',
      'اكتب asd.ma بنفسك وقارن اسم الموقع كاملًا قبل تقديم أي وثيقة.',
    ],
    url: 'https://www.dgssi.gov.ma/fr/bulletins/site-frauduleux-collectant-des-informations-sensibles-liees-laide-sociale-directe/',
  },
  {
    title: ['Le loyer en avance', 'تسبيق الكرا', 'إيجار مقدّم'],
    tag: ['Location', 'الكرا', 'الإيجار'],
    summary: [
      'Le propriétaire réclame un acompte avant la première visite.',
      'مول الدار باغي تسبيق قبل ما تشوفها.',
      'يطلب المالك عربونًا قبل الزيارة الأولى.',
    ],
    tip: [
      'Visitez le logement et vérifiez qui est autorisé à le louer avant d’envisager un versement.',
      'شوف الدار بعينيك وتأكد من اللي عندو الحق يكريها قبل ما تخلص.',
      'عاين المسكن وتحقق ممن يحق له تأجيره قبل الدفع.',
    ],
  },
  {
    title: ['Le poste garanti', 'خدمة مضمونة', 'الوظيفة المضمونة'],
    tag: ['Emploi', 'خدمة', 'توظيف'],
    summary: [
      'Un recruteur promet un poste contre des frais de dossier.',
      'كيواعدوك بالخدمة مقابل مصاريف التسجيل.',
      'وعد بالتوظيف مقابل رسوم التسجيل.',
    ],
    tip: [
      'Contactez directement l’entreprise à partir de son site officiel. Ne versez rien au recruteur pour réserver une place.',
      'تاصل بالشركة من الموقع الرسمي ديالها وما تصيفط فلوس باش تحجز بلاصتك.',
      'اتصل بالشركة عبر موقعها الرسمي ولا تدفع لحجز مكان.',
    ],
  },
]
export const checks: { name: Words; questions: Words[] }[] = [
  {
    name: ['Achat en ligne', 'شرا من النت', 'شراء عبر الإنترنت'],
    questions: [
      [
        'Avez-vous pu examiner l’article ou vérifier son existence indépendamment des photos ?',
        'شفتي السلعة ولا تأكدتي بلي كاينة من غير التصاور؟',
        'هل عاينت السلعة أو تحققت من وجودها بعيدًا عن الصور؟',
      ],
      [
        'Le paiement reste-t-il dans la plateforme avec une procédure de réclamation ?',
        'واش غادي تخلص فالمنصة وعندك كيفاش تشكي؟',
        'هل يبقى الدفع داخل المنصة مع إمكانية تقديم شكوى؟',
      ],
    ],
  },
  {
    name: ['Location', 'الكرا', 'الإيجار'],
    questions: [
      [
        'Avez-vous visité le logement et confirmé l’adresse ?',
        'واش شفتي الدار وتأكدتي من العنوان؟',
        'هل زرت المسكن وتأكدت من العنوان؟',
      ],
      [
        'Avez-vous vérifié le droit de louer et lu le contrat avant tout acompte ?',
        'تأكدتي شكون يقدر يكريها وقريتي العقد قبل التسبيق؟',
        'هل تحققت من صفة المؤجر وقرأت العقد قبل دفع عربون؟',
      ],
    ],
  },
  {
    name: ['Emploi', 'الخدمة', 'التوظيف'],
    questions: [
      [
        'L’entreprise a-t-elle confirmé l’offre par un canal que vous avez trouvé vous-même ?',
        'واش الشركة أكدات العرض من وسيلة لقيتيها نتا؟',
        'هل أكدت الشركة العرض عبر وسيلة وجدتها بنفسك؟',
      ],
      [
        'Le recrutement se fait-il sans frais à avancer ?',
        'واش التوظيف بلا تسبيق ولا مصاريف؟',
        'هل يتم التوظيف دون رسوم مسبقة؟',
      ],
    ],
  },
  {
    name: ['Banque', 'البنك', 'البنك'],
    questions: [
      [
        'Avez-vous appelé votre banque vous-même au numéro de votre carte ?',
        'واش عيطتي نتا للبنك من الرقم اللي فالكارطة؟',
        'هل اتصلت بنفسك بالبنك عبر الرقم على بطاقتك؟',
      ],
      [
        'Avez-vous vérifié le montant et le bénéficiaire directement dans votre application ?',
        'واش تأكدتي من الثمن والمستفيد فالتطبيق ديالك؟',
        'هل تحققت من المبلغ والمستفيد في تطبيقك؟',
      ],
    ],
  },
]
export const lastCheck: Words = [
  'Gardez-vous vos codes, mots de passe et accès à distance privés ?',
  'واش مخلي الكود وكلمة السر والتحكم فجهازك غير عندك؟',
  'هل تحتفظ بالرموز وكلمات المرور والتحكم في جهازك لنفسك؟',
]
const evidence: Words = [
  'Conservez les messages et justificatifs. Signalez les faits à la plateforme et à la police ou à la gendarmerie en cas de fraude.',
  'خبي الميساجات والتوصيلات كدليل. بلّغ المنصة وإلا كان النصب تاصل بالبوليس ولا الدرك.',
  'احتفظ بالرسائل والإيصالات. أبلغ المنصة والشرطة أو الدرك في حال الاحتيال.',
]
const bank: Words = [
  'Appelez immédiatement votre banque au numéro officiel pour faire opposition si nécessaire et signaler toute opération suspecte.',
  'عيط دابا للبنك من الرقم الرسمي باش توقف الكارطة إلا لزم وتبلّغ على أي عملية مشبوهة.',
  'اتصل فورًا بالبنك عبر رقمه الرسمي لإيقاف البطاقة عند الحاجة والإبلاغ عن أي عملية مشبوهة.',
]
export const rescue: { name: Words; steps: Words[] }[] = [
  {
    name: ['J’ai payé ou partagé ma carte', 'خلصت ولا عطيت معلومات الكارطة', 'دفعت أو شاركت بيانات بطاقتي'],
    steps: [
      bank,
      [
        'Vérifiez vos opérations et demandez sans attendre si le paiement peut être bloqué ou contesté.',
        'راجع العمليات وسول البنك دغيا واش تقدر توقف الخلاص ولا تعترض عليه.',
        'راجع العمليات واسأل فورًا عن إمكانية إيقاف الدفعة أو الاعتراض عليها.',
      ],
      evidence,
    ],
  },
  {
    name: ['J’ai donné un code ou un mot de passe', 'عطيت الكود ولا كلمة السر', 'أعطيت رمزًا أو كلمة مرور'],
    steps: [
      [
        'Pour un code bancaire, contactez immédiatement la banque. Sinon, ouvrez le service officiel depuis un appareil de confiance et sécurisez le compte.',
        'إلا كان كود بنكي عيط للبنك دابا. إلا كان حساب آخر دخل للتطبيق الرسمي من جهاز كتتيق فيه وأمّن الحساب.',
        'للرمز المصرفي اتصل فورًا بالبنك. في غير ذلك أمّن حسابك عبر الخدمة الرسمية من جهاز موثوق.',
      ],
      [
        'Changez le mot de passe partout où vous le réutilisez. Déconnectez les autres sessions et activez la double authentification.',
        'بدل كلمة السر فين ما كتستعملها. خرج الأجهزة الأخرى وفعل التحقق بجوج مراحل.',
        'غيّر كلمة المرور حيث استعملتها وأنهِ الجلسات الأخرى وفعّل التحقق بخطوتين.',
      ],
      evidence,
    ],
  },
  {
    name: ['J’ai ouvert un lien', 'حليت لينك', 'فتحت رابطًا'],
    steps: [
      [
        'Fermez la page. N’ouvrez aucun fichier téléchargé et n’accordez aucune permission.',
        'سد الصفحة. ما تحل حتى ملف تحمل وما تعطي حتى صلاحية.',
        'أغلق الصفحة ولا تفتح الملفات المنزلة أو تمنح صلاحيات.',
      ],
      [
        'Si vous avez installé un programme, déconnectez l’appareil du réseau et cherchez une assistance technique de confiance.',
        'إلا ثبّتّي شي برنامج قطع النت على الجهاز وطلب المساعدة من تقني ثقة.',
        'إذا ثبّت برنامجًا فافصل الجهاز عن الشبكة واطلب مساعدة تقنية موثوقة.',
      ],
      [
        'Si vous avez saisi une carte ou un code, suivez aussi le parcours correspondant ci-dessus.',
        'إلا دخلتي الكارطة ولا الكود تبع حتى الخطوات ديالها لفوق.',
        'إذا أدخلت بيانات بطاقة أو رمزًا فاتبع أيضًا الخطوات الخاصة بها أعلاه.',
      ],
      evidence,
    ],
  },
]
