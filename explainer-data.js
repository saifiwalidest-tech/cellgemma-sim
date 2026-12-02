export const VIDEO_DURATION = 180;

export const DUB_LANGUAGES = {
  ar: {
    code: "ar",
    bcp47: "ar-SA",
    label: "العربية (الافتراضي)",
    dir: "rtl",
    audioUrl: "audio/narration-ar.mp3",
    voiceLabel: "صوت بشري عصبي (ar-SA-HamedNeural)"
  },
  fr: {
    code: "fr",
    bcp47: "fr-FR",
    label: "Français",
    dir: "ltr",
    audioUrl: "audio/narration-fr.mp3",
    voiceLabel: "Voix neurale humaine (fr-FR-YvesNeural)"
  },
  en: {
    code: "en",
    bcp47: "en-US",
    label: "English",
    dir: "ltr",
    audioUrl: "audio/narration-en.mp3",
    voiceLabel: "Human neural voice (en-US-AndrewMultilingualNeural)"
  },
  zgh: {
    code: "zgh",
    bcp47: "zgh-MA",
    label: "ⵜⴰⵎⴰⵣⵉⵖⵜ (الأمازيغية)",
    dir: "ltr",
    audioUrl: "audio/narration-zgh.mp3",
    voiceLabel: "صوت بشري شمال إفريقي (Tamazight)"
  }
};

export const CHAPTERS = [
  {
    id: "evasion",
    index: 1,
    startSec: 0,
    endSec: 30,
    simPreset: {
      phase: "evasion",
      category: "molecule",
      agentId: "cg-sensitizer-a",
      dose: 75,
      hours: 24,
      treatmentApplied: false,
      cartActive: true
    },
    title: {
      ar: "1. لماذا تقاوم الخلية السرطانية العلاج المناعي؟",
      fr: "1. Pourquoi certaines cellules tumorales résistent à l'immunothérapie",
      en: "1. Why Some Cancer Cells Evade Immunotherapy",
      zgh: "1. ⵎⴰⵖⴼ ⵜⵜⴰⴳⵉ ⵜⵖⵔⴰⵙⵜ ⵏ ⵓⴽⵓⵏⵙⵉⵔ ⴰⵙⴰⴼⴰⵔ?"
    },
    text: {
      ar: "أهلاً بكم في عرض saifistudio التفاعلي. تبدأ المشكلة عندما تقاوم بعض الخلايا السرطانية العلاج المناعي، ليس لأن خلايا CAR-T ضعيفة، بل لأن الورم يقلل ظهور بروتين GPNMB على غشائه الخارجي، فتمر الخلايا المناعية بجانبه دون أن ترصده أو تهاجمه.",
      fr: "Bienvenue dans la présentation interactive de saifistudio. Certaines cellules cancéreuses résistent à l'immunothérapie non pas parce que les cellules CAR-T sont faibles, mais parce que la tumeur masque la protéine cible GPNMB à sa surface, empêchant toute reconnaissance immunitaire.",
      en: "Welcome to saifistudio's interactive explainer. Some cancer cells resist immunotherapy not because CAR-T cells are weak, but because the tumor suppresses the target protein GPNMB on its outer membrane, allowing it to stay hidden from immune attack.",
      zgh: "ⴰⵏⵙⵓⴼ ⵖⵓⵔ saifistudio. ⵜⵉⵖⵔⴰⵙⵉⵏ ⵏ ⵓⴽⵓⵏⵙⵉⵔ ⵜⵜⴰⴳⵉⵏⵜ ⴰⵙⴰⴼⴰⵔ ⴰⵎⵏⴰⵄⵉ, ⵓⵔ ⴷ ⴰⵛⴽⵓ CAR-T ⵉⴹⵄⴼ, ⵎⴰⵛⴰ ⴰⵛⴽⵓ ⵜⴰⵖⵔⴰⵙⵜ ⵜⴻⴼⴼⵔ ⴰⴱⵔⵓⵜⵉⵏ GPNMB ⵖⴼ ⵓⴷⵎ ⵏⵏⵙ. (Ansuf ghur saifistudio: taghrast teffer GPNMB f udem nns)."
    },
    ttsText: {
      ar: "أهلاً بكم في العرضِ التفاعليِّ من سَيفي ستوديو. تبدأُ القصةُ عندما تُقاوِمُ بعضُ الخلايا السرطانيةِ العلاجَ المناعيّ، ليسَ لأنَّ خلايا كارْ تي ضعيفةٌ، بلْ لأنَّ الخليةَ تُخفي على سطحِها البروتينَ المستهدَفَ جي بي إِنْ إِمْ بي، فتمرُّ الخلايا المناعيةُ دونَ أنْ تتعرَّفَ عليها.",
      fr: "Bienvenue dans la présentation interactive de saifi studio. Certaines cellules cancéreuses résistent à l'immunothérapie non pas parce que les cellules CAR T sont faibles, mais parce que la tumeur cache la protéine cible G P N M B à sa surface, empêchant le système immunitaire de la détecter.",
      en: "Welcome to saifi studio's interactive explainer. Some cancer cells resist immunotherapy not because CAR T cells are weak, but because the tumor hides the target protein G P N M B on its outer surface, leaving immune cells unable to recognize or attack it.",
      zgh: "أَنسُوفْ يِسْوَنْ غُورْ سَيفي سْتُودْيُو. ثَاغْرَاسْتْ نْ أوكونْسِيرْ تْتَاگِي أَسَافَارْ، مَاشِي أَشْكُو ثِيغْرَاسِينْ نْ كارْ تِي ضَعِيفَنْتْ، وَانَاگْ أَشْكُو ثَاغْرَاسْتْ ثَفَّرْ أَبْرُوتِينْ جِي بِي إِنْ إِمْ بِي غَفْ أُودَمْ نَّسْ، غَفْ أَيَا أُورْ تْزَمَّارْ ثْمْنَايْتْ أَتْ تْعَقَّلْ."
    }
  },
  {
    id: "cellgemma",
    index: 2,
    startSec: 30,
    endSec: 60,
    simPreset: {
      phase: "screen",
      category: "molecule",
      agentId: "cg-sensitizer-a",
      dose: 75,
      hours: 24,
      treatmentApplied: true,
      cartActive: false
    },
    title: {
      ar: "2. نموذج CellGemma: محاكاة رقمية قبل المختبر",
      fr: "2. CellGemma: simuler la réponse cellulaire avant le laboratoire",
      en: "2. CellGemma: Virtual Cell Simulation Before the Lab",
      zgh: "2. ⴰⵎⵓⴷⵉⵍ CellGemma: ⴰⵙⵎⴰⵍ ⴰⵎⵓⵟⵟⵓⵏ ⴷⴰⵜ ⵏ ⵜⵎⵙⵏⴰⴼⵜ"
    },
    text: {
      ar: "بدلاً من اختبار آلاف الأدوية عشوائياً في المختبر، طوّرت Google DeepMind نموذج CellGemma المبني على معمارية Gemma 4 E4B، ودربته على أكثر من 564 مليون حالة خلوية للتنبؤ بكيفية استجابة الخلايا للأدوية قبل إنفاق الوقت والتكلفة.",
      fr: "Au lieu de tester des milliers de médicaments au hasard, Google DeepMind a développé CellGemma sur l'architecture Gemma 4 E4B et l'a entraîné sur plus de 564 millions d'états cellulaires afin de prédire la réaction des cellules avant l'expérimentation réelle.",
      en: "Instead of testing thousands of drugs by trial and error, Google DeepMind built CellGemma on the Gemma 4 E4B architecture and trained it on over 564 million cellular states to predict how human cells respond before running costly lab assays.",
      zgh: "ⵉⵏⵓ ⵉ ⵓⵔⵎⵎⵓⵙ ⵏ ⵉⴼⴹⴰⵏ ⵏ ⵉⵙⴰⴼⴰⵔⵏ ⴳ ⵜⵎⵙⵏⴰⴼⵜ, Google DeepMind ⵜⵙⴽⵔ CellGemma ⵖⴼ Gemma 4 E4B ⵙ 564 ⵏ ⵉⵎⵍⵢⵓⵏⵏ ⵏ ⵉⵡⵏⴰⴹⵏ ⵉⵖⵔⴰⵙⵏ. (CellGemma yettwabna f Gemma 4 E4B s 564M n waddaden)."
    },
    ttsText: {
      ar: "بدلاً منْ تجربةِ آلافِ الأدويةِ واحداً تلوَ الآخرْ داخلَ المختبرِ، طوَّرتْ غوغلْ ديبْ مايندْ نموذجَ سِلْ جِيمَا المبنيَّ على معماريةِ جِيمَا أربعةْ إي فورْ بي، ودَرَّبَتْهُ على أكثرَ منْ خمسِمئةٍ وأربعةٍ وستينَ مليونَ حالةٍ خلويةٍ للتنبؤِ باستجابةِ الخلايا أولاً.",
      fr: "Au lieu de tester des milliers de médicaments un par un au laboratoire, Google DeepMind a conçu Cell Gemma sur l'architecture Gemma 4 E 4 B, entraîné sur plus de cinq cent soixante-quatre millions d'états cellulaires pour anticiper chaque réponse biologique.",
      en: "Instead of testing thousands of drugs one by one in the wet lab, Google DeepMind developed Cell Gemma on the Gemma 4 E 4 B architecture, training it across more than five hundred sixty-four million cellular states to simulate cellular responses first.",
      zgh: "دِي بْلَاصَتْ أَنْ نْجَرَّبْ إِيفْضَانْ نْ يِسَافَارَنْ يِيوَنْ سْ يِيوَنْ، غُوغَلْ دِيبْ مَايْنْدْ ثَسْكَرْ أَمُودِيلْ سِلْ جِيمَا غَفْ جِيمَا أَرْبَعَة، يَتْوَاسْلْمَذْ غَفْ خَمْسْمْيَا وْ رَبْعَا وْ سْتِّينْ مَلْيُونْ نْ وْضْعِيَّاثْ نْ ثْغْرَاسْتْ."
    }
  },
  {
    id: "perturbations",
    index: 3,
    startSec: 60,
    endSec: 90,
    simPreset: {
      phase: "screen",
      category: "crispr",
      agentId: "crispr-a-gpnmb",
      dose: 80,
      hours: 20,
      treatmentApplied: true,
      cartActive: false
    },
    title: {
      ar: "3. أربعة تدخلات وتفسير التغيرات الجينية",
      fr: "3. Quatre types d'interventions et attribution génétique",
      en: "3. Four Perturbation Types and Gene Attribution",
      zgh: "3. ⴽⴽⵓⵥ ⵏ ⵉⵏⴰⵡⵏ ⵏ ⵓⵙⵓⵜⵜⵍ ⴷ ⵓⵎⵣⵔⵓⵢ ⴰⵊⵉⵏⵉ"
    },
    text: {
      ar: "يتنبأ النموذج باستجابة الخلية لأربعة تدخلات: الأدوية الجزيئية الصغيرة، السيتوكينات المناعية، تعديلات CRISPR الجينية، وعلاجات بيانات أورام المرضى. والأهم أنه يحدد التغيرات الجينية الناتجة تحديداً عن التدخل لفهم آليات مقاومة العلاج.",
      fr: "Le modèle prédit quatre types d'interventions: petites molécules chimiques, cytokines immunitaires, modifications génétiques CRISPR et traitements issus des tumeurs de patients. Surtout, il attribue les variations génétiques précises causées par le traitement.",
      en: "CellGemma predicts responses across four interventions: small-molecule drugs, immune cytokines, CRISPR gene edits, and patient tumor-derived therapies. Crucially, it isolates the specific gene shifts driven by each intervention to reveal resistance mechanisms.",
      zgh: "CellGemma ⵉⵜⵜⵙⵏⴼⵍ ⴽⴽⵓⵥ ⵏ ⵉⴱⵔⵉⴷⵏ: ⵉⵙⴰⴼⴰⵔⵏ ⵉⵎⵥⵥⵢⴰⵏⵏ, ⵉⵙⵉⵜⵓⴽⵉⵏⵏ, CRISPR, ⴷ ⵉⵙⴼⴽⴰ ⵏ ⵉⵎⵓⴹⴰⵏ, ⵉⵙⴽⴰⵏ ⵉⵙⵏⴼⵍⵏ ⵉⵊⵉⵏⵉⵢⵏ. (Kkuž n ibriḍen: isafaren, cytokines, CRISPR, d tneflit n ijiniyen)."
    },
    ttsText: {
      ar: "يتنبأُ سِلْ جِيمَا باستجابةِ الخلايا لأربعةِ أنواعٍ منَ التدخلاتِ: العقاقيرِ الجزيئيةِ الصغيرةِ، وبروتيناتِ السيتوكيناتِ المناعيةِ، وتعديلاتِ كْرِيسْبَرْ الجينيةِ، والعلاجاتِ المستمدةِ منْ أورامِ المرضى، معَ تحديدِ التغيراتِ الجينيةِ الدقيقةِ الناتجةِ عنِ التدخلِ.",
      fr: "Le modèle simule quatre types d'interventions: les petites molécules chimiques, les cytokines immunitaires, l'édition génétique CRISPR et les données issues de tumeurs de patients, tout en isolant les changements génétiques déclenchés par chaque traitement.",
      en: "The model predicts how cells respond to four interventions: small-molecule drugs, immune cytokines, CRISPR gene editing, and patient tumor-derived treatments, while pinpointing the exact gene-expression changes caused by the therapy.",
      zgh: "أَمُودِيلْ سِلْ جِيمَا يَتْخَمَّمْ غَفْ كُّوژْ نْ يِبْرِيذَنْ: إِيسَافَارَنْ إِيمَژْيَانَنْ، إِيسِيتُوكِينَنْ نْ ثْمْنَايْتْ، أَبَدَّلْ نْ جِينَاتْ سْ كْرِيسْبَرْ، دْ وْسَافَارْ سْ وْضْمَامْ نْ يِيمُوضَانْ، وْ يَتْبَيَّنْ ثِيغْرَا ثِيجِينِيِّينْ."
    }
  },
  {
    id: "screening",
    index: 4,
    startSec: 90,
    endSec: 120,
    simPreset: {
      phase: "priming",
      category: "molecule",
      agentId: "cg-sensitizer-a",
      dose: 85,
      hours: 24,
      treatmentApplied: true,
      cartActive: false
    },
    title: {
      ar: "4. أكثر من مليون محاكاة لاكتشاف محفزات GPNMB",
      fr: "4. Plus d'un million de simulations pour révéler GPNMB",
      en: "4. Over One Million Virtual Simulations for GPNMB",
      zgh: "4. ⵓⴳⴳⴰⵔ ⵏ ⵢⵉⵡⵏ ⵓⵎⵍⵢⵓⵏ ⵏ ⵉⵙⵎⴰⵍⵏ ⵉ GPNMB"
    },
    text: {
      ar: "بالتعاون مع باحثين من جامعة بنسلفانيا، أجرى الفريق أكثر من مليون محاكاة افتراضية بحثاً عن مركبات ترفع بروتين GPNMB على سطح الخلية السرطانية، ليقترح النموذج مجموعة مركبات واعدة تُنقل بعدها إلى التجارب المخبرية.",
      fr: "En partenariat avec l'Université de Pennsylvanie, l'équipe a mené plus d'un million de simulations virtuelles pour repérer des composés capables d'augmenter GPNMB à la surface des cellules tumorales et sélectionner les meilleurs candidats pour le laboratoire.",
      en: "Collaborating with researchers at the University of Pennsylvania, the team ran over one million virtual simulations searching for compounds that boost GPNMB on cancer cell surfaces, narrowing thousands of options to top candidates for lab validation.",
      zgh: "ⵙ ⵜⵡⵉⵙⵉ ⵏ ⵜⵙⴷⴰⵡⵉⵜ ⵏ Pennsylvania, ⵙⴽⵔⵏ ⵓⴳⴳⴰⵔ ⵏ 1M ⵏ ⵉⵙⵎⴰⵍⵏ ⴰⴼⴰⴷ ⴰⴷ ⴰⴼⵏ ⵉⵙⴰⴼⴰⵔⵏ ⵉⵙⵙⴰⵍⴰⵢⵏ GPNMB ⵖⴼ ⵜⵖⵔⴰⵙⵜ. (Uggar n 1M n ismalen d tasdawit n Pennsylvania)."
    },
    ttsText: {
      ar: "بالتعاونِ معَ باحثينَ في جامعةِ بنسلفانيا، أجرى الفريقُ أكثرَ منْ مليونِ محاكاةٍ افتراضيةٍ بحثاً عنْ مركباتٍ ترفعُ ظهورَ بروتينِ جي بي إِنْ إِمْ بي على سطحِ الخليةِ السرطانيةِ، فاقترحَ النموذجُ أفضلَ المرشحاتِ لاختبارِها في المختبرِ.",
      fr: "En collaboration avec des chercheurs de l'Université de Pennsylvanie, l'équipe a lancé plus d'un million de simulations virtuelles pour trouver des molécules capables d'augmenter la protéine G P N M B à la surface tumorale avant les tests en laboratoire.",
      en: "In collaboration with researchers at the University of Pennsylvania, the team ran over one million virtual simulations to identify compounds that elevate surface G P N M B levels, prioritizing the strongest candidates for laboratory testing.",
      zgh: "سْ ثْوِيسِي نْ يِيمْنَادِيَّنْ نْ ثْسْدَاوِيثْ نْ پِنْسِلْڤَانْيَا، سْكْرَنْ أُوغَّارْ نْ مَلْيُونْ نْ وْسْمَالْ أَفَاذْ أَذْ أَفَنْ إِيسَافَارَنْ أَرَا يَسَّالَايَنْ أَبْرُوتِينْ جِي بِي إِنْ إِمْ بِي غَفْ أُودَمْ نْ ثْغْرَاسْتْ."
    }
  },
  {
    id: "priming-lysis",
    index: 5,
    startSec: 120,
    endSec: 150,
    simPreset: {
      phase: "lysis",
      category: "molecule",
      agentId: "cg-sensitizer-a",
      dose: 90,
      hours: 28,
      treatmentApplied: true,
      cartActive: true
    },
    title: {
      ar: "5. التحضير المسبق واستهداف CAR-T في المختبر",
      fr: "5. Pré-traitement réussi et attaque ciblée par CAR-T",
      en: "5. Lab Validation: Pre-Treatment Priming Enables CAR-T Attack",
      zgh: "5. ⴰⵙⵓⵊⴷ ⴰⵎⵣⵡⴰⵔⵓ ⴷ ⵜⵏⵖⵉ ⵙ CAR-T"
    },
    text: {
      ar: "داخل المختبر، نجحت مركبات مختارة في رفع بروتين GPNMB على سطح الخلايا السرطانية. وبمجرد تجهيزها مسبقاً بهذه المركبات، استطاعت خلايا CAR-T المناعية الارتباط بها وتدميرها بعدما كانت مقاومة لهذا الهجوم.",
      fr: "Dans les expériences en laboratoire, plusieurs composés sélectionnés ont effectivement augmenté GPNMB à la surface des tumeurs. Ce pré-traitement a permis aux cellules CAR-T de cibler et détruire des cellules cancéreuses jusque-là résistantes.",
      en: "In laboratory experiments, selected compounds successfully raised surface GPNMB on cancer cells. Pre-treating those previously resistant cells enabled CAR-T immune cells to lock onto the target and destroy them.",
      zgh: "ⴳ ⵜⵎⵙⵏⴰⴼⵜ, ⵙⵙⴰⵍⵉⵏ ⵉⵙⴰⴼⴰⵔⵏ GPNMB ⵖⴼ ⵜⵖⵔⴰⵙⵜ; ⴷⵖⵉ ⵜⵣⵎⵔ CAR-T ⴰⴷ ⵜⵜ ⵜⴰⵎⵥ ⴷ ⴰⴷ ⵜⵜ ⵜⵏⵖ. (G tmsnaft, CAR-T tessen d tengha taghrast)."
    },
    ttsText: {
      ar: "وفي التجاربِ المعمليةِ، نجحتْ مركباتٌ مختارةٌ في زيادةِ ظهورِ جي بي إِنْ إِمْ بي على سطحِ الخلايا السرطانيةِ. وأدى تجهيزُ هذهِ الخلايا مسبقاً إلى جعلِ خلايا كارْ تي قادرةً على استهدافِها وتدميرِها بعدَما كانتْ مقاومةً.",
      fr: "Lors des essais en laboratoire, les composés sélectionnés ont augmenté G P N M B sur la membrane tumorale. Grâce à ce pré-traitement, les cellules CAR T ont pu cibler et détruire des cellules cancéreuses autrefois résistantes.",
      en: "Inside the laboratory, selected compounds raised surface G P N M B on cancer cells. Pre-treating those cells enabled CAR T immune cells to recognize, bind, and destroy tumors that had previously resisted attack.",
      zgh: "دِي ثْمْسْنَافْتْ، إِيسَافَارَنْ يَتْوَافْرْنَنْ سَّالَايَنْ أَبْرُوتِينْ جِي بِي إِنْ إِمْ بِي غَفْ أُودَمْ نْ ثْغْرَاسْتْ؛ سْ وْسُوجَدْ أَمَزْوَارُو، ثْزْمَرْ كارْ تِي أَتْ تَّامَژْ وْ أَتْ تْنْغْ ثَاغْرَاسْتْ يَلَّانْ ثَتَّاگِي."
    }
  },
  {
    id: "scope-open",
    index: 6,
    startSec: 150,
    endSec: 180,
    simPreset: {
      phase: "lysis",
      category: "patient",
      agentId: "patient-primed-profile",
      dose: 85,
      hours: 24,
      treatmentApplied: true,
      cartActive: true
    },
    title: {
      ar: "6. نموذج مفتوح الأوزان والفرق عن التجارب السريرية",
      fr: "6. Modèle ouvert Apache 2.0 et portée scientifique",
      en: "6. Open-Weights Access and Scientific Scope",
      zgh: "6. ⴰⵏⵓⵔⵣⵎ ⵏ Apache 2.0 ⴷ ⵜⵉⵍⵉⵜ ⵜⴰⵎⴰⵙⵙⴰⵏⵜ"
    },
    text: {
      ar: "أُطلق CellGemma بأوزان مفتوحة بترخيص Apache 2.0 ليعمل على بطاقة رسومية واحدة في محطة عمل. لكن النتائج الحالية إثبات مفهوم مخبري وليست تجربة سريرية على مرضى. جرب الآن المختبر التفاعلي في الأسفل. جميع الحقوق محفوظة لـ saifistudio.",
      fr: "CellGemma est diffusé en poids ouverts sous licence Apache 2.0 et fonctionne sur un seul GPU moderne. Rappel essentiel: ces résultats constituent une preuve de concept en laboratoire et non un essai clinique. Tous droits réservés à saifistudio.",
      en: "CellGemma is released as an open-weights model under Apache 2.0 to run on a single workstation GPU. Crucially, these findings are an in-vitro proof of concept, not a clinical trial. Explore the interactive lab below. Copyright saifistudio.",
      zgh: "CellGemma ⵉⵍⵍⴰ ⵙ Apache 2.0 ⵖⴼ ⵢⵉⵡⵜ GPU. ⵎⴰⵛⴰ ⵡⴰⴷ ⴷ ⴰⵙⵏⵓⴱⴳ ⴳ ⵜⵎⵙⵏⴰⴼⵜ ⵡⴰⵀⴰ, ⵓⵔ ⵉⴳⵉ ⴰⵔⵎⵎⵓⵙ ⵖⴼ ⵉⵎⵓⴹⴰⵏ. ⵉⵣⵔⴼⴰⵏ ⵉ saifistudio. (Apache 2.0, armmus g tmsnaft waha. saifistudio)."
    },
    ttsText: {
      ar: "أُطلقَ سِلْ جِيمَا كنموذجٍ مفتوحِ الأوزانِ بترخيصِ أَبَاتْشِي اثنانِ فاصِلَة صِفْر ليعملَ على بطاقةٍ رسوميةٍ واحدةٍ. لكنْ تذكّرْ: النتائجُ إثباتُ مفهومٍ في خلايا مخبريةٍ وليستْ تجربةً سريريةً على مرضى. جَرِّبِ المختبرَ التفاعليَّ الآن، معَ تحياتِ سَيفي ستوديو.",
      fr: "Cell Gemma est publié en poids ouverts sous licence Apache deux point zéro pour tourner sur une seule carte graphique. Rappel important: il s'agit d'une preuve de concept in vitro et non d'un essai clinique. Explorez le laboratoire interactif de saifi studio.",
      en: "Cell Gemma is released as an open-weights model under Apache two point zero to run on a single modern GPU. Remember, these results are an in-vitro proof of concept, not a clinical trial. Explore the live simulator below, crafted by saifi studio.",
      zgh: "سِلْ جِيمَا يَلَّا سْ أَبَاتْشِي زِيرُو بْوَانْ دُو غَفْ يِيوَتْ ثْكَارْضَا جِي پِي يُو. مَاشَا أَيَا ذْ أَسْنُوبَگْ دِي ثْمْسْنَافْتْ وَاحَاسْ، أُورْ يِگِي شَا أَرَمُّوسْ غَفْ يِيمُوضَانْ. جَرَّبْ أَسْمَالْ نْ سَيفي سْتُودْيُو دَا."
    }
  }
];

export function formatTimestamp(seconds) {
  const s = Math.max(0, Math.min(VIDEO_DURATION, Math.floor(seconds)));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function getChapterAtTime(seconds) {
  const clamped = Math.max(0, Math.min(VIDEO_DURATION - 0.001, seconds));
  return (
    CHAPTERS.find((ch) => clamped >= ch.startSec && clamped < ch.endSec) ||
    CHAPTERS[CHAPTERS.length - 1]
  );
}
