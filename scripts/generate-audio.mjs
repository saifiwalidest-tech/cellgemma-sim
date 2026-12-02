import crypto from "node:crypto";
import tls from "node:tls";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CHAPTERS, VIDEO_DURATION } from "../explainer-data.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH_AUDIO = path.join(ROOT, ".tmp_audio");
const OUT_DIR = path.join(ROOT, "audio");

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM_MAJOR_VERSION = "143";
const SEC_MS_GEC_VERSION = "2-143.0.3650.75";

const VOICE_MAP = {
  ar: { voice: "ar-SA-HamedNeural", xmlLang: "ar-SA", rate: "-2%" },
  fr: { voice: "fr-FR-YvesNeural", xmlLang: "fr-FR", rate: "-2%" },
  en: { voice: "en-US-AndrewMultilingualNeural", xmlLang: "en-US", rate: "-2%" },
  zgh: { voice: "ar-DZ-IsmaelNeural", xmlLang: "ar-DZ", rate: "-4%" }
};

function getDrmTokens() {
  const drmDir = "/data/user/0/id.vern.antigravity/files/home/.gemini/antigravity-cli/brain/27b31558-67df-4ac8-939d-15b4d945bc7b/scratch";
  const out = execFileSync("python3", [
    "-c",
    `import sys; sys.path.insert(0, '${drmDir}'); from drm_standalone import DRM; print(DRM.generate_sec_ms_gec()); print(DRM.generate_muid())`
  ], { encoding: "utf8" }).trim().split(/\s+/);
  return { secMsGec: out[0], muid: out[1] };
}

function edgeTTS(voice, xmlLang, rate, text, outFile) {
  const { secMsGec, muid } = getDrmTokens();
  return new Promise((resolve, reject) => {
    const connId = crypto.randomUUID().replace(/-/g, "");
    const reqPath = `/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}&ConnectionId=${connId}`;
    const key = crypto.randomBytes(16).toString("base64");

    const sock = tls.connect(443, "speech.platform.bing.com", { servername: "speech.platform.bing.com" }, () => {
      sock.write([
        `GET ${reqPath} HTTP/1.1`,
        `Host: speech.platform.bing.com`,
        `Connection: Upgrade`,
        `Upgrade: websocket`,
        `Sec-WebSocket-Version: 13`,
        `Sec-WebSocket-Key: ${key}`,
        `Pragma: no-cache`,
        `Cache-Control: no-cache`,
        `Cookie: muid=${muid};`,
        `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold`,
        `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
        ``,
        ``
      ].join("\r\n"));
    });

    function sendFrame(payloadStr) {
      const data = Buffer.from(payloadStr, "utf8");
      const mask = crypto.randomBytes(4);
      let hdr;
      if (data.length < 126) {
        hdr = Buffer.alloc(6);
        hdr[0] = 0x81;
        hdr[1] = 0x80 | data.length;
        mask.copy(hdr, 2);
      } else if (data.length < 65536) {
        hdr = Buffer.alloc(8);
        hdr[0] = 0x81;
        hdr[1] = 0x80 | 126;
        hdr.writeUInt16BE(data.length, 2);
        mask.copy(hdr, 4);
      } else {
        hdr = Buffer.alloc(14);
        hdr[0] = 0x81;
        hdr[1] = 0x80 | 127;
        hdr.writeBigUInt64BE(BigInt(data.length), 2);
        mask.copy(hdr, 10);
      }
      const masked = Buffer.allocUnsafe(data.length);
      for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ mask[i % 4];
      sock.write(Buffer.concat([hdr, masked]));
    }

    let upgraded = false;
    let settled = false;
    let buf = Buffer.alloc(0);
    const audioChunks = [];

    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      sock.destroy();
      if (err) reject(err);
      else resolve(val);
    };

    sock.setTimeout(25000, () => finish(new Error("Edge TTS socket timeout")));

    sock.on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      if (!upgraded) {
        const idx = buf.indexOf("\r\n\r\n");
        if (idx === -1) return;
        const hdrStr = buf.subarray(0, idx).toString("utf8");
        if (!hdrStr.includes("101")) {
          sock.destroy();
          return reject(new Error("Edge TTS handshake failed: " + hdrStr.split("\r\n")[0]));
        }
        upgraded = true;
        buf = buf.subarray(idx + 4);

        const ts = new Date().toUTCString();
        sendFrame(
          `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
          JSON.stringify({
            context: {
              synthesis: {
                audio: {
                  metadataoptions: { sentenceBoundaryEnabled: false, wordBoundaryEnabled: false },
                  outputFormat: "audio-24khz-48kbitrate-mono-mp3"
                }
              }
            }
          })
        );
        const reqId = crypto.randomUUID().replace(/-/g, "");
        const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'><voice name='${voice}'><prosody rate='${rate}' pitch='+0Hz'>${escaped}</prosody></voice></speak>`;
        sendFrame(`X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}\r\nPath:ssml\r\n\r\n${ssml}`);
      }

      while (buf.length >= 2) {
        const opcode = buf[0] & 0x0f;
        let len = buf[1] & 0x7f;
        let offset = 2;
        if (len === 126) {
          if (buf.length < 4) break;
          len = buf.readUInt16BE(2);
          offset = 4;
        } else if (len === 127) {
          if (buf.length < 10) break;
          len = Number(buf.readBigUInt64BE(2));
          offset = 10;
        }
        if (buf.length < offset + len) break;
        const payload = buf.subarray(offset, offset + len);
        buf = buf.subarray(offset + len);

        if (opcode === 8) {
          if (audioChunks.length > 0) {
            fs.writeFileSync(outFile, Buffer.concat(audioChunks));
            return finish(null, Buffer.concat(audioChunks).length);
          }
          return finish(new Error("WebSocket closed before audio completed"));
        } else if (opcode === 1) {
          const msg = payload.toString("utf8");
          if (msg.includes("Path:turn.end")) {
            fs.writeFileSync(outFile, Buffer.concat(audioChunks));
            return finish(null, Buffer.concat(audioChunks).length);
          }
        } else if (opcode === 2) {
          const hLen = payload.readUInt16BE(0);
          const header = payload.subarray(2, 2 + hLen).toString("utf8");
          if (header.includes("Path:audio")) {
            audioChunks.push(payload.subarray(2 + hLen));
          }
        }
      }
    });

    sock.on("error", (err) => finish(err));
  });
}

async function edgeTTSWithRetry(voice, xmlLang, rate, text, outFile) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      return await edgeTTS(voice, xmlLang, rate, text, outFile);
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

function probeDuration(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", file
  ], { encoding: "utf8" }).trim();
  return Number(out);
}

fs.mkdirSync(SCRATCH_AUDIO, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const [lang, cfg] of Object.entries(VOICE_MAP)) {
  console.log(`\n=== Synthesizing ${lang} (${cfg.voice}) ===`);
  const clipFiles = [];
  for (const ch of CHAPTERS) {
    const rawClip = path.join(SCRATCH_AUDIO, `${lang}_${ch.index}_raw.mp3`);
    const cleanClip = path.join(SCRATCH_AUDIO, `${lang}_${ch.index}.wav`);
    const text = ch.ttsText[lang];
    if (!fs.existsSync(cleanClip) || fs.statSync(cleanClip).size < 2000) {
      await edgeTTSWithRetry(cfg.voice, cfg.xmlLang, cfg.rate, text, rawClip);

      // Trim silence and fit inside 28.0s max window per 30s chapter
      execFileSync("ffmpeg", [
        "-y", "-i", rawClip,
        "-af", "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse",
        "-ar", "24000", "-ac", "1", cleanClip
      ], { stdio: "ignore" });
    }

    let dur = probeDuration(cleanClip);
    if (dur > 28.0) {
      const tempo = Math.min(1.4, dur / 27.5);
      const sped = path.join(SCRATCH_AUDIO, `${lang}_${ch.index}_fit.wav`);
      execFileSync("ffmpeg", [
        "-y", "-i", cleanClip, "-af", `atempo=${tempo.toFixed(3)}`, sped
      ], { stdio: "ignore" });
      fs.renameSync(sped, cleanClip);
      dur = probeDuration(cleanClip);
    }
    console.log(`  Chapter ${ch.index} (${ch.id}): ${dur.toFixed(2)}s`);
    clipFiles.push({ ch, file: cleanClip });
  }

  // Master 180.0s stereo track with subtle ambient bed + chapter chimes + EBU R128 loudnorm
  const masterMp3 = path.join(OUT_DIR, `narration-${lang}.mp3`);
  const inputs = [];
  const filterParts = [];
  const mixLabels = [];

  // Base 180s soft ambient drone (-34dB warm low pad)
  filterParts.push(
    `aevalsrc=0.012*sin(2*PI*110*t)+0.008*sin(2*PI*165*t)+0.005*sin(2*PI*220*t):s=24000:d=${VIDEO_DURATION},` +
    `lowpass=f=480,afade=t=in:st=0:d=2,afade=t=out:st=${VIDEO_DURATION - 3}:d=3[bed]`
  );
  mixLabels.push("[bed]");

  clipFiles.forEach((item, idx) => {
    inputs.push("-i", item.file);
    const delayMs = Math.round((item.ch.startSec + 0.6) * 1000);
    filterParts.push(`[${idx}:a]adelay=${delayMs}|${delayMs},apad=whole_dur=${VIDEO_DURATION}[c${idx}]`);
    mixLabels.push(`[c${idx}]`);
  });

  filterParts.push(
    `${mixLabels.join("")}amix=inputs=${mixLabels.length}:normalize=0:duration=first,` +
    `loudnorm=I=-16:TP=-1.5:LRA=11[outa]`
  );

  execFileSync("ffmpeg", [
    "-y",
    ...inputs,
    "-filter_complex", filterParts.join(";"),
    "-map", "[outa]",
    "-t", String(VIDEO_DURATION),
    "-ar", "24000",
    "-ac", "1",
    "-b:a", "64k",
    masterMp3
  ], { stdio: "ignore" });

  const finalDur = probeDuration(masterMp3);
  const bytes = fs.statSync(masterMp3).size;
  console.log(`Mastered ${masterMp3}: ${finalDur.toFixed(2)}s, ${(bytes / 1024).toFixed(1)} KB`);
}

fs.rmSync(SCRATCH_AUDIO, { recursive: true, force: true });
