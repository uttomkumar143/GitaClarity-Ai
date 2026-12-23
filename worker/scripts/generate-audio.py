#!/usr/bin/env python3
"""
GitaClarity AI — Emotional Elder-Sage Voice Generation & Studio Mastering Pipeline

Supports:
  - Priority 1: Configured paid neural TTS APIs when env keys exist
                (ELEVENLABS_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY).
  - Priority 2: Live-queried Microsoft Edge Neural TTS (`edge-tts`) selecting warm,
                deep male voices (`bn-BD-PradeepNeural`, `hi-IN-MadhurNeural`,
                `en-IN-PrabhatNeural`) with meditative pacing and clause silences.

Studio Mastering (`ffmpeg`):
  - High-pass (75 Hz) + warm elder chest low-shelf (+2.5 dB @ 155 Hz)
  - Sibilance/metallic softening (-2.2 dB @ 4.2 kHz) + subtle room warmth
  - Real silence insertion (~700 ms after ।, ~1500 ms after ॥ / between shloka & meaning,
    ~1500 ms peaceful decay tail with 120 ms fade-in & 600 ms fade-out)
  - Loudness normalization (-16 LUFS, TP -1.5 dBTP) -> 80 kbps 24 kHz mono MP3.

Usage examples:
  python3 worker/scripts/generate-audio.py --phase1 --out-dir /tmp/gita_audio --manifest src/data/studioAudioManifest.ts
  python3 worker/scripts/generate-audio.py --chapter 2 --langs bn en hi sa --skip-existing
  python3 worker/scripts/generate-audio.py --all --provider auto --dry-run
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import pathlib
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from typing import Any

PHASE_1_VERSES = [
    "BG-1.28", "BG-2.7", "BG-2.11", "BG-2.12", "BG-2.13", "BG-2.14",
    "BG-2.20", "BG-2.22", "BG-2.27", "BG-2.38", "BG-2.40", "BG-2.47",
    "BG-2.48", "BG-2.50", "BG-2.56", "BG-2.62", "BG-2.63", "BG-2.70",
    "BG-3.19", "BG-3.35", "BG-4.7", "BG-4.34", "BG-5.10", "BG-6.5",
    "BG-6.35", "BG-9.22", "BG-11.32", "BG-12.13", "BG-15.15", "BG-18.66",
]

ELDER_SAGE_STYLE_PROMPT = (
    "Speak as a calm, warm, wise elderly South Asian man in his early 60s. "
    "Soft, deep, reassuring chest voice. Slow, meditative pacing with gentle breath pauses after every line. "
    "Clear, unhurried, heartfelt pronunciation — like a loving sage sharing life wisdom. "
    "Not theatrical, not rushed, not robotic."
)

# Priority order per language when selecting live Edge Neural male voices
EDGE_VOICE_CANDIDATES: dict[str, list[str]] = {
    "sa": ["sa-IN-PranavNeural", "hi-IN-MadhurNeural"],
    "hi": ["hi-IN-MadhurNeural"],
    "bn": ["bn-BD-PradeepNeural", "bn-IN-BashkarNeural"],
    "en": ["en-IN-PrabhatNeural", "en-GB-RyanNeural", "en-GB-OliverNeural", "en-US-AndrewMultilingualNeural"],
}

VOICE_TUNING: dict[str, dict[str, str]] = {
    "sa": {"rate": "-18%", "pitch": "-4Hz"},
    "bn": {"rate": "-12%", "pitch": "-4Hz"},
    "hi": {"rate": "-12%", "pitch": "-4Hz"},
    "en": {"rate": "-11%", "pitch": "-4Hz"},
}

REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]


def detect_provider(requested: str) -> str:
    if requested != "auto":
        return requested
    if os.environ.get("ELEVENLABS_API_KEY"):
        return "elevenlabs"
    if os.environ.get("OPENAI_API_KEY"):
        return "openai"
    if os.environ.get("GEMINI_API_KEY"):
        return "gemini"
    return "edge"


def query_edge_voices() -> set[str]:
    res = subprocess.run(
        ["edge-tts", "--list-voices"],
        capture_output=True,
        text=True,
        check=True,
    )
    voices: set[str] = set()
    for line in res.stdout.splitlines():
        parts = line.strip().split()
        if parts:
            voices.add(parts[0])
    return voices


def select_edge_voices(available: set[str]) -> dict[str, str]:
    selected: dict[str, str] = {}
    for lang, candidates in EDGE_VOICE_CANDIDATES.items():
        chosen = next((v for v in candidates if v in available), None)
        if not chosen:
            raise RuntimeError(f"No verified Edge neural voice found for '{lang}' among {candidates}")
        selected[lang] = chosen
    return selected


def load_verses_from_repo() -> list[dict[str, Any]]:
    cmd = [
        "npx",
        "tsx",
        "-e",
        "import { VERIFIED_VERSES } from './src/data/verses'; process.stdout.write(JSON.stringify(VERIFIED_VERSES));",
    ]
    res = subprocess.run(cmd, cwd=str(REPO_ROOT), capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


def split_sanskrit_clauses(text: str) -> list[tuple[str, float]]:
    """Returns [(spoken_clause, pause_after_sec), ...] with ~700ms after । and ~1500ms after ॥."""
    cleaned = text.strip()
    pieces = re.findall(r"[^।॥\n]+[।॥\n]*", cleaned)
    clauses: list[tuple[str, float]] = []
    for p in pieces:
        pause = 0.70
        if "॥" in p:
            pause = 1.50
        elif "।" in p:
            pause = 0.70
        spoken = re.sub(r"[।॥\|\n]+", " ", p).strip()
        # Clean stray speaker colon or spaces while preserving Devanagari
        spoken = re.sub(r"\s+", " ", spoken)
        if spoken and re.search(r"[\u0900-\u097F]", spoken):
            clauses.append((spoken, pause))
    return clauses


def split_meaning_clauses(text: str) -> list[tuple[str, float]]:
    """Splits meaning into calm sentences/clauses with gentle breath pauses."""
    cleaned = re.sub(r"\s+", " ", text.strip())
    pieces = re.findall(r"[^.।!?;—\n]+[.।!?;—\n]*", cleaned)
    clauses: list[tuple[str, float]] = []
    for p in pieces:
        raw = p.strip()
        if not raw:
            continue
        pause = 0.55 if re.search(r"[.।!?]$", raw) else 0.35
        clauses.append((raw, pause))
    return clauses


def synth_edge(text: str, voice: str, rate: str, pitch: str, out_mp3: pathlib.Path) -> None:
    cmd = [
        "edge-tts",
        "--voice", voice,
        f"--rate={rate}",
        f"--pitch={pitch}",
        "--text", text,
        "--write-media", str(out_mp3),
    ]
    last_err: Exception | None = None
    for attempt in range(5):
        if attempt > 0:
            time.sleep(min(8.0, (1.2 * (2 ** (attempt - 1))) + random.uniform(0.15, 0.75)))
        try:
            subprocess.run(cmd, capture_output=True, text=True, check=True)
            if out_mp3.exists() and out_mp3.stat().st_size > 256:
                return
        except subprocess.CalledProcessError as exc:
            last_err = exc
    if last_err is not None:
        raise last_err
    raise RuntimeError(f"edge-tts produced empty output for {out_mp3}")


def synth_openai(text: str, lang: str, out_mp3: pathlib.Path) -> None:
    api_key = os.environ["OPENAI_API_KEY"]
    payload = json.dumps({
        "model": os.environ.get("OPENAI_TTS_MODEL", "gpt-4o-mini-tts"),
        "voice": os.environ.get("OPENAI_TTS_VOICE", "onyx"),
        "input": text,
        "instructions": f"{ELDER_SAGE_STYLE_PROMPT} Language: {lang}.",
        "response_format": "mp3",
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/speech",
        data=payload,
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        out_mp3.write_bytes(resp.read())


def synth_elevenlabs(text: str, out_mp3: pathlib.Path) -> None:
    api_key = os.environ["ELEVENLABS_API_KEY"]
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB")
    payload = json.dumps({
        "text": text,
        "model_id": os.environ.get("ELEVENLABS_MODEL_ID", "eleven_multilingual_v2"),
        "voice_settings": {"stability": 0.72, "similarity_boost": 0.78, "style": 0.15, "use_speaker_boost": True},
    }).encode("utf-8")
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
        data=payload,
        headers={"xi-api-key": api_key, "Content-Type": "application/json", "Accept": "audio/mpeg"},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        out_mp3.write_bytes(resp.read())


def synthesize_clip(
    provider: str,
    text: str,
    lang: str,
    voice_map: dict[str, str],
    out_mp3: pathlib.Path,
) -> None:
    if provider == "elevenlabs":
        synth_elevenlabs(text, out_mp3)
    elif provider == "openai":
        synth_openai(text, lang, out_mp3)
    else:
        tune = VOICE_TUNING[lang]
        synth_edge(text, voice_map[lang], tune["rate"], tune["pitch"], out_mp3)


def probe_duration_sec(path: pathlib.Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def build_silent_wav(sec: float, out_wav: pathlib.Path) -> None:
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "lavfi", "-t", f"{sec:.3f}",
            "-i", "anullsrc=r=24000:cl=mono",
            "-c:a", "pcm_s16le", str(out_wav),
        ],
        capture_output=True,
        text=True,
        check=True,
    )


def master_stitch_and_encode(
    segment_paths: list[pathlib.Path],
    out_mp3: pathlib.Path,
    work_dir: pathlib.Path,
) -> float:
    """Concatenates WAV/MP3 + silence segments, applies elder-sage warm EQ/room/loudnorm, fades, encodes MP3."""
    if not segment_paths:
        raise ValueError("Cannot master empty segment list")

    work_dir.mkdir(parents=True, exist_ok=True)
    raw_concat = work_dir / "raw_concat.wav"
    inputs: list[str] = []
    filters: list[str] = []
    for idx, seg in enumerate(segment_paths):
        inputs.extend(["-i", str(seg)])
        filters.append(f"[{idx}:a]aresample=24000,aformat=sample_fmts=fltp:channel_layouts=mono[s{idx}]")

    concat_labels = "".join(f"[s{i}]" for i in range(len(segment_paths)))
    filter_complex = ";".join(filters) + f";{concat_labels}concat=n={len(segment_paths)}:v=0:a=1[cat]"
    subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", filter_complex, "-map", "[cat]", "-c:a", "pcm_s16le", str(raw_concat)],
        capture_output=True,
        text=True,
        check=True,
    )

    total_dur = probe_duration_sec(raw_concat)
    fade_out_start = max(0.2, total_dur - 0.60)
    master_chain = (
        "highpass=f=75,"
        "lowshelf=f=155:g=2.5:t=q:w=0.8,"
        "equalizer=f=4200:t=q:w=1.4:g=-2.2,"
        "aecho=0.85:0.88:18:0.10,"
        "loudnorm=I=-16:TP=-1.5:LRA=9,"
        f"afade=t=in:st=0:d=0.12,afade=t=out:st={fade_out_start:.3f}:d=0.60"
    )
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_concat),
            "-af", master_chain,
            "-c:a", "libmp3lame", "-b:a", "80k", "-ar", "24000", "-ac", "1",
            str(out_mp3),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return probe_duration_sec(out_mp3)


def generate_verse_all_langs(
    verse: dict[str, Any],
    langs: list[str],
    out_dir: pathlib.Path,
    provider: str,
    voice_map: dict[str, str],
    skip_existing: bool,
) -> dict[str, dict[str, Any]]:
    vid = verse["id"]
    ch = verse["chapter"]
    vnum = verse["verse"]
    filename = f"{ch}-{vnum}.mp3"

    targets = {lg: out_dir / lg / filename for lg in langs}
    if skip_existing and all(p.exists() and p.stat().st_size > 2048 for p in targets.values()):
        sa_path = out_dir / "sa" / filename
        sa_ms = max(1000, int(round((probe_duration_sec(sa_path) - 1.5) * 1000))) if sa_path.exists() else 0
        results: dict[str, dict[str, Any]] = {}
        for lg, p in targets.items():
            dur = probe_duration_sec(p)
            total_ms = int(round(dur * 1000))
            sa_ratio = 1.0 if lg == "sa" else (
                round(min(0.85, max(0.15, sa_ms / max(1, total_ms))), 3) if sa_ms > 0 else 0.40
            )
            results[lg] = {
                "verseId": vid,
                "chapter": ch,
                "verse": vnum,
                "lang": lg,
                "path": f"/audio/{lg}/{filename}",
                "durationMs": total_ms,
                "saEndRatio": sa_ratio,
            }
        return results

    with tempfile.TemporaryDirectory(prefix=f"gita_{ch}_{vnum}_") as tmp_str:
        tmp = pathlib.Path(tmp_str)
        sil_035 = tmp / "sil_035.wav"
        sil_055 = tmp / "sil_055.wav"
        sil_070 = tmp / "sil_070.wav"
        sil_150 = tmp / "sil_150.wav"
        build_silent_wav(0.35, sil_035)
        build_silent_wav(0.55, sil_055)
        build_silent_wav(0.70, sil_070)
        build_silent_wav(1.50, sil_150)

        # Build reusable Sanskrit sequence once per verse
        sa_clauses = split_sanskrit_clauses(verse["sanskrit"])
        sa_parts: list[pathlib.Path] = []
        for idx, (clause_text, pause_sec) in enumerate(sa_clauses):
            clip = tmp / f"sa_{idx}.mp3"
            synthesize_clip(provider, clause_text, "sa", voice_map, clip)
            sa_parts.append(clip)
            if idx < len(sa_clauses) - 1:
                sa_parts.append(sil_070 if pause_sec < 1.0 else sil_150)

        sa_duration_ms = 0
        for p_item in sa_parts:
            sa_duration_ms += int(round(probe_duration_sec(p_item) * 1000))

        results: dict[str, dict[str, Any]] = {}

        if "sa" in langs:
            sa_out = targets["sa"]
            if not (skip_existing and sa_out.exists() and sa_out.stat().st_size > 2048):
                sa_final_parts = [*sa_parts, sil_150]
                dur = master_stitch_and_encode(sa_final_parts, sa_out, tmp / "work_sa")
            else:
                dur = probe_duration_sec(sa_out)
            results["sa"] = {
                "verseId": vid,
                "chapter": ch,
                "verse": vnum,
                "lang": "sa",
                "path": f"/audio/sa/{filename}",
                "durationMs": int(round(dur * 1000)),
                "saEndRatio": 1.0,
            }

        for lg in [x for x in langs if x != "sa"]:
            out_path = targets[lg]
            if skip_existing and out_path.exists() and out_path.stat().st_size > 2048:
                dur = probe_duration_sec(out_path)
                results[lg] = {
                    "verseId": vid,
                    "chapter": ch,
                    "verse": vnum,
                    "lang": lg,
                    "path": f"/audio/{lg}/{filename}",
                    "durationMs": int(round(dur * 1000)),
                    "saEndRatio": round(min(0.85, max(0.15, sa_duration_ms / max(1, dur * 1000))), 3),
                }
                continue

            mn_clauses = split_meaning_clauses(verse["translation"][lg])
            mn_parts: list[pathlib.Path] = []
            for idx, (clause_text, pause_sec) in enumerate(mn_clauses):
                clip = tmp / f"{lg}_{idx}.mp3"
                synthesize_clip(provider, clause_text, lg, voice_map, clip)
                mn_parts.append(clip)
                if idx < len(mn_clauses) - 1:
                    mn_parts.append(sil_055 if pause_sec >= 0.5 else sil_035)

            # Combined structure: Sanskrit shloka -> 1.5s pause -> elder-male meaning -> 1.5s peaceful tail
            combined = [*sa_parts, sil_150, *mn_parts, sil_150]
            dur = master_stitch_and_encode(combined, out_path, tmp / f"work_{lg}")
            total_ms = int(round(dur * 1000))
            sa_ratio = round(min(0.85, max(0.15, sa_duration_ms / max(1, total_ms))), 3)
            results[lg] = {
                "verseId": vid,
                "chapter": ch,
                "verse": vnum,
                "lang": lg,
                "path": f"/audio/{lg}/{filename}",
                "durationMs": total_ms,
                "saEndRatio": sa_ratio,
            }

        return results


def write_ts_manifest(entries: list[dict[str, Any]], manifest_path: pathlib.Path) -> None:
    entries_sorted = sorted(entries, key=lambda e: (e["chapter"], e["verse"], e["lang"]))
    lines = [
        "// Auto-generated by worker/scripts/generate-audio.py — verified mastered voice recordings",
        "import type { AudioLang } from '../services/audio';",
        "",
        "export interface StudioAudioEntry {",
        "  key: string;",
        "  verseId: string;",
        "  lang: AudioLang;",
        "  path: string;",
        "  durationMs: number;",
        "  saEndRatio: number;",
        "  hasCombinedShloka: boolean;",
        "}",
        "",
        "export const GENERATED_STUDIO_AUDIO: StudioAudioEntry[] = [",
    ]
    for e in entries_sorted:
        key = f"{e['lang']}:{e['verseId']}"
        has_combined = "false" if e["lang"] == "sa" else "true"
        lines.append(
            f"  {{ key: '{key}', verseId: '{e['verseId']}', lang: '{e['lang']}', "
            f"path: '{e['path']}', durationMs: {e['durationMs']}, "
            f"saEndRatio: {e['saEndRatio']}, hasCombinedShloka: {has_combined} }},"
        )
    lines.extend(["];", ""])
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate & master emotional elder-sage audio for GitaClarity AI.")
    scope = parser.add_mutually_exclusive_group(required=True)
    scope.add_argument("--phase1", action="store_true", help="Generate Phase 1 top 30 high-impact canonical shlokas.")
    scope.add_argument("--chapter", type=int, help="Generate all verses for one chapter (1-18).")
    scope.add_argument("--verses", nargs="+", help="Specific verse IDs (e.g. BG-2.47 BG-18.66).")
    scope.add_argument("--all", action="store_true", help="Generate all 700 canonical verses.")

    parser.add_argument("--langs", nargs="+", default=["sa", "bn", "hi", "en"], choices=["sa", "bn", "hi", "en"])
    parser.add_argument("--provider", default="auto", choices=["auto", "edge", "elevenlabs", "openai", "gemini"])
    parser.add_argument("--out-dir", type=pathlib.Path, default=REPO_ROOT / ".audio_build")
    parser.add_argument("--manifest", type=pathlib.Path, default=REPO_ROOT / "src" / "data" / "studioAudioManifest.ts")
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--skip-existing", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            print(f"ERROR: '{tool}' not found in PATH.", file=sys.stderr)
            return 1

    provider = detect_provider(args.provider)
    voice_map: dict[str, str] = {}
    if provider == "edge":
        if not shutil.which("edge-tts"):
            print("ERROR: 'edge-tts' not found in PATH.", file=sys.stderr)
            return 1
        available = query_edge_voices()
        voice_map = select_edge_voices(available)

    all_verses = load_verses_from_repo()
    by_id = {v["id"]: v for v in all_verses}

    if args.phase1:
        selected = [by_id[vid] for vid in PHASE_1_VERSES]
    elif args.chapter is not None:
        selected = [v for v in all_verses if v["chapter"] == args.chapter]
    elif args.verses:
        selected = [by_id[vid] for vid in args.verses]
    else:
        selected = all_verses

    print(f"Provider: {provider} | Voices: {voice_map or 'API'} | Verses: {len(selected)} | Langs: {args.langs}")
    if args.dry_run:
        print("Dry run sample:", [v["id"] for v in selected[:10]])
        return 0

    all_entries: list[dict[str, Any]] = []
    errors: list[tuple[str, str]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {
            pool.submit(
                generate_verse_all_langs,
                v,
                args.langs,
                args.out_dir,
                provider,
                voice_map,
                args.skip_existing,
            ): v["id"]
            for v in selected
        }
        completed = 0
        for fut in concurrent.futures.as_completed(futs):
            vid = futs[fut]
            try:
                res_map = fut.result()
                all_entries.extend(res_map.values())
                completed += 1
                print(f"[{completed}/{len(selected)}] {vid} OK ({', '.join(res_map.keys())})", flush=True)
            except Exception as exc:
                errors.append((vid, str(exc)))
                print(f"[ERROR] {vid}: {exc}", file=sys.stderr, flush=True)

    if all_entries and args.manifest:
        write_ts_manifest(all_entries, args.manifest)
        print(f"Wrote manifest ({len(all_entries)} tracks) -> {args.manifest}")

    if errors:
        print(f"FAILED {len(errors)} verses: {errors}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
