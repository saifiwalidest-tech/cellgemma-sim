export const VIDEO_DURATION = 180;

export const DUB_LANGUAGES = {
  ar: {
    code: "ar",
    bcp47: "ar-SA",
    label: "العربية (الافتراضي)",
    dir: "rtl",
    voiceHint: "صوت عربي"
  },
  fr: {
    code: "fr",
    bcp47: "fr-FR",
    label: "Français",
    dir: "ltr",
    voiceHint: "Voix française"
  },
  en: {
    code: "en",
    bcp47: "en-US",
    label: "English",
    dir: "ltr",
    voiceHint: "English voice"
  },
  zgh: {
    code: "zgh",
    bcp47: "zgh-MA",
    label: "ⵜⴰⵎⴰⵣⵉⵖⵜ (الأمازيغية)",
    dir: "ltr",
    voiceHint: "Tamazight (Tifinagh + Latin)"
  }
};

export const CHAPTERS = [
  {
    id: "evasion",
    index: 1,
    startSec: 0,
    endSec: 30,
    simPreset: { phase: "evasion", category: "molecule", agentId: "cg-sensitizer-a", dose: 75, hours: 24, treatmentApplied: false, cartActive: true },
    title: {
      ar: "1. لماذا تقاوم الخلية السرطانية العلاج المناعي؟",
      fr: "1. Pourquoi la cellule cancéreuse résiste à l'immunothérapie",
      en: "1. Why Some Cancer Cells Evade Immunotherapy",
      zgh: "1. ⵎⴰⵖⴼ ⵜⵜⴰⴳⵉ ⵜⵖⵔⴰⵙⵜ ⵏ ⵓⴽⵓⵏⵙⵉⵔ ⴰⵙⴰⴼⴰⵔ?"
    },
    text: {
      ar: "في هذا المشهد نرى خلية سرطانية تواجه خلايا CAR-T المناعية. المشكلة ليست في ضعف العلاج المناعي نفسه، بل لأن الخلية السرطانية تخفي على سطحها البروتين المستهدف المسمى GPNMB، فتمر الخلايا المناعية بجانبها دون أن تتعرف عليها أو تهاجمها.",
      fr: "Dans cette scène, une cellule cancéreuse fait face aux cellules immunitaires CAR-T. Le problème ne vient pas de la faiblesse du traitement, mais du fait que la tumeur n'exprime pas assez la protéine cible GPNMB à sa surface.",
      en: "Here a cancer cell faces CAR-T immune cells. The issue is not that the therapy is weak, but that the tumor hides the target protein GPNMB on its surface, so immune cells pass by without recognizing it.",
      zgh: "ⴰⴷ ⵏⵥⵔ ⵜⴰⵖⵔⴰⵙⵜ ⵏ ⵓⴽⵓⵏⵙⵉⵔ ⵎⴳⴰⵍ CAR-T. ⵓⵔ ⵜⴻⵜⵜⵉⵍⵉ ⵜⵓⵜⵔⴰ ⵖⴼ ⵜⵖⵔⴰⵙⵜ ⴰⵛⴽⵓ ⵜⴻⴼⴼⵔ ⴰⴱⵔⵓⵜⵉⵏ GPNMB ⵖⴼ ⵓⴷⵎ ⵏⵏⵙ. (Ad nzer taghrast n ukunsir mgal CAR-T, teffer GPNMB)."
    }
  },
  {
    id: "cellgemma",
    index: 2,
    startSec: 30,
    endSec: 60,
    simPreset: { phase: "screen", category: "molecule", agentId: "cg-sensitizer-a", dose: 75, hours: 24, treatmentApplied: true, cartActive: false },
    title: {
      ar: "2. دخول نموذج CellGemma للمحاكاة الرقمية",
      fr: "2. L'arrivée de CellGemma pour la simulation numérique",
      en: "2. Introducing CellGemma Virtual Cell Simulation",
      zgh: "2. ⴰⵎⵓⴷⵉⵍ CellGemma ⵉ ⵓⵙⵎⴰⵍ ⴰⵎⵓⵟⵟⵓⵏ"
    },
    text: {
      ar: "بدلاً من اختبار آلاف المركبات واحداً تلو الآخر في المختبر، طوّرت Google DeepMind نموذج CellGemma المبني على معمارية Gemma 4 E4B، ودربته على أكثر من 564 مليون حالة خلوية ليتنبأ باستجابة الخلايا قبل التجارب الفعلية.",
      fr: "Au lieu de tester des milliers de molécules une à une au laboratoire, Google DeepMind a conçu CellGemma sur Gemma 4 E4B et l'a entraîné sur plus de 564 millions d'états cellulaires pour simuler les réponses à l'avance.",
      en: "Instead of testing thousands of compounds one by one in the lab, Google DeepMind built CellGemma on Gemma 4 E4B and trained it on over 564 million cellular states to simulate cell responses before wet-lab trials.",
      zgh: "ⵉⵏⵓ ⵉ ⵓⵔⵎⵎⵓⵙ ⵏ ⵉⴼⴹⴰⵏ ⵏ ⵉⵙⴰⴼⴰⵔⵏ ⴳ ⵜⵎⵙⵏⴰⴼⵜ, CellGemma ⵢⵓⵙⴰ ⴷ ⵖⴼ Gemma 4 E4B ⵙ 564 ⵏ ⵉⵎⵍⵢⵓⵏⵏ ⵏ ⵉⵡⵏⴰⴹⵏ ⵉⵖⵔⴰⵙⵏ. (CellGemma yettwabna f Gemma 4 E4B s 564M n waddaden)."
    }
  },
  {
    id: "perturbations",
    index: 3,
    startSec: 60,
    endSec: 90,
    simPreset: { phase: "screen", category: "crispr", agentId: "crispr-a-gpnmb", dose: 80, hours: 20, treatmentApplied: true, cartActive: false },
    title: {
      ar: "3. أربعة أنواع من التدخلات وتتبع التغير الجيني",
      fr: "3. Quatre types d'interventions et suivi génétique",
      en: "3. Four Perturbation Classes and Gene Attribution",
      zgh: "3. ⴽⴽⵓⵥ ⵏ ⵉⵏⴰⵡⵏ ⵏ ⵓⵙⵓⵜⵜⵍ ⴷ ⵓⵎⵣⵔⵓⵢ ⴰⵊⵉⵏⵉ"
    },
    text: {
      ar: "يتنبأ CellGemma بأربعة تدخلات: الأدوية الجزيئية الصغيرة، وبروتينات الإشارات المناعية السيتوكينات، وتعديلات CRISPR الجينية، وعلاجات بيانات أورام المرضى. كما يعزل التغيرات الجينية الناتجة عن التدخل لفهم سبب كسر المقاومة.",
      fr: "CellGemma prédit quatre interventions: petites molécules, cytokines immunitaires, édition CRISPR et traitements issus des tumeurs de patients, tout en identifiant les changements génétiques spécifiques dus au traitement.",
      en: "CellGemma predicts four perturbation types: small-molecule drugs, immune cytokines, CRISPR edits, and patient tumor-derived therapies, while attributing the exact gene changes caused by each intervention.",
      zgh: "CellGemma ⵉⵜⵜⵙⵏⴼⵍ ⴽⴽⵓⵥ ⵏ ⵉⴱⵔⵉⴷⵏ: ⵉⵙⴰⴼⴰⵔⵏ ⵉⵎⵥⵥⵢⴰⵏⵏ, ⵉⵙⵉⵜⵓⴽⵉⵏⵏ, CRISPR, ⴷ ⵉⵙⴼⴽⴰ ⵏ ⵉⵎⵓⴹⴰⵏ. (Kkuž n ibriḍen: isafaren, cytokines, CRISPR, d imudan)."
    }
  },
  {
    id: "screening",
    index: 4,
    startSec: 90,
    endSec: 120,
    simPreset: { phase: "priming", category: "molecule", agentId: "cg-sensitizer-a", dose: 85, hours: 24, treatmentApplied: true, cartActive: false },
    title: {
      ar: "4. أكثر من مليون محاكاة لرفع بروتين GPNMB",
      fr: "4. Plus d'un million de simulations pour révéler GPNMB",
      en: "4. Over One Million Simulations to Raise GPNMB",
      zgh: "4. ⵓⴳⴳⴰⵔ ⵏ ⵢⵉⵡⵏ ⵓⵎⵍⵢⵓⵏ ⵏ ⵉⵙⵎⴰⵍⵏ ⵉ GPNMB"
    },
    text: {
      ar: "بالتعاون مع باحثين من جامعة بنسلفانيا، أجرى الفريق أكثر من مليون محاكاة افتراضية بحثاً عن مركبات ترفع ظهور بروتين GPNMB على سطح الخلية السرطانية، ثم اقترح النموذج أفضل المرشحات لنقلها إلى المختبر.",
      fr: "En collaboration avec l'Université de Pennsylvanie, l'équipe a exécuté plus d'un million de simulations virtuelles pour trouver des composés capables d'augmenter GPNMB à la surface tumorale avant les essais en laboratoire.",
      en: "Working with researchers at the University of Pennsylvania, the team ran over one million virtual simulations to find compounds that boost surface GPNMB, then prioritized top candidates for lab validation.",
      zgh: "ⵙ ⵜⵡⵉⵙⵉ ⵏ ⵜⵙⴷⴰⵡⵉⵜ ⵏ Pennsylvania, ⵙⴽⵔⵏ ⵓⴳⴳⴰⵔ ⵏ 1M ⵏ ⵉⵙⵎⴰⵍⵏ ⴰⴼⴰⴷ ⴰⴷ ⴰⴼⵏ ⵉⵙⴰⴼⴰⵔⵏ ⵉⵙⵙⴰⵍⴰⵢⵏ GPNMB. (Uggar n 1M n ismalen i ussali n GPNMB)."
    }
  },
  {
    id: "priming-lysis",
    index: 5,
    startSec: 120,
    endSec: 150,
    simPreset: { phase: "lysis", category: "molecule", agentId: "cg-sensitizer-a", dose: 90, hours: 28, treatmentApplied: true, cartActive: true },
    title: {
      ar: "5. التجهيز المسبق وتدمير الخلية عبر CAR-T",
      fr: "5. Pré-traitement et destruction par les cellules CAR-T",
      en: "5. Pre-Treatment Priming and CAR-T Destruction",
      zgh: "5. ⴰⵙⵓⵊⴷ ⴰⵎⵣⵡⴰⵔⵓ ⴷ ⵜⵏⵖⵉ ⵙ CAR-T"
    },
    text: {
      ar: "في التجارب المعملية، نجحت مركبات مختارة في زيادة GPNMB على سطح الخلايا السرطانية. وبمجرد تجهيزها مسبقاً بهذه المركبات، استطاعت خلايا CAR-T الارتباط بها وتدميرها بعدما كانت مقاومة تماماً.",
      fr: "Au laboratoire, certains composés ont augmenté GPNMB à la surface des cellules cancéreuses. Ce pré-traitement a permis aux cellules CAR-T de reconnaître et de détruire des tumeurs auparavant résistantes.",
      en: "In lab experiments, selected compounds raised surface GPNMB on cancer cells. Pre-treating those resistant cells enabled CAR-T cells to lock onto the target and destroy them.",
      zgh: "ⴳ ⵜⵎⵙⵏⴰⴼⵜ, ⵙⵙⴰⵍⵉⵏ ⵉⵙⴰⴼⴰⵔⵏ GPNMB ⵖⴼ ⵜⵖⵔⴰⵙⵜ; ⴷⵖⵉ ⵜⵣⵎⵔ CAR-T ⴰⴷ ⵜⵜ ⵜⴰⵎⵥ ⴷ ⴰⴷ ⵜⵜ ⵜⵏⵖ. (G tmsnaft, CAR-T tessen d tengha taghrast)."
    }
  },
  {
    id: "scope-open",
    index: 6,
    startSec: 150,
    endSec: 180,
    simPreset: { phase: "lysis", category: "patient", agentId: "patient-primed-profile", dose: 85, hours: 24, treatmentApplied: true, cartActive: true },
    title: {
      ar: "6. إتاحة مفتوحة والفرق عن التجارب السريرية",
      fr: "6. Accès ouvert Apache 2.0 et limites de l'étude",
      en: "6. Open-Weights Access and Scientific Scope",
      zgh: "6. ⴰⵏⵓⵔⵣⵎ ⵏ Apache 2.0 ⴷ ⵜⵉⵍⵉⵜ ⵜⴰⵎⴰⵙⵙⴰⵏⵜ"
    },
    text: {
      ar: "أُطلق CellGemma بأوزان مفتوحة بترخيص Apache 2.0 ليعمل على بطاقة رسومية واحدة. لكن تذكّر: هذه النتائج إثبات مفهوم في خلايا مخبرية وليست تجربة سريرية على مرضى. جرب الآن لوحة المختبر بالأسفل لاختبار التدخلات بنفسك.",
      fr: "CellGemma est publié en poids ouverts sous licence Apache 2.0 et tourne sur un seul GPU. Rappel essentiel: ces résultats sont une preuve de concept in vitro, et non un essai clinique. Testez maintenant le laboratoire interactif.",
      en: "CellGemma is released with open weights under Apache 2.0 to run on a single modern GPU. Remember: these results are an in-vitro proof of concept, not a clinical trial. Try the interactive lab below to test interventions yourself.",
      zgh: "CellGemma ⵉⵍⵍⴰ ⵙ Apache 2.0 ⵖⴼ ⵢⵉⵡⵜ ⵜⴽⴰⵕⴹⴰ GPU. ⵎⴰⵛⴰ ⵡⴰⴷ ⴷ ⴰⵙⵏⵓⴱⴳ ⴳ ⵜⵎⵙⵏⴰⴼⵜ ⵡⴰⵀⴰ, ⵓⵔ ⵉⴳⵉ ⴰⵔⵎⵎⵓⵙ ⵖⴼ ⵉⵎⵓⴹⴰⵏ. (Apache 2.0, armmus g tmsnaft waha)."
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
