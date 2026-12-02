import {
  INTERVENTIONS,
  findIntervention,
  createInitialSimState,
  stepSimState,
  runVirtualScreen
} from "./sim-model.js";

const state = createInitialSimState();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const els = {
  themeToggle: document.getElementById("theme-toggle"),
  playPauseBtn: document.getElementById("play-pause-btn"),
  stepBtn: document.getElementById("step-btn"),
  resetBtn: document.getElementById("reset-btn"),
  overlayStartBtn: document.getElementById("overlay-start-btn"),
  emptyOverlay: document.getElementById("canvas-empty-overlay"),
  statusLine: document.getElementById("stage-status-line"),
  canvas: document.getElementById("cell-canvas"),
  inspectorBody: document.getElementById("inspector-body"),
  phaseBtns: Array.from(document.querySelectorAll(".phase-btn")),
  tabBtns: Array.from(document.querySelectorAll(".tab-btn")),
  agentSelect: document.getElementById("agent-select"),
  agentDesc: document.getElementById("agent-description"),
  doseRange: document.getElementById("dose-range"),
  doseOutput: document.getElementById("dose-output"),
  hoursRange: document.getElementById("hours-range"),
  hoursOutput: document.getElementById("hours-output"),
  applyBtn: document.getElementById("apply-treatment-btn"),
  toggleCartBtn: document.getElementById("toggle-cart-btn"),
  runScreenBtn: document.getElementById("run-screen-btn"),
  screeningStatus: document.getElementById("screening-status"),
  screeningResults: document.getElementById("screening-results"),
  doseWarning: document.getElementById("dose-warning"),
  metricGpnmb: document.getElementById("metric-gpnmb"),
  metricGpnmbState: document.getElementById("metric-gpnmb-state"),
  metricBinding: document.getElementById("metric-binding"),
  metricBindingState: document.getElementById("metric-binding-state"),
  metricViability: document.getElementById("metric-viability"),
  metricViabilityState: document.getElementById("metric-viability-state"),
  metricPathway: document.getElementById("metric-pathway"),
  metricPathwayState: document.getElementById("metric-pathway-state"),
  lineGpnmb: document.getElementById("line-gpnmb"),
  lineViability: document.getElementById("line-viability"),
  geneList: document.getElementById("gene-list")
};

const ctx = els.canvas.getContext("2d");

const CENTER = { x: 420, y: 260 };
const BASE_CELL_RADIUS = 108;

const vesicles = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2,
  progress: (i * 0.17) % 1,
  speed: 0.25 + (i % 4) * 0.08
}));

const cartCells = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  return {
    id: i + 1,
    x: CENTER.x + Math.cos(a) * 235,
    y: CENTER.y + Math.sin(a) * 185,
    vx: Math.cos(a + 1.4) * 38,
    vy: Math.sin(a + 1.4) * 38,
    radius: 25,
    state: "patrol",
    targetAngle: a,
    cooldown: 0
  };
});

const granules = [];

function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    bg: styles.getPropertyValue("--canvas-bg").trim(),
    ink: styles.getPropertyValue("--ink").trim(),
    muted: styles.getPropertyValue("--ink-muted").trim(),
    accent: styles.getPropertyValue("--accent").trim(),
    danger: styles.getPropertyValue("--danger").trim(),
    success: styles.getPropertyValue("--success").trim(),
    warning: styles.getPropertyValue("--warning").trim(),
    surface: styles.getPropertyValue("--surface").trim()
  };
}

function populateAgentSelect() {
  const items = INTERVENTIONS[state.category] || [];
  els.agentSelect.innerHTML = "";
  for (const item of items) {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = item.name;
    els.agentSelect.appendChild(opt);
  }
  state.agentId = items[0].id;
  els.agentDesc.textContent = items[0].description;
}

function renderGenes() {
  const intervention = findIntervention(state.category, state.agentId);
  els.geneList.innerHTML = "";
  const active = state.treatmentApplied && state.dose > 0 && state.hours > 0;
  for (const g of intervention.genes) {
    const li = document.createElement("li");
    li.className = "gene-item";
    const nameSpan = document.createElement("span");
    const code = document.createElement("code");
    code.textContent = g.symbol;
    nameSpan.appendChild(code);
    nameSpan.append(` ${g.role}`);

    const valSpan = document.createElement("strong");
    valSpan.textContent = active ? g.delta : "0.0x (أساس)";
    li.append(nameSpan, valSpan);
    els.geneList.appendChild(li);
  }
}

function setBadge(el, text, kind) {
  el.textContent = text;
  el.className = `metric-badge state-${kind}`;
}

function updateWarningBox() {
  const intervention = findIntervention(state.category, state.agentId);
  if (state.treatmentApplied && (state.dose === 0 || state.hours === 0)) {
    els.doseWarning.hidden = false;
    els.doseWarning.textContent =
      "تنبيه الجرعة: القيمة صفر تمنع التحفيز الدوائي. ارفع التركيز ومدة التحضير ثم أعد التطبيق.";
    return;
  }
  if (state.treatmentApplied && intervention.potency < 0.4) {
    els.doseWarning.hidden = false;
    els.doseWarning.textContent =
      "ملاحظة علمية: هذا المرشح لا يرفع GPNMB فوق عتبة الاستهداف في المحاكاة، لذا تفشل خلايا CAR-T في الإمساك بالخلية.";
    return;
  }
  els.doseWarning.hidden = true;
  els.doseWarning.textContent = "";
}

function updateChart() {
  const ptsG = [];
  const ptsV = [];
  const len = Math.max(2, state.history.length);
  for (let i = 0; i < state.history.length; i++) {
    const x = 34 + (i / (len - 1)) * 370;
    const yg = 108 - (state.history[i].gpnmb / 100) * 90;
    const yv = 108 - (state.history[i].viability / 100) * 90;
    ptsG.push(`${x.toFixed(1)},${yg.toFixed(1)}`);
    ptsV.push(`${x.toFixed(1)},${yv.toFixed(1)}`);
  }
  els.lineGpnmb.setAttribute("points", ptsG.join(" "));
  els.lineViability.setAttribute("points", ptsV.join(" "));
}

function updateTelemetryUI() {
  const gpnmb = Math.round(state.gpnmbPct);
  const binding = Math.round(state.bindingPct);
  const viability = Math.round(state.viabilityPct);
  const intervention = findIntervention(state.category, state.agentId);

  els.metricGpnmb.textContent = `${gpnmb}%`;
  if (gpnmb >= 45) {
    setBadge(els.metricGpnmbState, "مرتفع (قابل للرصد)", "success");
  } else if (gpnmb >= 24) {
    setBadge(els.metricGpnmbState, "متوسط جزئي", "warning");
  } else {
    setBadge(els.metricGpnmbState, "منخفض (تخفّي)", "danger");
  }

  els.metricBinding.textContent = `${binding}%`;
  if (!state.cartActive) {
    setBadge(els.metricBindingState, "CAR-T متوقف", "neutral");
  } else if (binding >= 45) {
    setBadge(els.metricBindingState, "مشبك مناعي نشط", "success");
  } else if (binding >= 20) {
    setBadge(els.metricBindingState, "ارتباط ضعيف", "warning");
  } else {
    setBadge(els.metricBindingState, "فشل التعرف", "danger");
  }

  els.metricViability.textContent = `${viability}%`;
  if (viability <= 30) {
    setBadge(els.metricViabilityState, "انحلال وتدمير", "success");
  } else if (viability < 85) {
    setBadge(els.metricViabilityState, "تضرر جارٍ", "warning");
  } else {
    setBadge(els.metricViabilityState, "مقاومة نشطة", "danger");
  }

  if (state.treatmentApplied && state.dose > 0 && state.hours > 0) {
    els.metricPathway.textContent = intervention.pathway;
    setBadge(
      els.metricPathwayState,
      intervention.potency >= 0.5 ? "تحفيز فعّال" : "استجابة ضعيفة",
      intervention.potency >= 0.5 ? "success" : "warning"
    );
  } else {
    els.metricPathway.textContent = "خامل";
    setBadge(els.metricPathwayState, "خط الأساس", "neutral");
  }

  if (viability <= 35 && state.cartActive) {
    els.statusLine.textContent =
      "النتيجة: ارتفاع GPNMB مكّن خلايا CAR-T من تكوين مشبك مناعي وتدمير الخلية السرطانية.";
  } else if (gpnmb >= 45) {
    els.statusLine.textContent =
      "التحضير المسبق ناجح: بروتين GPNMB يظهر بكثافة على الغشاء وخلايا CAR-T تبدأ الاستهداف.";
  } else if (state.treatmentApplied) {
    els.statusLine.textContent =
      "قيد المحاكاة: تقييم أثر التدخل على نسخ GPNMB وقابلية التعرف المناعي.";
  } else {
    els.statusLine.textContent =
      "الحالة الأولية: الخلية السرطانية تقاوم CAR-T بسبب انخفاض ظهور GPNMB على سطحها.";
  }

  updateChart();
  updateWarningBox();
}

function updatePhysics(dt) {
  const gpnmb = state.gpnmbPct;
  const radius = BASE_CELL_RADIUS * (0.45 + 0.55 * (state.viabilityPct / 100));

  for (const v of vesicles) {
    const speedFactor = state.treatmentApplied && state.targetGpnmbPct > 25 ? 1.5 : 0.35;
    v.progress = (v.progress + v.speed * speedFactor * dt) % 1;
  }

  for (const c of cartCells) {
    if (!state.cartActive) continue;
    c.cooldown = Math.max(0, c.cooldown - dt);

    const dx = CENTER.x - c.x;
    const dy = CENTER.y - c.y;
    const dist = Math.hypot(dx, dy) || 1;
    const dockDist = radius + c.radius + 10;

    if (gpnmb >= 35 && state.viabilityPct > 8) {
      if (dist > dockDist + 6) {
        c.state = "approaching";
        c.vx += (dx / dist) * 140 * dt;
        c.vy += (dy / dist) * 140 * dt;
      } else {
        c.state = "engaged";
        const targetX = CENTER.x - (dx / dist) * dockDist;
        const targetY = CENTER.y - (dy / dist) * dockDist;
        c.x += (targetX - c.x) * Math.min(1, dt * 6);
        c.y += (targetY - c.y) * Math.min(1, dt * 6);
        c.vx *= 0.8;
        c.vy *= 0.8;
        if (c.cooldown <= 0) {
          c.cooldown = 0.7;
          state.synapsesCount += 1;
          state.granulesDelivered += 1;
          granules.push({
            x: c.x + (dx / dist) * c.radius,
            y: c.y + (dy / dist) * c.radius,
            tx: CENTER.x + (Math.random() - 0.5) * radius * 0.5,
            ty: CENTER.y + (Math.random() - 0.5) * radius * 0.5,
            life: 1
          });
        }
      }
    } else {
      c.state = dist < dockDist + 40 ? "evaded" : "patrol";
      const tangentX = -dy / dist;
      const tangentY = dx / dist;
      const desiredRadius = 225;
      const radialPush = (desiredRadius - dist) * 0.8;
      c.vx += (tangentX * 45 - (dx / dist) * radialPush) * dt;
      c.vy += (tangentY * 45 - (dy / dist) * radialPush) * dt;
    }

    const speed = Math.hypot(c.vx, c.vy);
    const maxSpeed = 95;
    if (speed > maxSpeed) {
      c.vx = (c.vx / speed) * maxSpeed;
      c.vy = (c.vy / speed) * maxSpeed;
    }

    if (c.state !== "engaged") {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
    }

    if (c.x < 40 || c.x > els.canvas.width - 40) c.vx *= -1;
    if (c.y < 40 || c.y > els.canvas.height - 40) c.vy *= -1;
  }

  for (let i = granules.length - 1; i >= 0; i--) {
    const g = granules[i];
    g.life -= dt * 1.4;
    g.x += (g.tx - g.x) * Math.min(1, dt * 5);
    g.y += (g.ty - g.y) * Math.min(1, dt * 5);
    if (g.life <= 0) granules.splice(i, 1);
  }
}

function drawScene() {
  const colors = getThemeColors();
  const w = els.canvas.width;
  const h = els.canvas.height;
  const viabilityRatio = state.viabilityPct / 100;
  const radius = BASE_CELL_RADIUS * (0.45 + 0.55 * viabilityRatio);

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle concentric microscope field rings (purpose: spatial distance gauge for CAR-T approach)
  ctx.save();
  ctx.strokeStyle = colors.muted;
  ctx.globalAlpha = 0.14;
  ctx.setLineDash([4, 6]);
  for (const r of [165, 250]) {
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Central cancer cell membrane with slight blebbing under cytolytic damage
  const lobes = 28;
  const bleb = viabilityRatio < 0.7 ? (1 - viabilityRatio) * 14 : 2;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const wobble = Math.sin(a * 5 + state.tick * 0.08) * bleb;
    const rx = CENTER.x + Math.cos(a) * (radius + wobble);
    const ry = CENTER.y + Math.sin(a) * (radius + wobble);
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fillStyle = colors.danger;
  ctx.globalAlpha = 0.18 + 0.15 * viabilityRatio;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 3;
  ctx.strokeStyle = colors.danger;
  ctx.stroke();
  ctx.restore();

  // Cancer cell nucleus
  const nucR = radius * 0.42;
  ctx.save();
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, nucR, 0, Math.PI * 2);
  ctx.fillStyle = state.gpnmbPct >= 30 ? colors.accent : colors.danger;
  ctx.globalAlpha = state.gpnmbPct >= 30 ? 0.28 : 0.2;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2;
  ctx.strokeStyle = state.gpnmbPct >= 30 ? colors.accent : colors.danger;
  ctx.stroke();

  ctx.fillStyle = colors.ink;
  ctx.font = "bold 13px Tahoma, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("النواة (GPNMB)", CENTER.x, CENTER.y + 4);
  ctx.restore();

  // Intracellular transport vesicles carrying GPNMB to the membrane
  const activeVesicles = Math.max(2, Math.round((state.gpnmbPct / 100) * vesicles.length));
  for (let i = 0; i < activeVesicles; i++) {
    const v = vesicles[i];
    const dist = nucR + (radius - nucR - 6) * v.progress;
    const vx = CENTER.x + Math.cos(v.angle) * dist;
    const vy = CENTER.y + Math.sin(v.angle) * dist;
    ctx.beginPath();
    ctx.arc(vx, vy, 4, 0, Math.PI * 2);
    ctx.fillStyle = colors.accent;
    ctx.fill();
  }

  // Surface GPNMB antigen markers
  const markerCount = Math.max(2, Math.round((state.gpnmbPct / 100) * 34));
  for (let i = 0; i < markerCount; i++) {
    const a = (i / markerCount) * Math.PI * 2;
    const x1 = CENTER.x + Math.cos(a) * radius;
    const y1 = CENTER.y + Math.sin(a) * radius;
    const x2 = CENTER.x + Math.cos(a) * (radius + 14);
    const y2 = CENTER.y + Math.sin(a) * (radius + 14);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = colors.accent;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = colors.accent;
    ctx.fill();
  }

  // CAR-T immune cells
  if (state.cartActive) {
    for (const c of cartCells) {
      const dx = CENTER.x - c.x;
      const dy = CENTER.y - c.y;
      const angleToTumor = Math.atan2(dy, dx);

      // Synapse tether when engaged
      if (c.state === "engaged") {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(c.x + Math.cos(angleToTumor) * c.radius, c.y + Math.sin(angleToTumor) * c.radius);
        ctx.lineTo(
          CENTER.x - Math.cos(angleToTumor) * (radius + 10),
          CENTER.y - Math.sin(angleToTumor) * (radius + 10)
        );
        ctx.strokeStyle = colors.warning;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // CAR-T cell body
      ctx.save();
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fillStyle = colors.success;
      ctx.globalAlpha = 0.22;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = colors.success;
      ctx.stroke();

      // CAR receptor arm pointing toward cancer cell
      const armStart = c.radius;
      const armEnd = c.radius + 10;
      ctx.beginPath();
      ctx.moveTo(c.x + Math.cos(angleToTumor) * armStart, c.y + Math.sin(angleToTumor) * armStart);
      ctx.lineTo(c.x + Math.cos(angleToTumor) * armEnd, c.y + Math.sin(angleToTumor) * armEnd);
      ctx.strokeStyle = colors.success;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = colors.ink;
      ctx.font = "bold 11px Tahoma, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`CAR-T`, c.x, c.y + 4);
      ctx.restore();
    }
  }

  // Cytolytic granules
  for (const g of granules) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, g.life);
    ctx.beginPath();
    ctx.arc(g.x, g.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = colors.warning;
    ctx.fill();
    ctx.restore();
  }

  // Canvas corner readout
  ctx.save();
  ctx.fillStyle = colors.ink;
  ctx.font = "13px Tahoma, Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(
    `GPNMB السطحي: ${Math.round(state.gpnmbPct)}%  |  بقاء الورم: ${Math.round(state.viabilityPct)}%`,
    w - 16,
    26
  );
  ctx.restore();
}

function setPhase(phase) {
  state.phase = phase;
  for (const btn of els.phaseBtns) {
    btn.classList.toggle("is-active", btn.dataset.phase === phase);
  }
  if (phase === "evasion") {
    state.treatmentApplied = false;
    state.cartActive = true;
    state.viabilityPct = 100;
    state.gpnmbPct = 8;
    els.inspectorBody.textContent =
      "المرحلة 1 (التخفّي المناعي): بروتين GPNMB منخفض جداً (8%)، لذا لا تستطيع خلايا CAR-T تثبيت مستقبلاتها على سطح الخلية.";
  } else if (phase === "screen") {
    state.treatmentApplied = true;
    state.cartActive = false;
    els.inspectorBody.textContent =
      "المرحلة 2 (محاكاة CellGemma): اختبار التدخلات رقمياً لتقدير قدرتها على تنشيط المسارات الجينية لرفع GPNMB.";
  } else if (phase === "priming") {
    state.treatmentApplied = true;
    state.cartActive = false;
    state.viabilityPct = 100;
    els.inspectorBody.textContent =
      "المرحلة 3 (التحضير المسبق): المركب المرشح يرفع نقل GPNMB إلى السطح قبل إدخال الخلايا المناعية.";
  } else if (phase === "lysis") {
    state.treatmentApplied = true;
    state.cartActive = true;
    els.inspectorBody.textContent =
      "المرحلة 4 (الاستهداف المناعي): بعد ارتفاع GPNMB على الغشاء، تقترب خلايا CAR-T وتطلق حبيبات الإبادة.";
  }
  els.toggleCartBtn.setAttribute("aria-pressed", String(state.cartActive));
  els.toggleCartBtn.textContent = state.cartActive ? "CAR-T: نشط (6 خلايا)" : "CAR-T: متوقف (مخبري فقط)";
  renderGenes();
  updateTelemetryUI();
  drawScene();
}

function handleCanvasInspect(ev) {
  const rect = els.canvas.getBoundingClientRect();
  const scaleX = els.canvas.width / rect.width;
  const scaleY = els.canvas.height / rect.height;
  const px = (ev.clientX - rect.left) * scaleX;
  const py = (ev.clientY - rect.top) * scaleY;

  if (state.cartActive) {
    for (const c of cartCells) {
      if (Math.hypot(px - c.x, py - c.y) <= c.radius + 14) {
        const statusLabel =
          c.state === "engaged"
            ? "ملتصقة بمستقبل GPNMB وتُطلق حبيبات الإبادة"
            : c.state === "approaching"
            ? "تتجه نحو مستقبلات GPNMB"
            : "في دورية مسح (لم ترصد كثافة كافية من GPNMB)";
        els.inspectorBody.textContent = `خلية CAR-T #${c.id}: ${statusLabel}. عدد المشابك المسجلة في هذه الجلسة: ${state.synapsesCount}.`;
        return;
      }
    }
  }

  const radius = BASE_CELL_RADIUS * (0.45 + 0.55 * (state.viabilityPct / 100));
  if (Math.hypot(px - CENTER.x, py - CENTER.y) <= radius + 20) {
    const intervention = findIntervention(state.category, state.agentId);
    els.inspectorBody.textContent = `الخلية السرطانية: ظهور GPNMB = ${Math.round(state.gpnmbPct)}%، البقاء = ${Math.round(state.viabilityPct)}%، المسار النشط = ${
      state.treatmentApplied ? intervention.pathway : "خط الأساس المقاوم"
    }.`;
    return;
  }

  els.inspectorBody.textContent =
    "السائل خارج الخلوي: انقر مباشرة على الخلية السرطانية في المركز أو على إحدى خلايا CAR-T لمعاينة قراءاتها.";
}

function bindEvents() {
  els.themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    els.themeToggle.setAttribute("aria-pressed", String(!isDark));
    els.themeToggle.textContent = isDark ? "وضع المجهر المظلم" : "وضع الورق المخبري";
    drawScene();
  });

  const toggleRun = () => {
    state.running = !state.running;
    els.playPauseBtn.setAttribute("aria-pressed", String(state.running));
    els.playPauseBtn.textContent = state.running ? "إيقاف مؤقت" : "تشغيل";
    els.emptyOverlay.hidden = state.running || state.tick > 0;
  };

  els.playPauseBtn.addEventListener("click", toggleRun);
  els.overlayStartBtn.addEventListener("click", () => {
    state.running = true;
    els.playPauseBtn.setAttribute("aria-pressed", "true");
    els.playPauseBtn.textContent = "إيقاف مؤقت";
    els.emptyOverlay.hidden = true;
  });

  els.stepBtn.addEventListener("click", () => {
    stepSimState(state, 0.25);
    updatePhysics(0.25);
    updateTelemetryUI();
    drawScene();
  });

  els.resetBtn.addEventListener("click", () => {
    Object.assign(state, createInitialSimState());
    state.running = !reducedMotion;
    granules.length = 0;
    els.doseRange.value = String(state.dose);
    els.doseOutput.textContent = `${state.dose}%`;
    els.hoursRange.value = String(state.hours);
    els.hoursOutput.textContent = `${state.hours} ساعة`;
    els.screeningResults.hidden = true;
    els.screeningResults.innerHTML = "";
    els.screeningStatus.textContent =
      "جاهز لاختبار الاستجابة الافتراضية عبر الفئات الأربع ومقارنة درجة تنشيط GPNMB.";
    setPhase("evasion");
    els.playPauseBtn.setAttribute("aria-pressed", String(state.running));
    els.playPauseBtn.textContent = state.running ? "إيقاف مؤقت" : "تشغيل";
  });

  for (const btn of els.phaseBtns) {
    btn.addEventListener("click", () => setPhase(btn.dataset.phase));
  }

  for (const tab of els.tabBtns) {
    tab.addEventListener("click", () => {
      state.category = tab.dataset.category;
      for (const t of els.tabBtns) {
        const selected = t === tab;
        t.classList.toggle("is-selected", selected);
        t.setAttribute("aria-selected", String(selected));
      }
      populateAgentSelect();
      renderGenes();
      updateTelemetryUI();
    });
  }

  els.agentSelect.addEventListener("change", () => {
    state.agentId = els.agentSelect.value;
    const item = findIntervention(state.category, state.agentId);
    els.agentDesc.textContent = item.description;
    renderGenes();
    updateTelemetryUI();
  });

  els.doseRange.addEventListener("input", () => {
    state.dose = Number(els.doseRange.value);
    els.doseOutput.textContent = `${state.dose}%`;
    updateWarningBox();
  });

  els.hoursRange.addEventListener("input", () => {
    state.hours = Number(els.hoursRange.value);
    els.hoursOutput.textContent = `${state.hours} ساعة`;
    updateWarningBox();
  });

  els.applyBtn.addEventListener("click", () => {
    state.treatmentApplied = true;
    state.running = true;
    els.playPauseBtn.setAttribute("aria-pressed", "true");
    els.playPauseBtn.textContent = "إيقاف مؤقت";
    els.emptyOverlay.hidden = true;
    setPhase(state.cartActive ? "lysis" : "priming");
  });

  els.toggleCartBtn.addEventListener("click", () => {
    state.cartActive = !state.cartActive;
    els.toggleCartBtn.setAttribute("aria-pressed", String(state.cartActive));
    els.toggleCartBtn.textContent = state.cartActive ? "CAR-T: نشط (6 خلايا)" : "CAR-T: متوقف (مخبري فقط)";
    updateTelemetryUI();
    drawScene();
  });

  els.runScreenBtn.addEventListener("click", () => {
    els.runScreenBtn.disabled = true;
    els.screeningStatus.textContent = "جارٍ تشغيل الفحص الافتراضي على الفئات الأربع...";
    els.screeningResults.hidden = true;

    window.setTimeout(() => {
      const results = runVirtualScreen(state.dose, state.hours);
      els.screeningResults.innerHTML = "";
      for (const row of results.slice(0, 4)) {
        const div = document.createElement("div");
        div.className = "screen-row";
        const label = document.createElement("span");
        label.textContent = row.name;
        const val = document.createElement("strong");
        val.textContent = `GPNMB: ${row.gpnmb}% | CAR-T: ${row.binding}%`;
        div.append(label, val);
        els.screeningResults.appendChild(div);
      }
      els.screeningResults.hidden = false;
      els.screeningStatus.textContent =
        "اكتمل الفحص الافتراضي: أعلى 4 مرشحات مرتبة حسب رفع GPNMB (محاكاة رقمية).";
      els.runScreenBtn.disabled = false;
    }, 280);
  });

  els.canvas.addEventListener("click", handleCanvasInspect);

  window.addEventListener("cellgemma:apply-preset", (ev) => {
    const preset = ev.detail;
    if (!preset) return;
    state.category = preset.category;
    for (const t of els.tabBtns) {
      const selected = t.dataset.category === state.category;
      t.classList.toggle("is-selected", selected);
      t.setAttribute("aria-selected", String(selected));
    }
    populateAgentSelect();
    state.agentId = preset.agentId;
    els.agentSelect.value = state.agentId;
    const item = findIntervention(state.category, state.agentId);
    els.agentDesc.textContent = item.description;
    state.dose = preset.dose;
    state.hours = preset.hours;
    els.doseRange.value = String(state.dose);
    els.doseOutput.textContent = `${state.dose}%`;
    els.hoursRange.value = String(state.hours);
    els.hoursOutput.textContent = `${state.hours} ساعة`;
    state.treatmentApplied = preset.treatmentApplied;
    state.cartActive = preset.cartActive;
    state.running = true;
    els.playPauseBtn.setAttribute("aria-pressed", "true");
    els.playPauseBtn.textContent = "إيقاف مؤقت";
    els.emptyOverlay.hidden = true;
    setPhase(preset.phase);
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.target.tagName === "INPUT" || ev.target.tagName === "SELECT") return;
    if (ev.code === "Space") {
      ev.preventDefault();
      toggleRun();
    } else if (ev.key === "r" || ev.key === "R") {
      els.resetBtn.click();
    }
  });
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.08, (now - lastTime) / 1000);
  lastTime = now;
  if (state.running) {
    stepSimState(state, dt);
    updatePhysics(dt);
    if (state.tick % 4 === 0) updateTelemetryUI();
    drawScene();
  }
  requestAnimationFrame(loop);
}

populateAgentSelect();
renderGenes();
bindEvents();
if (reducedMotion) {
  state.running = false;
  els.playPauseBtn.setAttribute("aria-pressed", "false");
  els.playPauseBtn.textContent = "تشغيل";
  els.emptyOverlay.hidden = false;
}
updateTelemetryUI();
drawScene();
requestAnimationFrame(loop);
