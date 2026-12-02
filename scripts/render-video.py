#!/usr/bin/env python3
"""Render a 180s 1280x720 HD CellGemma explainer MP4 via FFmpeg with 4 human audio dubs."""

from __future__ import annotations

import math
import shutil
import struct
import subprocess
import sys
import textwrap
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "audio"
MEDIA_DIR = ROOT / "media"
TMP_DIR = ROOT / ".tmp_video"

WIDTH, HEIGHT = 1280, 720
DURATION = 180
FPS = 24
RLM = "\u200F"
RLE = "\u202B"
PDF = "\u202C"

CHAPTERS = [
    (0, 30, "1. لماذا تقاوم الخلية السرطانية العلاج المناعي؟",
     "تقاوم بعض الخلايا السرطانية خلايا CAR-T لأنها تخفي بروتين GPNMB على سطحها."),
    (30, 60, "2. دخول نموذج CellGemma للمحاكاة الرقمية",
     "نموذج CellGemma المبني على Gemma 4 E4B دُرّب على 564 مليون حالة خلوية للتنبؤ بالاستجابة."),
    (60, 90, "3. أربعة تدخلات وتحديد التغيرات الجينية",
     "يتنبأ بأدوية جزيئية وسيتوكينات وCRISPR وأورام المرضى ويعزل الأثر الجيني الدقيق."),
    (90, 120, "4. أكثر من مليون محاكاة لرفع بروتين GPNMB",
     "بالتعاون مع جامعة بنسلفانيا: أكثر من مليون محاكاة افتراضية لاكتشاف محفزات GPNMB."),
    (120, 150, "5. التحضير المسبق واستهداف CAR-T في المختبر",
     "رفع ظهور GPNMB بالتحضير المسبق مكّن خلايا CAR-T من استهداف الورم وتدميره مخبرياً."),
    (150, 180, "6. نموذج مفتوح الأوزان والفرق عن التجارب السريرية",
     "متاح بترخيص Apache 2.0 على GPU واحد. إثبات مفهوم مخبري وليس تجربة سريرية. saifistudio"),
]


def rtl_line(text: str) -> str:
    return f"{RLE}{RLM}{text}{PDF}"


def write_rgba_png(path: Path, w: int, h: int, buf: bytearray) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    rows = bytearray()
    stride = w * 4
    for y in range(h):
        rows.append(0)
        rows.extend(buf[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(rows), 6)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def blend_pixel(buf: bytearray, w: int, h: int, x: int, y: int, r: int, g: int, b: int, a: int) -> None:
    if x < 0 or y < 0 or x >= w or y >= h or a <= 0:
        return
    idx = (y * w + x) * 4
    if a >= 255:
        buf[idx] = r
        buf[idx + 1] = g
        buf[idx + 2] = b
        buf[idx + 3] = 255
        return
    inv = 255 - a
    old_a = buf[idx + 3]
    out_a = min(255, a + (old_a * inv) // 255)
    if out_a == 0:
        return
    buf[idx] = min(255, (r * a + buf[idx] * old_a * inv // 255) // out_a)
    buf[idx + 1] = min(255, (g * a + buf[idx + 1] * old_a * inv // 255) // out_a)
    buf[idx + 2] = min(255, (b * a + buf[idx + 2] * old_a * inv // 255) // out_a)
    buf[idx + 3] = out_a


def draw_circle(buf: bytearray, w: int, h: int, cx: float, cy: float, radius: float, rgb: tuple[int, int, int], alpha: int) -> None:
    r2_outer = (radius + 1.2) ** 2
    x0 = max(0, int(cx - radius - 2))
    x1 = min(w - 1, int(cx + radius + 2))
    y0 = max(0, int(cy - radius - 2))
    y1 = min(h - 1, int(cy + radius + 2))
    for y in range(y0, y1 + 1):
        dy = y - cy
        for x in range(x0, x1 + 1):
            dx = x - cx
            d2 = dx * dx + dy * dy
            if d2 <= r2_outer:
                d = math.sqrt(d2)
                edge = max(0.0, min(1.0, radius + 0.8 - d))
                blend_pixel(buf, w, h, x, y, rgb[0], rgb[1], rgb[2], int(alpha * edge))


def draw_ring(buf: bytearray, w: int, h: int, cx: float, cy: float, radius: float, thickness: float, rgb: tuple[int, int, int], alpha: int) -> None:
    x0 = max(0, int(cx - radius - thickness - 2))
    x1 = min(w - 1, int(cx + radius + thickness + 2))
    y0 = max(0, int(cy - radius - thickness - 2))
    y1 = min(h - 1, int(cy + radius + thickness + 2))
    half = thickness / 2.0
    for y in range(y0, y1 + 1):
        dy = y - cy
        for x in range(x0, x1 + 1):
            dx = x - cx
            dist = abs(math.hypot(dx, dy) - radius)
            if dist <= half + 1.0:
                edge = max(0.0, min(1.0, half + 0.9 - dist))
                blend_pixel(buf, w, h, x, y, rgb[0], rgb[1], rgb[2], int(alpha * edge))


def draw_line(buf: bytearray, w: int, h: int, x0: float, y0: float, x1: float, y1: float, thickness: float, rgb: tuple[int, int, int], alpha: int) -> None:
    steps = max(2, int(math.hypot(x1 - x0, y1 - y0) * 2))
    rad = thickness / 2.0
    for s in range(steps + 1):
        t = s / steps
        draw_circle(buf, w, h, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, rad, rgb, alpha)


def draw_box(buf: bytearray, w: int, h: int, x0: int, y0: int, bw: int, bh: int, border_rgb: tuple[int, int, int], fill_rgb: tuple[int, int, int], alpha: int) -> None:
    for y in range(y0, min(h, y0 + bh)):
        for x in range(x0, min(w, x0 + bw)):
            is_edge = x < x0 + 2 or x >= x0 + bw - 2 or y < y0 + 2 or y >= y0 + bh - 2
            rgb = border_rgb if is_edge else fill_rgb
            blend_pixel(buf, w, h, x, y, rgb[0], rgb[1], rgb[2], 245 if is_edge else alpha)


def generate_sprites() -> dict[str, Path]:
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    sprites: dict[str, Path] = {}

    # 1. Background plate (1280x720) with microscope field rings around tumor focus (870, 326)
    bg = bytearray([11, 17, 23, 255] * (WIDTH * HEIGHT))
    for y in range(84):
        row_start = y * WIDTH * 4
        for x in range(WIDTH):
            idx = row_start + x * 4
            bg[idx], bg[idx + 1], bg[idx + 2] = 19, 28, 38
    for y in range(578, HEIGHT):
        row_start = y * WIDTH * 4
        for x in range(WIDTH):
            idx = row_start + x * 4
            bg[idx], bg[idx + 1], bg[idx + 2] = 19, 28, 38
    draw_ring(bg, WIDTH, HEIGHT, 870, 326, 168, 1.5, (159, 176, 196), 45)
    draw_ring(bg, WIDTH, HEIGHT, 870, 326, 228, 1.5, (159, 176, 196), 35)
    # Left legend swatches box (permanent visual key on left-bottom above bar)
    draw_box(bg, WIDTH, HEIGHT, 65, 455, 410, 96, (44, 60, 80), (19, 28, 38), 230)
    draw_circle(bg, WIDTH, HEIGHT, 444, 484, 8, (251, 113, 133), 255)
    draw_circle(bg, WIDTH, HEIGHT, 444, 520, 8, (56, 189, 248), 255)
    draw_circle(bg, WIDTH, HEIGHT, 238, 484, 8, (74, 222, 128), 255)
    draw_circle(bg, WIDTH, HEIGHT, 238, 520, 8, (251, 191, 36), 255)
    sprites["bg"] = TMP_DIR / "bg.png"
    write_rgba_png(sprites["bg"], WIDTH, HEIGHT, bg)

    # 2. Cancer cell (260x260)
    cw, ch = 260, 260
    cell = bytearray(cw * ch * 4)
    draw_circle(cell, cw, ch, 130, 130, 100, (251, 113, 133), 58)
    draw_ring(cell, cw, ch, 130, 130, 100, 4.0, (251, 113, 133), 245)
    draw_circle(cell, cw, ch, 130, 130, 42, (251, 113, 133), 70)
    draw_ring(cell, cw, ch, 130, 130, 42, 2.5, (251, 113, 133), 230)
    sprites["cancer"] = TMP_DIR / "cancer.png"
    write_rgba_png(sprites["cancer"], cw, ch, cell)

    # 3. GPNMB marker rings (low = 3 spikes, high = 26 spikes)
    for key, count in (("gpnmb_low", 3), ("gpnmb_high", 26)):
        rw, rh = 300, 300
        ring = bytearray(rw * rh * 4)
        for i in range(count):
            a = (i / count) * math.pi * 2
            x1, y1 = 150 + math.cos(a) * 100, 150 + math.sin(a) * 100
            x2, y2 = 150 + math.cos(a) * 122, 150 + math.sin(a) * 122
            draw_line(ring, rw, rh, x1, y1, x2, y2, 3.2, (56, 189, 248), 245)
            draw_circle(ring, rw, rh, x2, y2, 5.2, (56, 189, 248), 255)
        if count > 10:
            draw_circle(ring, rw, rh, 150, 150, 38, (56, 189, 248), 90)
        sprites[key] = TMP_DIR / f"{key}.png"
        write_rgba_png(sprites[key], rw, rh, ring)

    # 4. CAR-T cell (84x84)
    kw, kh = 84, 84
    cart = bytearray(kw * kh * 4)
    draw_circle(cart, kw, kh, 42, 42, 26, (74, 222, 128), 68)
    draw_ring(cart, kw, kh, 42, 42, 26, 3.2, (74, 222, 128), 250)
    draw_circle(cart, kw, kh, 42, 42, 9, (74, 222, 128), 160)
    sprites["cart"] = TMP_DIR / "cart.png"
    write_rgba_png(sprites["cart"], kw, kh, cart)

    # 5. Info card panel on left side (410x250)
    gw, gh = 410, 250
    hub = bytearray(gw * gh * 4)
    draw_box(hub, gw, gh, 0, 0, gw, gh, (56, 189, 248), (19, 28, 38), 235)
    sprites["hub"] = TMP_DIR / "hub.png"
    write_rgba_png(sprites["hub"], gw, gh, hub)

    # 6. Cytolytic granule (24x24)
    pw, ph = 24, 24
    gran = bytearray(pw * ph * 4)
    draw_circle(gran, pw, ph, 12, 12, 7, (251, 191, 36), 255)
    sprites["granule"] = TMP_DIR / "granule.png"
    write_rgba_png(sprites["granule"], pw, ph, gran)

    # 7. Progress bar foreground strip (1280x4)
    pb = bytearray([56, 189, 248, 255] * (WIDTH * 4))
    sprites["progress"] = TMP_DIR / "progress.png"
    write_rgba_png(sprites["progress"], WIDTH, 4, pb)

    return sprites


def ass_ts(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_ass(path: Path) -> None:
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Title,Noto Naskh Arabic,32,&H00F1F5F9,&H000000FF,&H000B1117,&H00000000,-1,0,0,0,100,100,0,0,1,1.5,0,9,32,32,24,178
Style: Brand,Noto Naskh Arabic,22,&H00F8BD38,&H000000FF,&H000B1117,&H00000000,-1,0,0,0,100,100,0,0,1,1.5,0,7,32,32,28,1
Style: Caption,Noto Naskh Arabic,28,&H00F1F5F9,&H000000FF,&H000B1117,&H900B1117,0,0,0,0,100,100,0,0,1,1.5,0,2,48,48,38,178
Style: HubTitle,Noto Naskh Arabic,28,&H00F8BD38,&H000000FF,&H000B1117,&H00000000,-1,0,0,0,100,100,0,0,1,1,0,9,85,825,205,178
Style: HubBody,Noto Naskh Arabic,23,&H00F1F5F9,&H000000FF,&H000B1117,&H00000000,0,0,0,0,100,100,0,0,1,1,0,9,85,825,255,178
Style: Legend,Noto Naskh Arabic,20,&H00F1F5F9,&H000000FF,&H000B1117,&H00000000,0,0,0,0,100,100,0,0,1,1,0,9,0,0,0,178

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = [
        f"Dialogue: 2,{ass_ts(0)},{ass_ts(DURATION)},Brand,,0,0,0,,saifistudio © 2026 | CellGemma Explainer",
        # Legend text aligned next to the 4 swatches at (444,484), (444,520), (238,484), (238,520)
        f"Dialogue: 2,{ass_ts(0)},{ass_ts(DURATION)},Legend,,0,0,0,,{{\\an6\\pos(426,484)}}{rtl_line('خلية سرطانية')}",
        f"Dialogue: 2,{ass_ts(0)},{ass_ts(DURATION)},Legend,,0,0,0,,{{\\an6\\pos(426,520)}}{rtl_line('بروتين GPNMB')}",
        f"Dialogue: 2,{ass_ts(0)},{ass_ts(DURATION)},Legend,,0,0,0,,{{\\an6\\pos(220,484)}}{rtl_line('خلية CAR-T')}",
        f"Dialogue: 2,{ass_ts(0)},{ass_ts(DURATION)},Legend,,0,0,0,,{{\\an6\\pos(220,520)}}{rtl_line('حبيبات الإبادة')}",
    ]

    for start, end, title, caption in CHAPTERS:
        events.append(f"Dialogue: 2,{ass_ts(start)},{ass_ts(end)},Title,,0,0,0,,{rtl_line(title)}")
        lines = textwrap.wrap(caption, width=54)
        wrapped = "\\N".join(rtl_line(line) for line in lines)
        events.append(f"Dialogue: 2,{ass_ts(start)},{ass_ts(end)},Caption,,0,0,0,,{wrapped}")

    # Chapter-specific info cards inside the left panel (x=65..475, y=180..430)
    cards = [
        (0, 30, "حالة المقاومة القاعدية", [
            "الورم يقلل ظهور GPNMB على الغشاء",
            "خلايا CAR-T تعجز عن رصد الهدف",
            "تبقى الخلية السرطانية محمية من الهجوم"
        ]),
        (30, 120, "نموذج CellGemma للذكاء الحيوي", [
            "مبني على Gemma 4 E4B (564M حالة)",
            "1. أدوية جزيئية   2. سيتوكينات مناعية",
            "3. تعديل CRISPR   4. أورام المرضى",
            "أكثر من مليون محاكاة لرفع GPNMB"
        ]),
        (120, 150, "التحضير المسبق وتدمير الخلية", [
            "المركبات المرشحة ترفع GPNMB السطحي",
            "ترتبط خلايا CAR-T وتكوّن مشبكاً مناعياً",
            "إطلاق حبيبات الإبادة وتدمير الخلية مخبرياً"
        ]),
        (150, 180, "إتاحة مفتوحة ونطاق علمي", [
            "أوزان مفتوحة بترخيص Apache 2.0",
            "يعمل على بطاقة رسومية واحدة (GPU)",
            "إثبات مفهوم مخبري وليس تجربة سريرية"
        ]),
    ]
    for s, e, h_title, lines in cards:
        events.append(f"Dialogue: 1,{ass_ts(s)},{ass_ts(e)},HubTitle,,0,0,0,,{rtl_line(h_title)}")
        body = "\\N".join(rtl_line(l) for l in lines)
        events.append(f"Dialogue: 1,{ass_ts(s)},{ass_ts(e)},HubBody,,0,0,0,,{body}")

    path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")


def main() -> None:
    preview_mode = "--preview" in sys.argv
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    sprites = generate_sprites()
    ass_path = TMP_DIR / "overlay.ass"
    write_ass(ass_path)

    ass_escaped = str(ass_path).replace(":", "\\:")
    fonts_dir = "/system/fonts"

    fc = ";".join([
        f"[0:v]fps={FPS},format=rgba[base]",
        "[base][1:v]overlay=x=740:y='196+3*sin(2*t)':eval=frame[s1]",
        "[s1][2:v]overlay=x=720:y='176+3*sin(2*t)':enable='between(t,0,65)':eval=frame[s2]",
        "[s2][3:v]overlay=x=720:y='176+3*sin(2*t)':enable='gte(t,65)':eval=frame[s3]",
        "[s3][4:v]overlay=x=65:y=180[s4]",
        "[s4][5:v]overlay=x='if(lt(t,122),870+200*cos(0.55*t)-42,728-42)':y='if(lt(t,122),326+168*sin(0.55*t)-42,262-42)':eval=frame[s5]",
        "[s5][5:v]overlay=x='if(lt(t,122),870+200*cos(0.55*t+2.1)-42,728-42)':y='if(lt(t,122),326+168*sin(0.55*t+2.1)-42,390-42)':eval=frame[s6]",
        "[s6][5:v]overlay=x='if(lt(t,122),870+185*cos(0.55*t+4.2)-42,1006-42)':y='if(lt(t,122),326+158*sin(0.55*t+4.2)-42,326-42)':eval=frame[s7]",
        "[s7][6:v]overlay=x='735+135*mod(t*1.6,1)-12':y='266+60*mod(t*1.6,1)-12':enable='between(t,124,150)':eval=frame[s8]",
        "[s8][6:v]overlay=x='735+135*mod(t*1.6+0.5,1)-12':y='386-60*mod(t*1.6+0.5,1)-12':enable='between(t,124,150)':eval=frame[s9]",
        "[s9]drawbox=x=0:y=574:w=1280:h=4:color=#1A2533:t=fill[s10]",
        f"[s10][7:v]overlay=x='-1280+1280*t/{DURATION}':y=574:eval=frame[s11]",
        f"[s11]ass='{ass_escaped}':fontsdir='{fonts_dir}',format=yuv420p[vout]"
    ])

    if preview_mode:
        for t_sec, name in ((15, "prev_ch1.png"), (130, "prev_ch5.png")):
            out_png = TMP_DIR / name
            subprocess.run([
                "ffmpeg", "-y",
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["bg"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["cancer"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["gpnmb_low"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["gpnmb_high"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["hub"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["cart"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["granule"]),
                "-loop", "1", "-t", str(DURATION), "-i", str(sprites["progress"]),
                "-filter_complex", fc + f";[vout]select='gte(t,{t_sec})',setpts=PTS-STARTPTS[snap]",
                "-map", "[snap]", "-frames:v", "1", str(out_png)
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            print("Wrote preview:", out_png)
        return

    out_mp4 = MEDIA_DIR / "cellgemma-explainer-saifistudio.mp4"
    audio_tracks = [
        ("ar", "ara", AUDIO_DIR / "narration-ar.mp3"),
        ("fr", "fra", AUDIO_DIR / "narration-fr.mp3"),
        ("en", "eng", AUDIO_DIR / "narration-en.mp3"),
        ("zgh", "ber", AUDIO_DIR / "narration-zgh.mp3"),
    ]
    for _, _, p in audio_tracks:
        if not p.exists():
            raise FileNotFoundError(f"Missing audio track: {p}")

    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["bg"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["cancer"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["gpnmb_low"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["gpnmb_high"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["hub"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["cart"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["granule"]),
        "-loop", "1", "-t", str(DURATION), "-i", str(sprites["progress"]),
    ]
    for _, _, p in audio_tracks:
        cmd.extend(["-i", str(p)])

    cmd.extend([
        "-filter_complex", fc,
        "-map", "[vout]",
        "-map", "8:a",
        "-map", "9:a",
        "-map", "10:a",
        "-map", "11:a",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "26",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "48k",
        "-disposition:a:0", "default",
        "-metadata", "title=CellGemma Cancer Cell & CAR-T Mechanism",
        "-metadata", "artist=saifistudio",
        "-metadata", "copyright=© 2026 saifistudio",
        "-metadata:s:a:0", "language=ara", "-metadata:s:a:0", "title=Arabic (Default)",
        "-metadata:s:a:1", "language=fra", "-metadata:s:a:1", "title=Français",
        "-metadata:s:a:2", "language=eng", "-metadata:s:a:2", "title=English",
        "-metadata:s:a:3", "language=ber", "-metadata:s:a:3", "title=Tamazight (Amazigh)",
        "-movflags", "+faststart",
        "-t", str(DURATION),
        str(out_mp4),
    ])

    print("Rendering 180s HD MP4 via FFmpeg...")
    subprocess.run(cmd, check=True)
    shutil.rmtree(TMP_DIR, ignore_errors=True)
    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"Rendered {out_mp4} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
