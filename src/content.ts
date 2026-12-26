import type { Signal, Level } from './engine.ts'
export type Words = [string, string, string, string]
export type Locale = 0 | 1 | 2 | 3
export const languages = ['Français', 'الدارجة', 'العربية', 'English']
export const codes = ['fr', 'ary', 'ar', 'en']
export const signals: Record<Signal, Words> = {
  secret: [
    'Un code ou un mot de passe est mentionné. Gardez-le pour vous, même si la personne dit travailler pour votre banque.',
    'كاين كود ولا كلمة السر. ما تعطيهم لحتى واحد واخا يقول لك خدام فالبنك.',
    'ذُكر رمز أو كلمة مرور. لا تشاركهما حتى مع من يدّعي أنه موظف بنك.',
    'A code or password is mentioned. Keep it private, even if someone claims to work for your bank.',
  ],
  card: [
    'Il est question de données personnelles ou bancaires. Vérifiez qui les demande et pourquoi.',
    'كاين كلام على معلومات شخصية ولا بنكية. تأكد شكون طالبها وعلاش.',
    'ورد ذكر بيانات شخصية أو مصرفية. تحقق من هوية طالبها والسبب.',
    'The message mentions personal or financial details. Check who is asking for them and why.',
  ],
  rush: [
    'Le message vous presse d’agir. Une urgence annoncée peut vous empêcher de vérifier.',
    'كاين الزرب باش ما تاخدش وقتك وتتأكد.',
    'الضغط للتصرف بسرعة قد يمنعك من التحقق.',
    'The sender wants you to act quickly. Take time to verify the request.',
  ],
  pay: [
    'Une somme ou un paiement est évoqué. Confirmez le montant et le destinataire par un autre moyen.',
    'كاين مبلغ ولا طلب الخلاص. تأكد من الثمن وشكون غادي يشد الفلوس بطريقة أخرى.',
    'ورد ذكر مبلغ أو دفعة. تحقق من المبلغ والمستفيد بوسيلة أخرى.',
    'Someone mentions a payment. Confirm the amount and recipient independently.',
  ],
  prize: [
    'Un gain est annoncé. Ne payez rien pour réclamer un prix inattendu.',
    'كيهضرو على رباح. ما تخلص والو باش تشد شي جائزة ما كنتيش كتسناها.',
    'هناك حديث عن ربح. لا تدفع للحصول على جائزة غير متوقعة.',
    'The sender offers a prize. Do not pay a fee to claim it.',
  ],
  remote: [
    'Le message parle d’accès à distance. Ne laissez personne piloter votre appareil à votre place.',
    'ما تخلي حتى واحد يتحكم فالتليفون ولا الحاسوب ديالك عن بعد.',
    'هناك ذكر للتحكم عن بُعد. لا تسمح لأحد بالتحكم في جهازك.',
    'Someone mentions remote access. Do not let an unexpected caller control your device.',
  ],
  trap: [
    'Un paiement pourrait être demandé avant la visite ou le recrutement. Vérifiez l’offre en personne.',
    'يقدر يطلبو منك تخلص قبل الزيارة ولا الخدمة. تأكد من العرض مباشرة.',
    'قد يُطلب منك دفع مبلغ قبل المعاينة أو التوظيف. تحقق من العرض بنفسك.',
    'A payment may be required before a viewing or interview. Verify the offer independently.',
  ],
  short: [
    'Un lien raccourci cache la destination finale. AMAN ne suit pas les redirections.',
    'اللينك مقصّر وما باينش فين غادي يديك. أمان ما كيفتحوش.',
    'الرابط المختصر يخفي الوجهة النهائية. أمان لا يتتبّع إعادة التوجيه.',
    'A shortened link hides the destination. AMAN does not follow redirects.',
  ],
  mask: [
    'Le texte avant le signe @ peut cacher le vrai site. Lisez le nom d’hôte ci-dessous.',
    'داكشي اللي قبل @ يقدر يخبي الموقع الحقيقي. شوف الاسم لتحت.',
    'ما قبل علامة @ قد يخفي الموقع الحقيقي. راجع اسم المضيف أدناه.',
    'Text before the @ can hide the actual destination. Check the domain name.',
  ],
  plain: [
    'Le lien utilise HTTP sans chiffrement. N’y saisissez aucune information.',
    'الرابط كيستعمل HTTP بلا تشفير. ما تدخل فيه حتى معلومة.',
    'الرابط يستخدم HTTP دون تشفير. لا تدخل أي معلومات.',
    'This link uses unencrypted HTTP. Do not enter personal details.',
  ],
  ip: [
    'Le site est indiqué par une adresse IP. Il est difficile d’identifier l’organisme.',
    'الموقع باين غير بعنوان IP. صعيب تعرف شكون مولاه.',
    'الموقع عنوان IP يصعب ربطه بجهة بعينها.',
    'This address uses an IP number. You cannot identify the sender from this alone.',
  ],
  encoded: [
    'Le nom internationalisé peut contenir des lettres ressemblantes. Comparez-le avec une source indépendante.',
    'حروف الموقع يقدرو يتشابهو. قارن الاسم مع مصدر آخر موثوق.',
    'قد تتشابه أحرف اسم النطاق الدولي. قارنه بمصدر مستقل.',
    'The domain uses international characters. Compare the spelling with a trusted source.',
  ],
  link: [
    'Un lien est présent. Ouvrez vous-même l’application officielle pour vérifier la demande.',
    'كاين لينك. حل التطبيق الرسمي براسك وتأكد من الطلب.',
    'يوجد رابط. افتح التطبيق الرسمي بنفسك للتحقق من الطلب.',
    'The message contains a link. Open the official app yourself to check the request.',
  ],
  control: [
    'Des caractères invisibles peuvent changer la lecture du texte.',
    'كاينين حروف مخبيين يقدرو يبدلو كيفاش كيبان النص.',
    'أحرف مخفية قد تغيّر طريقة عرض النص.',
    'Hidden characters can change how the text appears.',
  ],
  unsafe: [
    'Cette adresse peut lancer une action ou ouvrir une autre application. Ne l’activez pas.',
    'هاد العنوان يقدر يشغل تطبيق ولا يدير شي عملية. ما تفتحوش.',
    'قد يفتح هذا العنوان تطبيقًا أو ينفّذ إجراءً. لا تفعّله.',
    'This address could launch another app or trigger an action. Do not open it.',
  ],
  lookalike: [
    'Le nom imite une adresse connue, mais le domaine est différent.',
    'الاسم كيشبه لموقع معروف ولكن الدومين مختلف.',
    'يشبه الاسم عنوانًا معروفًا لكن النطاق مختلف.',
    'A familiar name appears inside a different domain.',
  ],
  file: [
    'Le lien semble proposer un programme à installer. Évitez tout téléchargement.',
    'اللينك باين فيه برنامج للتثبيت. ما تحمل والو.',
    'يبدو أن الرابط يقدّم برنامجًا للتثبيت. تجنّب التنزيل.',
    'The link appears to point to software. Avoid downloading it.',
  ],
  unreadable: [
    'Une adresse est illisible. Demandez une confirmation indépendante.',
    'كاين عنوان ما تقراش مزيان. تأكد بطريقة أخرى.',
    'عنوان غير مقروء. تحقق بوسيلة مستقلة.',
    'An address could not be read. Confirm it through a separate channel.',
  ],
}
export const levels: Record<Level, Words> = {
  stop: ['Risque élevé', 'الخطر كبير', 'خطر مرتفع', 'High risk'],
  check: ['À vérifier', 'خاصك تتأكد', 'يحتاج إلى تحقق', 'Check carefully'],
  unknown: ['Aucun signal reconnu', 'ما بان حتى مؤشر معروف', 'لم تظهر مؤشرات معروفة', 'No known signs found'],
}
export const caution: Words = [
  'Cette analyse peut se tromper. Elle ne confirme ni l’identité de l’expéditeur ni la sûreté du site.',
  'التحليل يقدر يغلط. ما كيضمنش شكون صيفط الميساج ولا واش الموقع آمن.',
  'قد يخطئ التحليل. لا يثبت هوية المرسل ولا سلامة الموقع.',
  'AMAN can miss scams. This result cannot verify the sender or guarantee a link is safe.',
]
export const nextStep: Words = [
  'Ne cliquez pas et ne payez rien. Contactez l’organisme par un numéro que vous connaissez déjà.',
  'ما تكليكيش وما تخلص والو. عيط للجهة المعنية من رقم كتعرفو من قبل.',
  'لا تضغط على الرابط ولا تدفع. اتصل بالجهة من خلال رقم تعرفه مسبقًا.',
  'Pause before clicking or paying. Contact the sender using a number or app you already trust.',
]
export const source = 'https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams'
export const examples: { name: Words; text: Words }[] = [
  {
    name: ['Faux colis', 'طرد مزيّف', 'طرد وهمي', 'Delivery'],
    text: [
      'Votre colis est bloqué. Réglez les frais maintenant sur https://livraison.example/colis',
      'الكولي ديالك واقف. خلص مصاريف التوصيل دابا فـ https://livraison.example/colis',
      'طردك معلّق. ادفع رسوم التوصيل فورًا عبر https://livraison.example/colis',
      'Your parcel is on hold. Pay a $2.99 delivery fee now at https://parcel.example/track',
    ],
  },
  {
    name: ['SMS bancaire', 'ميساج البنك', 'رسالة بنكية', 'Bank alert'],
    text: [
      'Urgent ! Votre compte sera suspendu. Envoyez le code SMS reçu à notre conseiller.',
      'الحساب غادي يتبلوكا. صيفط ليا الكود لي وصلك دابا.',
      'سيتم تعليق حسابك. أرسل رمز التحقق فورًا إلى مستشارنا.',
      'Urgent! Your account will be suspended. Send us the verification code you received.',
    ],
  },
  {
    name: ['Offre d’emploi', 'عرض خدمة', 'عرض عمل', 'Job offer'],
    text: [
      'Recrutement sans entretien. Versez les frais de dossier pour réserver votre place.',
      'خدمة بلا مقابلة. خلص مصاريف التسجيل.',
      'توظيف بلا مقابلة. ادفع رسوم التسجيل.',
      'You got the job without an interview. Pay a recruitment fee today to reserve your place.',
    ],
  },
]
export const guides: { title: Words; tag: Words; summary: Words; tip: Words; url?: string }[] = [
  {
    title: ['La fausse amende', 'غرامة مزيّفة', 'غرامة وهمية', 'Fake traffic fines'],
    tag: ['SMS', 'ميساج', 'رسالة نصية', 'Text messages'],
    summary: [
      'Un SMS exige le paiement immédiat d’une infraction routière.',
      'ميساج كيطلب منك تخلص مخالفة السير دابا.',
      'رسالة تطلب سداد مخالفة مرورية فورًا.',
      'A text demands immediate payment for a traffic violation.',
    ],
    tip: [
      'Ignorez le lien du SMS. Consultez directement le portail officiel de l’autorité concernée.',
      'ما تفتحش اللينك. تأكد من الموقع الرسمي ديال الجهة المعنية.',
      'تجاهل رابط الرسالة. راجع الموقع الرسمي للجهة المعنية مباشرة.',
      'Check the notice through the issuing authority’s official website. Find it independently of the message.',
    ],
    url: 'https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams',
  },
  {
    title: ['Le faux conseiller', 'مستشار بنكي مزيّف', 'موظف البنك المزيّف', 'Bank impersonation'],
    tag: ['Banque', 'البنك', 'البنك', 'Phone calls'],
    summary: [
      'Un appelant demande votre code pour annuler un débit.',
      'شي واحد كيطلب الكود باش يلغي اقتطاع من حسابك.',
      'متصل يطلب رمزك لإلغاء عملية خصم.',
      'A caller asks for a one-time code to reverse a charge.',
    ],
    tip: [
      'Raccrochez. Appelez votre banque au numéro figurant sur votre carte. Ne communiquez jamais un code à usage unique.',
      'سد الخط وعيط للبنك من الرقم فالظهر ديال الكارطة. ما تعطي الكود لحتى واحد.',
      'أنهِ المكالمة واتصل بالبنك بالرقم على بطاقتك. لا تشارك رمز الاستخدام الواحد.',
      'Hang up and call the number on your card. Never give a caller your one-time code.',
    ],
  },
  {
    title: ['Le colis bloqué', 'الكولي المحبوس', 'الطرد العالق', 'Missed deliveries'],
    tag: ['Livraison', 'التوصيل', 'التوصيل', 'Parcels'],
    summary: [
      'Un petit supplément semble nécessaire pour libérer votre colis.',
      'كيطلبو شوية دالفلوس باش يطلقو ليك الكولي.',
      'تُطلب رسوم بسيطة للإفراج عن طردك.',
      'A message asks for a small fee to release your package.',
    ],
    tip: [
      'Retrouvez le numéro de suivi dans votre commande et vérifiez-le sur le site habituel du transporteur.',
      'قلب على رقم التتبع فالطلب ديالك وشوفو فالموقع ديال شركة التوصيل.',
      'خذ رقم التتبع من طلبك وتحقق منه في الموقع المعتاد لشركة التوصيل.',
      'Find the tracking number in your original order and enter it on the carrier’s own website.',
    ],
  },
  {
    title: [
      'L’aide sociale détournée',
      'الدعم الاجتماعي المزيّف',
      'انتحال بوابة الدعم',
      'Fake benefits portal',
    ],
    tag: ['Web', 'مواقع', 'مواقع', 'Websites'],
    summary: [
      'Une copie du portail demande une pièce d’identité et des données bancaires.',
      'نسخة من الموقع كاتطلب البطاقة الوطنية ومعلومات البنك.',
      'نسخة مقلدة من البوابة تطلب بيانات الهوية والبنك.',
      'A copy of a public service website asks for your ID and bank details.',
    ],
    tip: [
      'Ouvrez le portail officiel vous-même. Comparez le nom complet du site avant de fournir un document.',
      'دخل للموقع الرسمي براسك وتأكد من سميت الموقع كاملة قبل ما تعطي شي ورقة.',
      'افتح الموقع الرسمي بنفسك وقارن اسم الموقع كاملًا قبل تقديم أي وثيقة.',
      'Find the official service independently. Check the full domain before uploading documents.',
    ],
    url: 'https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams',
  },
  {
    title: ['Le loyer en avance', 'تسبيق الكرا', 'إيجار مقدّم', 'Rental deposits'],
    tag: ['Location', 'الكرا', 'الإيجار', 'Housing'],
    summary: [
      'Le propriétaire réclame un acompte avant la première visite.',
      'مول الدار باغي تسبيق قبل ما تشوفها.',
      'يطلب المالك عربونًا قبل الزيارة الأولى.',
      'A landlord wants a deposit before you can see the property.',
    ],
    tip: [
      'Visitez le logement et vérifiez qui est autorisé à le louer avant d’envisager un versement.',
      'شوف الدار بعينيك وتأكد من اللي عندو الحق يكريها قبل ما تخلص.',
      'عاين المسكن وتحقق ممن يحق له تأجيره قبل الدفع.',
      'Visit the property and verify the landlord’s right to rent it before paying.',
    ],
  },
  {
    title: ['Le poste garanti', 'خدمة مضمونة', 'الوظيفة المضمونة', 'Guaranteed jobs'],
    tag: ['Emploi', 'خدمة', 'توظيف', 'Employment'],
    summary: [
      'Un recruteur promet un poste contre des frais de dossier.',
      'كيواعدوك بالخدمة مقابل مصاريف التسجيل.',
      'وعد بالتوظيف مقابل رسوم التسجيل.',
      'A recruiter promises a job in exchange for an application fee.',
    ],
    tip: [
      'Contactez directement l’entreprise à partir de son site officiel. Ne versez rien au recruteur pour réserver une place.',
      'تاصل بالشركة من الموقع الرسمي ديالها وما تصيفط فلوس باش تحجز بلاصتك.',
      'اتصل بالشركة عبر موقعها الرسمي ولا تدفع لحجز مكان.',
      'Contact the company through its official website. Do not pay to reserve a job.',
    ],
  },
]
export const checks: { name: Words; questions: Words[] }[] = [
  {
    name: ['Achat en ligne', 'شرا من النت', 'شراء عبر الإنترنت', 'Shopping'],
    questions: [
      [
        'Avez-vous pu examiner l’article ou vérifier son existence indépendamment des photos ?',
        'شفتي السلعة ولا تأكدتي بلي كاينة من غير التصاور؟',
        'هل عاينت السلعة أو تحققت من وجودها بعيدًا عن الصور؟',
        'Have you seen the item or confirmed it exists independently of the pictures?',
      ],
      [
        'Le paiement reste-t-il dans la plateforme avec une procédure de réclamation ?',
        'واش غادي تخلص فالمنصة وعندك كيفاش تشكي؟',
        'هل يبقى الدفع داخل المنصة مع إمكانية تقديم شكوى؟',
        'Can you pay on the platform and dispute a problem there?',
      ],
    ],
  },
  {
    name: ['Location', 'الكرا', 'الإيجار', 'Rentals'],
    questions: [
      [
        'Avez-vous visité le logement et confirmé l’adresse ?',
        'واش شفتي الدار وتأكدتي من العنوان؟',
        'هل زرت المسكن وتأكدت من العنوان؟',
        'Have you visited the property and confirmed the address?',
      ],
      [
        'Avez-vous vérifié le droit de louer et lu le contrat avant tout acompte ?',
        'تأكدتي شكون يقدر يكريها وقريتي العقد قبل التسبيق؟',
        'هل تحققت من صفة المؤجر وقرأت العقد قبل دفع عربون؟',
        'Have you read the lease and verified the landlord’s right to rent the property?',
      ],
    ],
  },
  {
    name: ['Emploi', 'الخدمة', 'التوظيف', 'Jobs'],
    questions: [
      [
        'L’entreprise a-t-elle confirmé l’offre par un canal que vous avez trouvé vous-même ?',
        'واش الشركة أكدات العرض من وسيلة لقيتيها نتا؟',
        'هل أكدت الشركة العرض عبر وسيلة وجدتها بنفسك؟',
        'Has the company confirmed the offer through a channel you found yourself?',
      ],
      [
        'Le recrutement se fait-il sans frais à avancer ?',
        'واش التوظيف بلا تسبيق ولا مصاريف؟',
        'هل يتم التوظيف دون رسوم مسبقة؟',
        'Can you apply without paying any fees up front?',
      ],
    ],
  },
  {
    name: ['Banque', 'البنك', 'البنك', 'Banking'],
    questions: [
      [
        'Avez-vous appelé votre banque vous-même au numéro de votre carte ?',
        'واش عيطتي نتا للبنك من الرقم اللي فالكارطة؟',
        'هل اتصلت بنفسك بالبنك عبر الرقم على بطاقتك؟',
        'Did you call your bank yourself using the number on your card?',
      ],
      [
        'Avez-vous vérifié le montant et le bénéficiaire directement dans votre application ?',
        'واش تأكدتي من الثمن والمستفيد فالتطبيق ديالك؟',
        'هل تحققت من المبلغ والمستفيد في تطبيقك؟',
        'Have you checked the amount and recipient in your banking app?',
      ],
    ],
  },
]
export const lastCheck: Words = [
  'Gardez-vous vos codes, mots de passe et accès à distance privés ?',
  'واش مخلي الكود وكلمة السر والتحكم فجهازك غير عندك؟',
  'هل تحتفظ بالرموز وكلمات المرور والتحكم في جهازك لنفسك؟',
  'Are you keeping your codes, passwords and access to your device private?',
]
const evidence: Words = [
  'Conservez les messages et justificatifs. Signalez les faits à la plateforme et à la police en cas de fraude.',
  'خبي الميساجات والتوصيلات كدليل. بلّغ المنصة وإلا كان النصب تاصل بالبوليس.',
  'احتفظ بالرسائل والإيصالات. أبلغ المنصة والشرطة في حال الاحتيال.',
  'Save messages and receipts. Report the incident to the platform and the relevant local authorities.',
]
const bank: Words = [
  'Appelez immédiatement votre banque au numéro officiel pour faire opposition si nécessaire et signaler toute opération suspecte.',
  'عيط دابا للبنك من الرقم الرسمي باش توقف الكارطة إلا لزم وتبلّغ على أي عملية مشبوهة.',
  'اتصل فورًا بالبنك عبر رقمه الرسمي لإيقاف البطاقة عند الحاجة والإبلاغ عن أي عملية مشبوهة.',
  'Contact your bank immediately using its official number. Report suspicious activity and ask whether your card should be blocked.',
]
export const rescue: { name: Words; steps: Words[] }[] = [
  {
    name: [
      'J’ai payé ou partagé ma carte',
      'خلصت ولا عطيت معلومات الكارطة',
      'دفعت أو شاركت بيانات بطاقتي',
      'I paid or shared card details',
    ],
    steps: [
      bank,
      [
        'Vérifiez vos opérations et demandez sans attendre si le paiement peut être bloqué ou contesté.',
        'راجع العمليات وسول البنك دغيا واش تقدر توقف الخلاص ولا تعترض عليه.',
        'راجع العمليات واسأل فورًا عن إمكانية إيقاف الدفعة أو الاعتراض عليها.',
        'Check your transactions. Ask the payment provider immediately if the transfer can be reversed.',
      ],
      evidence,
    ],
  },
  {
    name: [
      'J’ai donné un code ou un mot de passe',
      'عطيت الكود ولا كلمة السر',
      'أعطيت رمزًا أو كلمة مرور',
      'I shared a code or password',
    ],
    steps: [
      [
        'Pour un code bancaire, contactez immédiatement la banque. Sinon, ouvrez le service officiel depuis un appareil de confiance et sécurisez le compte.',
        'إلا كان كود بنكي عيط للبنك دابا. إلا كان حساب آخر دخل للتطبيق الرسمي من جهاز كتتيق فيه وأمّن الحساب.',
        'للرمز المصرفي اتصل فورًا بالبنك. في غير ذلك أمّن حسابك عبر الخدمة الرسمية من جهاز موثوق.',
        'For a banking code, call your bank immediately. Otherwise, open the official account recovery page on a trusted device.',
      ],
      [
        'Changez le mot de passe partout où vous le réutilisez. Déconnectez les autres sessions et activez la double authentification.',
        'بدل كلمة السر فين ما كتستعملها. خرج الأجهزة الأخرى وفعل التحقق بجوج مراحل.',
        'غيّر كلمة المرور حيث استعملتها وأنهِ الجلسات الأخرى وفعّل التحقق بخطوتين.',
        'Change the password wherever you reused it. Sign out other sessions and enable two-step verification.',
      ],
      evidence,
    ],
  },
  {
    name: ['J’ai ouvert un lien', 'حليت لينك', 'فتحت رابطًا', 'I opened a link'],
    steps: [
      [
        'Fermez la page. N’ouvrez aucun fichier téléchargé et n’accordez aucune permission.',
        'سد الصفحة. ما تحل حتى ملف تحمل وما تعطي حتى صلاحية.',
        'أغلق الصفحة ولا تفتح الملفات المنزلة أو تمنح صلاحيات.',
        'Close the page. Do not open downloads or grant permissions.',
      ],
      [
        'Si vous avez installé un programme, déconnectez l’appareil du réseau et cherchez une assistance technique de confiance.',
        'إلا ثبّتّي شي برنامج قطع النت على الجهاز وطلب المساعدة من تقني ثقة.',
        'إذا ثبّت برنامجًا فافصل الجهاز عن الشبكة واطلب مساعدة تقنية موثوقة.',
        'If you installed software, disconnect the device from the network and get help from a trusted technician.',
      ],
      [
        'Si vous avez saisi une carte ou un code, suivez aussi le parcours correspondant ci-dessus.',
        'إلا دخلتي الكارطة ولا الكود تبع حتى الخطوات ديالها لفوق.',
        'إذا أدخلت بيانات بطاقة أو رمزًا فاتبع أيضًا الخطوات الخاصة بها أعلاه.',
        'If you shared a code or card number, follow the relevant steps above as well.',
      ],
      evidence,
    ],
  },
]
