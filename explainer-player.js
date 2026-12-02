import {
  VIDEO_DURATION,
  DUB_LANGUAGES,
  CHAPTERS,
  formatTimestamp,
  getChapterAtTime
} from "./explainer-data.js";

const els = {
  canvas: document.getElementById("explainer-canvas"),
  playBtn: document.getElementById("video-play-btn"),
  muteBtn: document.getElementById("video-mute-btn"),
  speedSelect: document.getElementById("video-speed-select"),
  langBtns: Array.from(document.querySelectorAll(".dub-lang-btn")),
  seekRange: document.getElementById("video-seek-range"),
  timeLabel: document.getElementById("video-time-label"),
  chapterTitle: document.getElementById("video-chapter-title"),
  subtitleBox: document.getElementById("video-subtitle-box"),
  voiceStatus: document.getElementById("video-voice-status"),
  hotspotNote: document.getElementById("video-hotspot-note"),
  chaptersNav: document.getElementById("video-chapters-nav"),
  syncLabBtn: document.getElementById("video-sync-lab-btn")
};

if (els.canvas) {
  const ctx = els.canvas.getContext("2d");
  const vState = {
    playing: false,
    currentSec: 0,
    speed: 1,
    lang: "ar",
    muted: false,
    lastSpokenChapterId: null,
    activeHotspot: null,
    lastFrameTime: performance.now(),
    voices: []
  };

  let audioCtx = null;

  function playCueChime(freq = 440) {
    if (vState.muted) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.055, audioCtx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.36);
    } catch {
      // Ignore Web Audio errors when blocked by browser autoplay rules
    }
  }

  function refreshVoices() {
    if (!("speechSynthesis" in window)) return [];
    vState.voices = window.speechSynthesis.getVoices() || [];
    return vState.voices;
  }

  function findBestVoice(langCode) {
    const voices = vState.voices.length ? vState.voices : refreshVoices();
    const prefixes =
      langCode === "zgh"
        ? ["zgh", "tzm", "ber", "kab", "shi"]
        : [langCode];
    for (const p of prefixes) {
      const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(p));
      if (match) return { voice: match, exact: true };
    }
    if (langCode === "zgh") {
      const frFallback = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("fr"));
      if (frFallback) return { voice: frFallback, exact: false, fallbackLabel: "fr" };
    }
    return { voice: null, exact: false };
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakChapter(chapter) {
    if (vState.muted || !vState.playing) return;
    if (!("speechSynthesis" in window)) {
      els.voiceStatus.textContent =
        "المتصفح الحالي لا يدعم النطق الآلي (Web Speech)، يمكنك متابعة الترجمة التفاعلية أدناه.";
      return;
    }

    stopSpeech();
    const langCfg = DUB_LANGUAGES[vState.lang] || DUB_LANGUAGES.ar;
    const { voice, exact, fallbackLabel } = findBestVoice(vState.lang);

    let textToSpeak = chapter.text[vState.lang] || chapter.text.ar;
    if (vState.lang === "zgh" && !exact) {
      const parenMatch = textToSpeak.match(/\(([^)]+)\)\s*$/);
      if (parenMatch) textToSpeak = parenMatch[1];
    }

    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = voice ? voice.lang : langCfg.bcp47;
    if (voice) utter.voice = voice;
    utter.rate = Math.min(1.4, Math.max(0.75, vState.speed));

    if (vState.lang === "zgh" && !exact && fallbackLabel === "fr") {
      els.voiceStatus.textContent =
        "تنبيه الدبلجة الأمازيغية: المتصفح لا يملك صوتاً أمازيغياً أصلياً، تم تفعيل القراءة المساعدة مع نص تيفيناغ واللاتيني.";
    } else if (!voice) {
      els.voiceStatus.textContent = `ملاحظة الصوت (${langCfg.label}): لم يُعثر على حزمة صوت مثبتة على الجهاز لهذه اللغة؛ يتم تشغيل مؤشر صوتي والترجمة المتزامنة.`;
      playCueChime(523.25);
      return;
    } else {
      els.voiceStatus.textContent = `الصوت النشط: ${langCfg.label} (${voice.name})`;
    }

    window.speechSynthesis.speak(utter);
  }

  function buildChapterButtons() {
    els.chaptersNav.innerHTML = "";
    for (const ch of CHAPTERS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chapter-chip";
      btn.dataset.chapterId = ch.id;
      btn.innerHTML = `<span>${formatTimestamp(ch.startSec)}</span> ${ch.title.ar}`;
      btn.addEventListener("click", () => {
        vState.currentSec = ch.startSec + 0.05;
        vState.lastSpokenChapterId = null;
        updateTimelineUI(true);
        if (vState.playing) speakChapter(ch);
        drawVideoFrame();
      });
      els.chaptersNav.appendChild(btn);
    }
  }

  function updateTimelineUI(chapterChanged = false) {
    const ch = getChapterAtTime(vState.currentSec);
    const langCfg = DUB_LANGUAGES[vState.lang] || DUB_LANGUAGES.ar;

    els.seekRange.value = String(Math.floor(vState.currentSec));
    els.timeLabel.textContent = `${formatTimestamp(vState.currentSec)} / ${formatTimestamp(VIDEO_DURATION)}`;
    els.chapterTitle.textContent = ch.title[vState.lang] || ch.title.ar;
    els.chapterTitle.dir = langCfg.dir;

    els.subtitleBox.textContent = ch.text[vState.lang] || ch.text.ar;
    els.subtitleBox.dir = langCfg.dir;

    for (const btn of els.chaptersNav.querySelectorAll(".chapter-chip")) {
      btn.classList.toggle("is-active", btn.dataset.chapterId === ch.id);
    }

    if (chapterChanged && vState.lastSpokenChapterId !== ch.id) {
      vState.lastSpokenChapterId = ch.id;
      playCueChime(420 + ch.index * 35);
      if (vState.playing) speakChapter(ch);
    }
  }

  function getPalette() {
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

  function drawVideoFrame() {
    const c = getPalette();
    const w = els.canvas.width;
    const h = els.canvas.height;
    const ch = getChapterAtTime(vState.currentSec);
    const localT = (vState.currentSec - ch.startSec) / (ch.endSec - ch.startSec);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    // Top video chapter banner inside frame
    ctx.save();
    ctx.fillStyle = c.surface;
    ctx.fillRect(18, 16, w - 36, 42);
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 16, w - 36, 42);

    ctx.fillStyle = c.ink;
    ctx.font = "bold 14px Tahoma, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(ch.title.ar, w - 32, 42);

    ctx.textAlign = "left";
    ctx.fillStyle = c.accent;
    ctx.font = "bold 13px monospace";
    ctx.fillText(`saifistudio | ${formatTimestamp(vState.currentSec)} / 03:00`, 32, 42);
    ctx.restore();

    // Left / Right interactive visual stage depending on chapter
    const tumorX = 560;
    const tumorY = 235;
    let gpnmbCount = 3;
    let tumorScale = 1;
    let showCellGemma = false;
    let cartApproach = 0;

    if (ch.id === "evasion") {
      gpnmbCount = 3;
      cartApproach = 0.25 + 0.1 * Math.sin(localT * Math.PI * 2);
    } else if (ch.id === "cellgemma") {
      showCellGemma = true;
      gpnmbCount = 5;
    } else if (ch.id === "perturbations") {
      showCellGemma = true;
      gpnmbCount = Math.round(6 + localT * 10);
    } else if (ch.id === "screening") {
      showCellGemma = true;
      gpnmbCount = Math.round(12 + localT * 14);
    } else if (ch.id === "priming-lysis") {
      gpnmbCount = 26;
      cartApproach = Math.min(1, localT * 1.4);
      tumorScale = Math.max(0.55, 1 - Math.max(0, localT - 0.35) * 0.65);
    } else {
      gpnmbCount = 24;
      cartApproach = 0.92;
      tumorScale = 0.62;
      showCellGemma = true;
    }

    // CellGemma AI Engine node on left side
    if (showCellGemma) {
      const gx = 195;
      const gy = 225;
      ctx.save();
      ctx.fillStyle = c.surface;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(gx - 115, gy - 85, 230, 170, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.accent;
      ctx.font = "bold 15px Tahoma, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("نموذج CellGemma", gx, gy - 50);
      ctx.fillStyle = c.ink;
      ctx.font = "12px Tahoma, Arial, sans-serif";
      ctx.fillText("Gemma 4 E4B | 564M حالة خلوية", gx, gy - 26);

      const items = [
        "1. أدوية جزيئية صغيرة",
        "2. سيتوكينات مناعية",
        "3. تعديل CRISPR الجيني",
        "4. بيانات أورام المرضى"
      ];
      items.forEach((txt, idx) => {
        const active = ch.id === "perturbations" && Math.floor(localT * 4) === idx;
        ctx.fillStyle = active ? c.accent : c.muted;
        ctx.font = active ? "bold 12px Tahoma, Arial, sans-serif" : "12px Tahoma, Arial, sans-serif";
        ctx.fillText(txt, gx, gy + 4 + idx * 20);
      });

      // Signal arrow from CellGemma toward tumor
      ctx.beginPath();
      ctx.moveTo(gx + 120, gy);
      ctx.lineTo(tumorX - 115 * tumorScale, tumorY);
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Cancer Cell
    const r = 82 * tumorScale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(tumorX, tumorY, r, 0, Math.PI * 2);
    ctx.fillStyle = c.danger;
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 3;
    ctx.strokeStyle = c.danger;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tumorX, tumorY, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = gpnmbCount >= 12 ? c.accent : c.danger;
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = gpnmbCount >= 12 ? c.accent : c.danger;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = c.ink;
    ctx.font = "bold 13px Tahoma, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("خلية سرطانية", tumorX, tumorY + 4);
    ctx.restore();

    // Surface GPNMB markers
    for (let i = 0; i < gpnmbCount; i++) {
      const a = (i / gpnmbCount) * Math.PI * 2;
      const x1 = tumorX + Math.cos(a) * r;
      const y1 = tumorY + Math.sin(a) * r;
      const x2 = tumorX + Math.cos(a) * (r + 12);
      const y2 = tumorY + Math.sin(a) * (r + 12);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x2, y2, 4, 0, Math.PI * 2);
      ctx.fillStyle = c.accent;
      ctx.fill();
    }

    // CAR-T cells approaching or patrolling
    const cartPositions = [
      { baseAngle: -2.4, dist: 195 - cartApproach * 78 },
      { baseAngle: 2.35, dist: 195 - cartApproach * 78 },
      { baseAngle: 0.45, dist: 175 - cartApproach * 62 }
    ];
    for (const cp of cartPositions) {
      const cx = tumorX + Math.cos(cp.baseAngle) * cp.dist;
      const cy = tumorY + Math.sin(cp.baseAngle) * cp.dist;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = c.success;
      ctx.globalAlpha = 0.24;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.success;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = c.ink;
      ctx.font = "bold 11px Tahoma, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CAR-T", cx, cy + 4);
      ctx.restore();
    }

    // Bottom interaction hint bar inside video canvas
    ctx.save();
    ctx.fillStyle = c.muted;
    ctx.font = "12px Tahoma, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "انقر على الخلية السرطانية أو CAR-T أو نموذج CellGemma داخل الفيديو للشرح التفاعلي",
      w / 2,
      h - 14
    );
    ctx.restore();
  }

  function handleCanvasClick(ev) {
    const rect = els.canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) * els.canvas.width) / rect.width;
    const py = ((ev.clientY - rect.top) * els.canvas.height) / rect.height;

    if (Math.hypot(px - 560, py - 235) <= 105) {
      els.hotspotNote.textContent =
        "نقطة تفاعلية (الخلية السرطانية): بدون بروتين GPNMB تبقى خفية عن الجهاز المناعي، وعند رفعه بالتحضير المسبق تصبح هدفاً مكشوفاً.";
      playCueChime(587.33);
      return;
    }
    if (px >= 75 && px <= 315 && py >= 135 && py <= 315) {
      els.hotspotNote.textContent =
        "نقطة تفاعلية (CellGemma): نموذج ذكاء اصطناعي مبني على Gemma 4 E4B يتنبأ باستجابة 4 فئات علاجية قبل التجارب المخبرية.";
      playCueChime(659.25);
      return;
    }
    els.hotspotNote.textContent =
      "نقطة تفاعلية (خلايا CAR-T): خلايا مناعية هندسية تبحث عن مستقبل GPNMB لتكوين مشبك مناعي وتدمير الخلية المقاومة.";
    playCueChime(493.88);
  }

  function bindVideoEvents() {
    els.playBtn.addEventListener("click", () => {
      vState.playing = !vState.playing;
      els.playBtn.setAttribute("aria-pressed", String(vState.playing));
      els.playBtn.textContent = vState.playing ? "إيقاف الفيديو" : "تشغيل الفيديو (3:00)";
      if (vState.playing) {
        if (vState.currentSec >= VIDEO_DURATION - 0.2) vState.currentSec = 0;
        const ch = getChapterAtTime(vState.currentSec);
        vState.lastSpokenChapterId = ch.id;
        speakChapter(ch);
      } else {
        stopSpeech();
      }
    });

    els.muteBtn.addEventListener("click", () => {
      vState.muted = !vState.muted;
      els.muteBtn.setAttribute("aria-pressed", String(vState.muted));
      els.muteBtn.textContent = vState.muted ? "تشغيل الصوت" : "كتم الصوت";
      if (vState.muted) {
        stopSpeech();
      } else if (vState.playing) {
        speakChapter(getChapterAtTime(vState.currentSec));
      }
    });

    els.speedSelect.addEventListener("change", () => {
      vState.speed = Number(els.speedSelect.value);
      if (vState.playing) speakChapter(getChapterAtTime(vState.currentSec));
    });

    for (const btn of els.langBtns) {
      btn.addEventListener("click", () => {
        vState.lang = btn.dataset.lang;
        for (const b of els.langBtns) {
          const active = b === btn;
          b.classList.toggle("is-selected", active);
          b.setAttribute("aria-checked", String(active));
        }
        updateTimelineUI(false);
        if (vState.playing) speakChapter(getChapterAtTime(vState.currentSec));
        else {
          const cfg = DUB_LANGUAGES[vState.lang] || DUB_LANGUAGES.ar;
          els.voiceStatus.textContent = `تم اختيار لغة الدبلجة: ${cfg.label}. اضغط تشغيل لسماع الشرح.`;
        }
      });
    }

    els.seekRange.addEventListener("input", () => {
      vState.currentSec = Number(els.seekRange.value);
      const ch = getChapterAtTime(vState.currentSec);
      const changed = vState.lastSpokenChapterId !== ch.id;
      updateTimelineUI(changed);
      drawVideoFrame();
    });

    els.syncLabBtn.addEventListener("click", () => {
      const ch = getChapterAtTime(vState.currentSec);
      window.dispatchEvent(new CustomEvent("cellgemma:apply-preset", { detail: ch.simPreset }));
      const lab = document.getElementById("main-workbench");
      if (lab) lab.scrollIntoView({ behavior: "smooth" });
    });

    els.canvas.addEventListener("click", handleCanvasClick);
  }

  function tickVideo(now) {
    const dt = Math.min(0.1, (now - vState.lastFrameTime) / 1000);
    vState.lastFrameTime = now;

    if (vState.playing) {
      const prevCh = getChapterAtTime(vState.currentSec);
      vState.currentSec += dt * vState.speed;
      if (vState.currentSec >= VIDEO_DURATION) {
        vState.currentSec = VIDEO_DURATION;
        vState.playing = false;
        els.playBtn.setAttribute("aria-pressed", "false");
        els.playBtn.textContent = "إعادة تشغيل الفيديو (3:00)";
        stopSpeech();
      }
      const nextCh = getChapterAtTime(vState.currentSec);
      updateTimelineUI(prevCh.id !== nextCh.id);
      drawVideoFrame();
    }

    requestAnimationFrame(tickVideo);
  }

  if ("speechSynthesis" in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  }

  buildChapterButtons();
  bindVideoEvents();
  updateTimelineUI(false);
  drawVideoFrame();
  requestAnimationFrame(tickVideo);
}
