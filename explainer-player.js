import {
  VIDEO_DURATION,
  DUB_LANGUAGES,
  CHAPTERS,
  formatTimestamp,
  getChapterAtTime
} from "./explainer-data.js";

const els = {
  canvas: document.getElementById("explainer-canvas"),
  studioVideo: document.getElementById("studio-mp4-video"),
  modeInteractiveBtn: document.getElementById("video-mode-interactive"),
  modeMp4Btn: document.getElementById("video-mode-mp4"),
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
  const dubAudio = new Audio();
  dubAudio.preload = "auto";

  const vState = {
    viewMode: "interactive",
    playing: false,
    currentSec: 0,
    speed: 1,
    lang: "ar",
    muted: false,
    audioReady: false,
    audioError: false,
    lastFrameTime: performance.now()
  };

  function getLangConfig() {
    return DUB_LANGUAGES[vState.lang] || DUB_LANGUAGES.ar;
  }

  function loadAudioTrack(langCode, preserveSec, shouldPlay) {
    const cfg = DUB_LANGUAGES[langCode] || DUB_LANGUAGES.ar;
    vState.audioReady = false;
    vState.audioError = false;
    els.voiceStatus.textContent = `جارٍ تحميل الصوت البشري (${cfg.label})...`;

    const onReady = () => {
      vState.audioReady = true;
      dubAudio.currentTime = Math.min(preserveSec, Math.max(0, (dubAudio.duration || VIDEO_DURATION) - 0.1));
      dubAudio.playbackRate = vState.speed;
      dubAudio.muted = vState.muted;
      els.voiceStatus.textContent = `الصوت النشط: ${cfg.voiceLabel}`;
      if (shouldPlay) {
        dubAudio.play().catch((err) => {
          els.voiceStatus.textContent = `تعذّر بدء التشغيل التلقائي للصوت (${err.message}). اضغط تشغيل مرة أخرى.`;
          pausePlayback();
        });
      }
    };

    const onError = () => {
      vState.audioError = true;
      els.voiceStatus.textContent = `تعذّر تحميل ملف الصوت (${cfg.audioUrl}). تأكد من الاتصال أو تشغيل الخادم المحلي.`;
    };

    dubAudio.removeEventListener("canplay", dubAudio._onReadyHandler || (() => {}));
    dubAudio.removeEventListener("error", dubAudio._onErrorHandler || (() => {}));
    dubAudio._onReadyHandler = onReady;
    dubAudio._onErrorHandler = onError;
    dubAudio.addEventListener("canplay", onReady, { once: true });
    dubAudio.addEventListener("error", onError, { once: true });

    dubAudio.src = cfg.audioUrl;
    dubAudio.load();
  }

  function startPlayback() {
    if (vState.currentSec >= VIDEO_DURATION - 0.2) {
      vState.currentSec = 0;
    }
    vState.playing = true;
    els.playBtn.setAttribute("aria-pressed", "true");
    els.playBtn.textContent = "إيقاف الفيديو";

    dubAudio.playbackRate = vState.speed;
    dubAudio.muted = vState.muted;
    if (Math.abs((dubAudio.currentTime || 0) - vState.currentSec) > 0.35 && vState.audioReady) {
      dubAudio.currentTime = vState.currentSec;
    }
    dubAudio.play().catch(() => {
      // Wait for canplay handler if audio is still buffering
    });

    if (vState.viewMode === "mp4" && els.studioVideo) {
      els.studioVideo.playbackRate = vState.speed;
      if (Math.abs(els.studioVideo.currentTime - vState.currentSec) > 0.35) {
        els.studioVideo.currentTime = vState.currentSec;
      }
      els.studioVideo.play().catch(() => {});
    }
  }

  function pausePlayback() {
    vState.playing = false;
    els.playBtn.setAttribute("aria-pressed", "false");
    els.playBtn.textContent = vState.currentSec >= VIDEO_DURATION - 0.2 ? "إعادة تشغيل الفيديو (3:00)" : "تشغيل الفيديو (3:00)";
    dubAudio.pause();
    if (els.studioVideo) els.studioVideo.pause();
  }

  function seekTo(sec) {
    vState.currentSec = Math.max(0, Math.min(VIDEO_DURATION, sec));
    if (vState.audioReady) {
      dubAudio.currentTime = Math.min(vState.currentSec, Math.max(0, (dubAudio.duration || VIDEO_DURATION) - 0.1));
    }
    if (els.studioVideo && els.studioVideo.readyState >= 1) {
      els.studioVideo.currentTime = vState.currentSec;
    }
    updateTimelineUI();
    drawVideoFrame();
  }

  function buildChapterButtons() {
    els.chaptersNav.innerHTML = "";
    for (const ch of CHAPTERS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chapter-chip";
      btn.dataset.chapterId = ch.id;
      const ts = document.createElement("span");
      ts.textContent = formatTimestamp(ch.startSec);
      btn.append(ts, document.createTextNode(ch.title.ar));
      btn.addEventListener("click", () => seekTo(ch.startSec + 0.05));
      els.chaptersNav.appendChild(btn);
    }
  }

  function updateTimelineUI() {
    const ch = getChapterAtTime(vState.currentSec);
    const cfg = getLangConfig();

    els.seekRange.value = String(Math.floor(vState.currentSec));
    els.timeLabel.textContent = `${formatTimestamp(vState.currentSec)} / ${formatTimestamp(VIDEO_DURATION)}`;
    els.chapterTitle.textContent = ch.title[vState.lang] || ch.title.ar;
    els.chapterTitle.dir = cfg.dir;

    els.subtitleBox.textContent = ch.text[vState.lang] || ch.text.ar;
    els.subtitleBox.dir = cfg.dir;

    for (const btn of els.chaptersNav.querySelectorAll(".chapter-chip")) {
      btn.classList.toggle("is-active", btn.dataset.chapterId === ch.id);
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

    // Top video chapter header bar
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

    const tumorX = 560;
    const tumorY = 228;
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

    if (showCellGemma) {
      const gx = 195;
      const gy = 222;
      ctx.save();
      ctx.fillStyle = c.surface;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(gx - 125, gy - 85, 250, 170, 12);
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

      ctx.beginPath();
      ctx.moveTo(gx + 130, gy);
      ctx.lineTo(tumorX - 115 * tumorScale, tumorY);
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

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

    // Bottom embedded timeline bar
    ctx.save();
    ctx.fillStyle = c.surface;
    ctx.fillRect(18, h - 38, w - 36, 6);
    ctx.fillStyle = c.accent;
    ctx.fillRect(18, h - 38, ((w - 36) * vState.currentSec) / VIDEO_DURATION, 6);
    ctx.fillStyle = c.muted;
    ctx.font = "12px Tahoma, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "انقر على الخلية السرطانية أو CAR-T أو نموذج CellGemma داخل الفيديو للشرح التفاعلي",
      w / 2,
      h - 12
    );
    ctx.restore();
  }

  function handleCanvasClick(ev) {
    const rect = els.canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) * els.canvas.width) / rect.width;
    const py = ((ev.clientY - rect.top) * els.canvas.height) / rect.height;

    if (Math.hypot(px - 560, py - 228) <= 105) {
      els.hotspotNote.textContent =
        "نقطة تفاعلية (الخلية السرطانية): بدون بروتين GPNMB تبقى خفية عن الجهاز المناعي، وعند رفعه بالتحضير المسبق تصبح هدفاً مكشوفاً.";
      return;
    }
    if (px >= 70 && px <= 320 && py >= 135 && py <= 315) {
      els.hotspotNote.textContent =
        "نقطة تفاعلية (CellGemma): نموذج ذكاء اصطناعي مبني على Gemma 4 E4B يتنبأ باستجابة 4 فئات علاجية قبل التجارب المخبرية.";
      return;
    }
    els.hotspotNote.textContent =
      "نقطة تفاعلية (خلايا CAR-T): خلايا مناعية هندسية تبحث عن مستقبل GPNMB لتكوين مشبك مناعي وتدمير الخلية المقاومة.";
  }

  function setViewMode(mode) {
    vState.viewMode = mode;
    const isMp4 = mode === "mp4";
    els.canvas.hidden = isMp4;
    if (els.studioVideo) {
      els.studioVideo.hidden = !isMp4;
      if (isMp4) {
        els.studioVideo.currentTime = vState.currentSec;
        els.studioVideo.playbackRate = vState.speed;
        if (vState.playing) els.studioVideo.play().catch(() => {});
      } else {
        els.studioVideo.pause();
      }
    }
    els.modeInteractiveBtn.classList.toggle("is-selected", !isMp4);
    els.modeInteractiveBtn.setAttribute("aria-pressed", String(!isMp4));
    els.modeMp4Btn.classList.toggle("is-selected", isMp4);
    els.modeMp4Btn.setAttribute("aria-pressed", String(isMp4));
  }

  function bindVideoEvents() {
    els.playBtn.addEventListener("click", () => {
      if (vState.playing) pausePlayback();
      else startPlayback();
    });

    els.muteBtn.addEventListener("click", () => {
      vState.muted = !vState.muted;
      dubAudio.muted = vState.muted;
      els.muteBtn.setAttribute("aria-pressed", String(vState.muted));
      els.muteBtn.textContent = vState.muted ? "تشغيل الصوت" : "كتم الصوت";
    });

    els.speedSelect.addEventListener("change", () => {
      vState.speed = Number(els.speedSelect.value);
      dubAudio.playbackRate = vState.speed;
      if (els.studioVideo) els.studioVideo.playbackRate = vState.speed;
    });

    for (const btn of els.langBtns) {
      btn.addEventListener("click", () => {
        const nextLang = btn.dataset.lang;
        if (nextLang === vState.lang) return;
        vState.lang = nextLang;
        for (const b of els.langBtns) {
          const active = b === btn;
          b.classList.toggle("is-selected", active);
          b.setAttribute("aria-checked", String(active));
        }
        updateTimelineUI();
        loadAudioTrack(vState.lang, vState.currentSec, vState.playing);
      });
    }

    els.seekRange.addEventListener("input", () => {
      seekTo(Number(els.seekRange.value));
    });

    els.syncLabBtn.addEventListener("click", () => {
      const ch = getChapterAtTime(vState.currentSec);
      window.dispatchEvent(new CustomEvent("cellgemma:apply-preset", { detail: ch.simPreset }));
      const lab = document.getElementById("main-workbench");
      if (lab) lab.scrollIntoView({ behavior: "smooth" });
    });

    if (els.modeInteractiveBtn && els.modeMp4Btn) {
      els.modeInteractiveBtn.addEventListener("click", () => setViewMode("interactive"));
      els.modeMp4Btn.addEventListener("click", () => setViewMode("mp4"));
    }

    els.canvas.addEventListener("click", handleCanvasClick);

    dubAudio.addEventListener("ended", () => {
      vState.currentSec = VIDEO_DURATION;
      pausePlayback();
      updateTimelineUI();
      drawVideoFrame();
    });
  }

  function tickVideo(now) {
    const dt = Math.min(0.1, (now - vState.lastFrameTime) / 1000);
    vState.lastFrameTime = now;

    if (vState.playing) {
      if (vState.audioReady && !dubAudio.paused) {
        vState.currentSec = dubAudio.currentTime;
      } else {
        vState.currentSec += dt * vState.speed;
      }

      if (vState.currentSec >= VIDEO_DURATION) {
        vState.currentSec = VIDEO_DURATION;
        pausePlayback();
      }

      if (vState.viewMode === "mp4" && els.studioVideo && Math.abs(els.studioVideo.currentTime - vState.currentSec) > 0.45) {
        els.studioVideo.currentTime = vState.currentSec;
      }

      updateTimelineUI();
      if (vState.viewMode === "interactive") drawVideoFrame();
    }

    requestAnimationFrame(tickVideo);
  }

  buildChapterButtons();
  bindVideoEvents();
  loadAudioTrack(vState.lang, 0, false);
  updateTimelineUI();
  drawVideoFrame();
  requestAnimationFrame(tickVideo);
}
