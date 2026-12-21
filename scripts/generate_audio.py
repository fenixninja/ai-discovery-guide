#!/usr/bin/env python3
"""Generate Spanish MP3 audios + word-level timestamp JSONs for geo.fenix.ninja
via ElevenLabs (eleven_v4 + /with-timestamps).

Reads ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID from
environment, local .env, or fallback ../europa-fenix-ninja/.env.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DATA_JS = ROOT / "js/audio-data.js"
OUT_DIR = ROOT / "assets/audio"
ENV_FILES = [ROOT / ".env", ROOT.parent / "europa-fenix-ninja/.env"]

DEFAULT_VOICE_ID = "go2sPdhRA6jSLdwGHf8d"
DEFAULT_MODEL_ID = "eleven_v4"

FORBIDDEN_CASE_INSENSITIVE: list[tuple[str, re.Pattern[str]]] = [
    ("bracket character or unstripped Audio Tag", re.compile(r"[\[\]]")),
    ("raw URL (http/https)", re.compile(r"https?://", re.IGNORECASE)),
    ("raw URL (www.)", re.compile(r"\bwww\.", re.IGNORECASE)),
    ("forbidden term 'ROI-AI'", re.compile(r"\bROI-AI\b", re.IGNORECASE)),
    ("forbidden term 'PDF'", re.compile(r"\bPDF\b", re.IGNORECASE)),
    ("forbidden term 'HTML'", re.compile(r"\bHTML\b", re.IGNORECASE)),
    ("forbidden term 'guía'", re.compile(r"\bgu[ií]a\b", re.IGNORECASE)),
    ("forbidden badge 'VOZ FENIX'", re.compile(r"VOZ\s+FENIX", re.IGNORECASE)),
    ("forbidden pill 'HOVER / FOCUS'", re.compile(r"HOVER\s*/\s*FOCUS", re.IGNORECASE)),
    ("hyphenated 'ai-discovery-mcp' in spoken text", re.compile(r"\bai-discovery-mcp\b", re.IGNORECASE)),
]

FORBIDDEN_UPPERCASE_ACRONYMS: list[tuple[str, re.Pattern[str]]] = [
    (
        "harsh literal uppercase acronym",
        re.compile(
            r"\b(?:MCP|JSON-LD|WAF|CDN|CSR|SSR|CORS|URL|HTTP|SBFM|CLI|IDE|SEO|GEO|API|RAG|DNS|SSL|TLS|JS|CSS|DOM|LLMs?|SPA|YAML)\b"
        ),
    ),
]


def load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def extract_scripts(js_path: Path) -> list[tuple[str, str]]:
    text = js_path.read_text(encoding="utf-8")
    pattern = re.compile(
        r"src:\s*'assets/audio/([^'?]+\.mp3)(?:\?[^']*)?'.*?script:\s*\n?\s*'((?:\\.|[^'\\])*)'",
        re.DOTALL,
    )
    items: list[tuple[str, str]] = []
    for m in pattern.finditer(text):
        filename = m.group(1)
        script = m.group(2).replace("\\'", "'")
        items.append((filename, script))
    return items


def strip_audio_tags(text: str) -> str:
    cleaned = re.sub(r"\[[^\]]*\]", " ", text)
    return " ".join(cleaned.split())


def check_clean_text_hygiene(label: str, clean_text: str) -> list[str]:
    errors: list[str] = []
    if not clean_text.strip():
        errors.append(f"{label}: clean text is empty")
        return errors
    for desc, pat in FORBIDDEN_CASE_INSENSITIVE:
        m = pat.search(clean_text)
        if m:
            errors.append(f"{label}: found {desc}: {m.group(0)!r}")
    for desc, pat in FORBIDDEN_UPPERCASE_ACRONYMS:
        m = pat.search(clean_text)
        if m:
            errors.append(f"{label}: found {desc}: {m.group(0)!r}")
    return errors


def check_js_file_hygiene(js_path: Path) -> list[str]:
    raw = js_path.read_text(encoding="utf-8")
    errors: list[str] = []
    for forbidden in ("VOZ FENIX", "HOVER / FOCUS"):
        if re.search(re.escape(forbidden), raw, re.IGNORECASE):
            errors.append(f"{js_path.name}: contains forbidden label {forbidden!r}")
    return errors


def is_valid_alignment(aln: object) -> bool:
    if not isinstance(aln, dict):
        return False
    chars = aln.get("characters")
    starts = aln.get("character_start_times_seconds")
    ends = aln.get("character_end_times_seconds")
    if not (isinstance(chars, list) and isinstance(starts, list) and isinstance(ends, list)):
        return False
    if not chars or not (len(chars) == len(starts) == len(ends)):
        return False
    last_start = -1.0
    for s, e in zip(starts, ends):
        if s is None or e is None:
            continue
        if s < 0 or e < s or s + 0.05 < last_start:
            return False
        last_start = max(last_start, float(s))
    return True


def build_words_from_alignment(aln: dict) -> tuple[str, list[dict[str, object]], float]:
    chars: list[str] = aln["characters"]
    starts: list[float | None] = aln["character_start_times_seconds"]
    ends: list[float | None] = aln["character_end_times_seconds"]

    if not (len(chars) == len(starts) == len(ends)) or not chars:
        raise ValueError("Invalid alignment arrays: empty or mismatched lengths")

    words: list[dict[str, object]] = []
    buf: list[str] = []
    w_start: float | None = None
    w_end: float | None = None
    in_bracket = False
    prev_word_start = 0.0

    def flush() -> None:
        nonlocal buf, w_start, w_end, prev_word_start
        if not buf:
            return
        word_str = "".join(buf)
        s = 0.0 if w_start is None else max(0.0, float(w_start))
        e = s if w_end is None else max(s, float(w_end))
        s_r = round(s, 3)
        e_r = round(e, 3)
        if s_r < prev_word_start:
            s_r = prev_word_start
        if e_r < s_r:
            e_r = s_r
        prev_word_start = s_r
        words.append({"word": word_str, "start": s_r, "end": e_r})
        buf = []
        w_start = None
        w_end = None

    for ch, st, en in zip(chars, starts, ends):
        if ch == "[":
            flush()
            in_bracket = True
            continue
        if in_bracket:
            if ch == "]":
                in_bracket = False
            continue
        if ch.isspace():
            flush()
            continue
        buf.append(ch)
        if st is not None:
            st_f = float(st)
            w_start = st_f if w_start is None else min(w_start, st_f)
        if en is not None:
            en_f = float(en)
            w_end = en_f if w_end is None else max(w_end, en_f)

    flush()

    if not words:
        raise ValueError("Alignment produced 0 words after stripping Audio Tags")

    clean_text = " ".join(str(w["word"]) for w in words)
    raw_duration = round(max((float(t) for t in ends if t is not None), default=0.0), 3)
    last_end = float(words[-1]["end"])
    duration = max(raw_duration, last_end)
    if duration <= 0.0:
        raise ValueError("Derived audio duration is <= 0")

    return clean_text, words, round(duration, 3)


def synthesize_with_timestamps(
    api_key: str, voice_id: str, model_id: str, text: str
) -> tuple[bytes, dict, dict[str, str]]:
    url = (
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
        "/with-timestamps?output_format=mp3_44100_128"
    )
    payload = json.dumps(
        {
            "text": text,
            "model_id": model_id,
            "language_code": "es",
            "voice_settings": {
                "stability": 0.50,
                "similarity_boost": 0.78,
            },
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        headers = {k.lower(): v for k, v in resp.headers.items()}
        body = json.loads(resp.read().decode("utf-8"))

    audio_b64 = body.get("audio_base64")
    if not audio_b64:
        raise ValueError("Missing audio_base64 in ElevenLabs response")
    audio_bytes = base64.b64decode(audio_b64)
    validate_mp3_bytes("response", audio_bytes)

    aln = body.get("alignment")
    if not is_valid_alignment(aln):
        norm = body.get("normalized_alignment")
        if is_valid_alignment(norm):
            aln = norm
        else:
            raise ValueError("Missing or invalid alignment and normalized_alignment in response")

    return audio_bytes, aln, headers


def validate_mp3_bytes(label: str, data: bytes) -> None:
    if len(data) < 10 * 1024:
        raise ValueError(f"{label}: MP3 too small ({len(data)} bytes < 10 KB)")
    is_id3 = data[:3] == b"ID3"
    is_mpeg_sync = len(data) >= 2 and data[0] == 0xFF and (data[1] & 0xE0) == 0xE0
    if not (is_id3 or is_mpeg_sync):
        raise ValueError(f"{label}: invalid MP3 header ({data[:4]!r})")


def validate_json_file(json_path: Path, expected_id: str) -> list[str]:
    errors: list[str] = []
    if not json_path.exists():
        return [f"{json_path.name}: missing file"]
    if json_path.stat().st_size == 0:
        return [f"{json_path.name}: empty file"]

    try:
        data = json.loads(json_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return [f"{json_path.name}: invalid JSON ({exc})"]

    if data.get("id") != expected_id:
        errors.append(f"{json_path.name}: expected id={expected_id!r}, got {data.get('id')!r}")

    duration = data.get("duration")
    if not isinstance(duration, (int, float)) or duration <= 0:
        errors.append(f"{json_path.name}: invalid duration {duration!r}")

    text = data.get("text")
    words = data.get("words")
    if not isinstance(text, str) or not text.strip():
        errors.append(f"{json_path.name}: missing/empty text")
        return errors
    if not isinstance(words, list) or len(words) <= 10:
        errors.append(f"{json_path.name}: expected words.length > 10, got {len(words) if isinstance(words, list) else None}")
        return errors

    prev_start = 0.0
    rebuilt: list[str] = []
    for idx, w in enumerate(words):
        if not isinstance(w, dict):
            errors.append(f"{json_path.name}: word[{idx}] not an object")
            continue
        word_str = w.get("word")
        st = w.get("start")
        en = w.get("end")
        if not isinstance(word_str, str) or not word_str or any(c.isspace() for c in word_str):
            errors.append(f"{json_path.name}: word[{idx}] invalid word {word_str!r}")
            continue
        if not isinstance(st, (int, float)) or not isinstance(en, (int, float)):
            errors.append(f"{json_path.name}: word[{idx}] non-numeric start/end")
            continue
        if st < 0 or en < st:
            errors.append(f"{json_path.name}: word[{idx}] invalid range start={st} end={en}")
        if st < prev_start:
            errors.append(f"{json_path.name}: word[{idx}] non-monotonic start {st} < {prev_start}")
        prev_start = float(st)
        rebuilt.append(word_str)
        if "[" in word_str or "]" in word_str:
            errors.append(f"{json_path.name}: word[{idx}] contains bracket {word_str!r}")

    if " ".join(rebuilt) != text:
        errors.append(f"{json_path.name}: joined words do not match text")
    if isinstance(duration, (int, float)) and words and float(duration) < float(words[-1]["end"]):
        errors.append(f"{json_path.name}: duration {duration} < last word end {words[-1]['end']}")

    errors.extend(check_clean_text_hygiene(json_path.name, text))
    return errors


def run_scripts_lint(scripts: list[tuple[str, str]]) -> list[str]:
    errors = check_js_file_hygiene(AUDIO_DATA_JS)
    for filename, script in scripts:
        if "[" not in script or "]" not in script:
            errors.append(f"{filename}: script has no ElevenLabs Audio Tags")
        clean = strip_audio_tags(script)
        errors.extend(check_clean_text_hygiene(f"script:{filename}", clean))
    return errors


def run_full_validation(scripts: list[tuple[str, str]]) -> int:
    errors = run_scripts_lint(scripts)
    if len(scripts) != 5:
        errors.append(f"Expected 5 scripts in {AUDIO_DATA_JS.name}, found {len(scripts)}")

    for filename, _ in scripts:
        stem = Path(filename).stem
        mp3_path = OUT_DIR / filename
        json_path = OUT_DIR / f"{stem}.json"

        if not mp3_path.exists():
            errors.append(f"{filename}: missing MP3 at {mp3_path}")
        else:
            try:
                validate_mp3_bytes(filename, mp3_path.read_bytes())
            except Exception as exc:
                errors.append(str(exc))

        errors.extend(validate_json_file(json_path, stem))

    if errors:
        print("VALIDATION FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"VALIDATION PASSED: {len(scripts)} scripts, MP3s, and word-timestamp JSONs verified cleanly.")
    for filename, _ in scripts:
        stem = Path(filename).stem
        mp3_kb = (OUT_DIR / filename).stat().st_size / 1024
        jdata = json.loads((OUT_DIR / f"{stem}.json").read_text(encoding="utf-8"))
        print(
            f"  [OK] {filename:<20} {mp3_kb:6.1f} KB | "
            f"{stem}.json: {len(jdata['words']):3d} words, duration={jdata['duration']:.2f}s"
        )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate ElevenLabs audio + word timestamps for geo.fenix.ninja")
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 and JSON files")
    parser.add_argument("--only", type=str, help="Substring filter on filename")
    parser.add_argument("--scripts-only", action="store_true", help="Lint scripts in js/audio-data.js without API calls")
    parser.add_argument(
        "--validate-only",
        action="store_true",
        help="Validate scripts + existing MP3/JSON files without API calls",
    )
    args = parser.parse_args()

    scripts = extract_scripts(AUDIO_DATA_JS)
    if args.only:
        scripts = [s for s in scripts if args.only in s[0]]

    if not scripts:
        print("ERROR: No scripts extracted from js/audio-data.js", file=sys.stderr)
        return 1

    if args.scripts_only:
        errs = run_scripts_lint(scripts)
        if errs:
            print("SCRIPTS LINT FAILED:", file=sys.stderr)
            for err in errs:
                print(f"  - {err}", file=sys.stderr)
            return 1
        print(f"SCRIPTS LINT PASSED: {len(scripts)} scripts verified cleanly.")
        return 0

    if args.validate_only:
        return run_full_validation(scripts)

    lint_errs = run_scripts_lint(scripts)
    if lint_errs:
        print("PRE-GENERATION LINT FAILED:", file=sys.stderr)
        for err in lint_errs:
            print(f"  - {err}", file=sys.stderr)
        return 1

    for env_path in ENV_FILES:
        load_dotenv(env_path)

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", DEFAULT_VOICE_ID).strip()
    model_id = os.environ.get("ELEVENLABS_MODEL_ID", DEFAULT_MODEL_ID).strip()

    if not api_key:
        print("ERROR: ELEVENLABS_API_KEY not found in env, .env, or ../europa-fenix-ninja/.env", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    total_chars = sum(len(s[1]) for s in scripts)
    print(f"Generating {len(scripts)} audios with timestamps ({total_chars:,} chars, model={model_id}, voice={voice_id})")

    cost_sum = 0
    for filename, script in scripts:
        stem = Path(filename).stem
        mp3_path = OUT_DIR / filename
        json_path = OUT_DIR / f"{stem}.json"

        mp3_ok = mp3_path.exists() and mp3_path.stat().st_size >= 10 * 1024
        json_ok = json_path.exists() and not validate_json_file(json_path, stem)
        if mp3_ok and json_ok and not args.force:
            print(f"  [SKIP] {filename} ({mp3_path.stat().st_size // 1024} KB) + {json_path.name}")
            continue

        last_err: str | None = None
        for attempt in range(3):
            try:
                audio_bytes, aln, headers = synthesize_with_timestamps(api_key, voice_id, model_id, script)
                clean_text, words, duration = build_words_from_alignment(aln)
                clean_errs = check_clean_text_hygiene(json_path.name, clean_text)
                if clean_errs:
                    raise ValueError("; ".join(clean_errs))

                payload_json = {
                    "id": stem,
                    "version": 1,
                    "voice_id": voice_id,
                    "model_id": model_id,
                    "language_code": "es",
                    "duration": duration,
                    "text": clean_text,
                    "words": words,
                }
                mp3_path.write_bytes(audio_bytes)
                json_path.write_text(
                    json.dumps(payload_json, indent=2, ensure_ascii=False) + "\n",
                    encoding="utf-8",
                )
                raw_cost = headers.get("character-cost") or headers.get("x-character-count") or "0"
                cc = int(raw_cost) if str(raw_cost).isdigit() else 0
                cost_sum += cc
                print(
                    f"  [OK]   {filename} ({len(audio_bytes) / 1024:.1f} KB) + "
                    f"{json_path.name} ({len(words)} words, {duration:.2f}s, cost={cc})"
                )
                last_err = None
                break
            except urllib.error.HTTPError as exc:
                err_body = exc.read().decode("utf-8", errors="replace")
                last_err = f"HTTP {exc.code}: {err_body[:240]}"
                if exc.code in (429, 500, 502, 503, 504) and attempt < 2:
                    time.sleep(2 * (attempt + 1))
                    continue
                break
            except Exception as exc:
                last_err = str(exc)
                if attempt < 2:
                    time.sleep(1.5 * (attempt + 1))
                    continue
                break

        if last_err is not None:
            print(f"  [ERR]  {filename}: {last_err}", file=sys.stderr)
            return 1

    print(f"Done! Total ElevenLabs character-cost reported: {cost_sum:,}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
