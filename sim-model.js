export const INTERVENTIONS = {
  molecule: [
    {
      id: "cg-sensitizer-a",
      name: "مرشح CellGemma جزيئي (محفز GPNMB)",
      description: "محاكاة لمركب جزيئي صغير اختير عبر الفحص الافتراضي لرفع نسخ GPNMB ونقله إلى غشاء الخلية السرطانية.",
      potency: 0.92,
      onsetHours: 12,
      pathway: "MITF / TFEB التنشيطي",
      genes: [
        { symbol: "GPNMB", delta: "+4.2x", direction: "up", role: "بروتين السطح المستهدف لـ CAR-T" },
        { symbol: "MITF", delta: "+2.4x", direction: "up", role: "عامل نسخ منشط لـ GPNMB" },
        { symbol: "CTSD", delta: "+1.5x", direction: "up", role: "تجهيز ونقل الليزوزوم والغشاء" },
        { symbol: "BCL2", delta: "-1.3x", direction: "down", role: "انخفاض مسار مقاومة الموت الخلوي" }
      ]
    },
    {
      id: "mol-decoy",
      name: "مركب مرجعي غير فعال (ضابط سلبي)",
      description: "جزيء افتراضي لم يحقق استجابة كافية في محاكاة CellGemma، وتبقى الخلية معه قادرة على التخفّي.",
      potency: 0.14,
      onsetHours: 24,
      pathway: "تأثير طفيف عابر",
      genes: [
        { symbol: "GPNMB", delta: "+0.1x", direction: "neutral", role: "دون عتبة التعرف المناعي" },
        { symbol: "MITF", delta: "+0.1x", direction: "neutral", role: "لا يوجد تحفيز نسخي" },
        { symbol: "BCL2", delta: "0.0x", direction: "neutral", role: "بقاء المقاومة الخلوية" }
      ]
    }
  ],
  cytokine: [
    {
      id: "cyto-ifn-axis",
      name: "إشارة سيتوكينية مهيئة (IFN-γ / IL-21 افتراضي)",
      description: "محاكاة لتدخل ببروتينات الإشارات المناعية لرفع القابلية للاستهداف وزيادة ظهور المستضدات السطحية.",
      potency: 0.78,
      onsetHours: 16,
      pathway: "JAK / STAT1 المناعي",
      genes: [
        { symbol: "GPNMB", delta: "+2.9x", direction: "up", role: "تحفيز الظهور الغشائي" },
        { symbol: "STAT1", delta: "+3.1x", direction: "up", role: "ناقل إشارة الاستجابة السيتوكينية" },
        { symbol: "HLA-A", delta: "+2.1x", direction: "up", role: "تعزيز العرض المناعي السطحي" }
      ]
    },
    {
      id: "cyto-il10-suppressive",
      name: "سيتوكين مثبط للمناعة (ضابط مقاوم)",
      description: "يمثل إشارة مثبطة في البيئة الورمية تقلل فاعلية الخلايا المناعية ولا ترفع GPNMB.",
      potency: 0.08,
      onsetHours: 20,
      pathway: "مسار تثبيط مناعي",
      genes: [
        { symbol: "GPNMB", delta: "-0.2x", direction: "down", role: "انخفاض إضافي في العرض السطحي" },
        { symbol: "SOCS3", delta: "+1.9x", direction: "up", role: "كبح إشارات التنشيط المناعي" }
      ]
    }
  ],
  crispr: [
    {
      id: "crispr-a-gpnmb",
      name: "تعديل CRISPRa المنشط لمحفز GPNMB",
      description: "محاكاة لاستخدام CRISPR الموجّه نحو محفز جين GPNMB لإثبات أن رفع البروتين يعيد حساسية الخلية لـ CAR-T.",
      potency: 0.96,
      onsetHours: 10,
      pathway: "تنشيط نسخي مباشر للمحفز",
      genes: [
        { symbol: "GPNMB", delta: "+5.1x", direction: "up", role: "نسخ مباشر مرتفع عند المحفز" },
        { symbol: "LAMP1", delta: "+1.4x", direction: "up", role: "تيسير النقل إلى الغشاء الخارجي" },
        { symbol: "MYC", delta: "0.0x", direction: "neutral", role: "تدخل محصور دون تغيّر عام واسع" }
      ]
    },
    {
      id: "crispr-sg-control",
      name: "دليل CRISPR غير مستهدف (Non-targeting Control)",
      description: "دليل مقارن لا يرتبط بجين GPNMB، يُستخدم في التجارب للتحقق من خصوصية الاستجابة.",
      potency: 0.05,
      onsetHours: 12,
      pathway: "خط الأساس المرجعي",
      genes: [
        { symbol: "GPNMB", delta: "0.0x", direction: "neutral", role: "ثبات المستوى القاعدي المنخفض" }
      ]
    }
  ],
  patient: [
    {
      id: "patient-primed-profile",
      name: "نسيج ورم مريض مهيأ (استجابة مرتفعة)",
      description: "محاكاة لبيانات ورم مريض يُظهر ارتفاعاً في GPNMB بعد التحضير الدوائي المسبق في نموذج CellGemma.",
      potency: 0.85,
      onsetHours: 18,
      pathway: "توقيع استجابة مريض إيجابي",
      genes: [
        { symbol: "GPNMB", delta: "+3.5x", direction: "up", role: "استعادة الهدف السطحي في العينة" },
        { symbol: "TFEB", delta: "+2.0x", direction: "up", role: "تفعيل المحور الليزوزومي" },
        { symbol: "CD274", delta: "-0.6x", direction: "down", role: "تراجع إشارة التهرب المساعدة" }
      ]
    },
    {
      id: "patient-refractory-clone",
      name: "نسيلة ورم مقاومة شديدة التخفي",
      description: "محاكاة لعينة ورم ذات كبت عميق لمسار GPNMB تحتاج جرعة أعلى أو تدخلاً مركباً.",
      potency: 0.34,
      onsetHours: 28,
      pathway: "مقاومة فوق جينية عميقة",
      genes: [
        { symbol: "GPNMB", delta: "+0.7x", direction: "neutral", role: "استجابة جزئية دون عتبة الهجوم" },
        { symbol: "EZH2", delta: "+1.8x", direction: "up", role: "استمرار الكبت فوق الجيني" }
      ]
    }
  ]
};

export function findIntervention(category, agentId) {
  const list = INTERVENTIONS[category] || [];
  return list.find((item) => item.id === agentId) || list[0];
}

export function computeTargetGpnmb({ potency, dose, hours, onsetHours }) {
  const baseline = 8;
  const clampedDose = Math.max(0, Math.min(100, dose)) / 100;
  const clampedHours = Math.max(0, Math.min(48, hours));
  if (clampedDose === 0 || clampedHours === 0) return baseline;
  const timeFactor = 1 - Math.exp(-clampedHours / Math.max(4, onsetHours));
  const boost = 84 * potency * Math.pow(clampedDose, 0.85) * timeFactor;
  return Math.round(Math.min(96, baseline + boost));
}

export function computeCarTBinding(gpnmbPct, cartActive) {
  if (!cartActive) return 0;
  if (gpnmbPct < 24) return Math.round(gpnmbPct * 0.45);
  const normalized = (gpnmbPct - 24) / 72;
  return Math.round(Math.min(95, 14 + 81 * Math.pow(normalized, 0.82)));
}

export function createInitialSimState() {
  return {
    running: true,
    phase: "evasion",
    category: "molecule",
    agentId: "cg-sensitizer-a",
    dose: 75,
    hours: 24,
    treatmentApplied: false,
    cartActive: true,
    gpnmbPct: 8,
    targetGpnmbPct: 8,
    bindingPct: 4,
    viabilityPct: 100,
    tick: 0,
    synapsesCount: 0,
    granulesDelivered: 0,
    history: [{ gpnmb: 8, viability: 100 }],
    selectedEntity: null
  };
}

export function stepSimState(state, dtSeconds = 0.05) {
  const intervention = findIntervention(state.category, state.agentId);
  const target = state.treatmentApplied
    ? computeTargetGpnmb({
        potency: intervention.potency,
        dose: state.dose,
        hours: state.hours,
        onsetHours: intervention.onsetHours
      })
    : 8;

  state.targetGpnmbPct = target;
  const rate = Math.min(1, dtSeconds * 2.2);
  state.gpnmbPct += (target - state.gpnmbPct) * rate;
  if (Math.abs(target - state.gpnmbPct) < 0.2) state.gpnmbPct = target;

  const roundedGpnmb = Math.round(state.gpnmbPct);
  state.bindingPct = computeCarTBinding(roundedGpnmb, state.cartActive);

  if (state.cartActive && state.bindingPct >= 32 && state.viabilityPct > 8) {
    const killRate = ((state.bindingPct - 25) / 70) * 14 * dtSeconds;
    state.viabilityPct = Math.max(6, state.viabilityPct - killRate);
  } else if (!state.cartActive && state.viabilityPct < 100 && state.viabilityPct > 12) {
    state.viabilityPct = Math.min(100, state.viabilityPct + 2.5 * dtSeconds);
  }

  state.tick += 1;
  if (state.tick % 8 === 0) {
    state.history.push({
      gpnmb: roundedGpnmb,
      viability: Math.round(state.viabilityPct)
    });
    if (state.history.length > 40) state.history.shift();
  }

  return state;
}

export function runVirtualScreen(dose, hours) {
  const results = [];
  for (const [category, items] of Object.entries(INTERVENTIONS)) {
    for (const item of items) {
      const gpnmb = computeTargetGpnmb({
        potency: item.potency,
        dose,
        hours,
        onsetHours: item.onsetHours
      });
      const binding = computeCarTBinding(gpnmb, true);
      results.push({
        category,
        id: item.id,
        name: item.name,
        gpnmb,
        binding,
        hit: gpnmb >= 45
      });
    }
  }
  return results.sort((a, b) => b.gpnmb - a.gpnmb);
}
