#!/usr/bin/env python3
"""Black-box acceptance & verification suite for geo.fenix.ninja audio tour.

Run with:
  uv run --offline --with playwright python tests/verify_audio_tour.py
"""

from __future__ import annotations

import json
import os
import pathlib
import re
import sys
import threading
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from playwright.sync_api import Page, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "assets" / "audio"

CAPSULES: list[tuple[str, str]] = [
    ("geo", "tab1-geo"),
    ("caso", "tab2-caso"),
    ("industria", "tab3-industria"),
    ("playbooks", "tab4-playbooks"),
    ("auditoria", "tab5-auditoria"),
]

VIEWPORTS: list[tuple[int, int]] = [
    (360, 800),
    (390, 844),
    (768, 1024),
    (1280, 720),
    (1920, 1080),
    (2560, 1440),
]

EXPECTED_VOICE_ID = "go2sPdhRA6jSLdwGHf8d"
EXPECTED_MODEL_ID = "eleven_v4"
EXPECTED_LANG = "es"
ACCENT_RGB = "rgb(242, 92, 31)"

FORBIDDEN_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("audio tag bracket", re.compile(r"[\[\]]")),
    ("raw URL", re.compile(r"(?:https?://|www\.)", re.IGNORECASE)),
    ("ROI-AI", re.compile(r"\bROI-AI\b", re.IGNORECASE)),
    ("PDF", re.compile(r"\bPDF\b", re.IGNORECASE)),
    ("HTML", re.compile(r"\bHTML\b", re.IGNORECASE)),
    ("guía", re.compile(r"\bgu[ií]a\b", re.IGNORECASE)),
    ("literal uppercase MCP", re.compile(r"\bMCP\b")),
    ("ai-discovery-mcp", re.compile(r"ai-discovery-mcp", re.IGNORECASE)),
]


class RangeHTTPRequestHandler(SimpleHTTPRequestHandler):
    """Static handler with HTTP Byte-Range (206) support so Chromium <audio> seeks reliably."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".mp3": "audio/mpeg",
        ".json": "application/json",
        ".js": "application/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".png": "image/png",
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        return

    def send_head(self):  # type: ignore[override]
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()

        ctype = self.guess_type(path)
        try:
            f = open(path, "rb")
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return None

        try:
            fs = os.fstat(f.fileno())
            size = fs.st_size
            range_header = self.headers.get("Range")
            if range_header and range_header.startswith("bytes="):
                spec = range_header[len("bytes=") :].split(",")[0].strip()
                start_s, _, end_s = spec.partition("-")
                start = int(start_s) if start_s else 0
                end = int(end_s) if end_s else size - 1
                if start >= size or start < 0 or end < start:
                    f.close()
                    self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.end_headers()
                    return None
                end = min(end, size - 1)
                length = end - start + 1
                f.seek(start)
                self.send_response(HTTPStatus.PARTIAL_CONTENT)
                self.send_header("Content-type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
                self.send_header("Content-Length", str(length))
                self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
                self.end_headers()
                self._range_remaining = length
                return f

            self._range_remaining = None
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(size))
            self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
            self.end_headers()
            return f
        except Exception:
            f.close()
            raise

    def copyfile(self, source, outputfile) -> None:  # type: ignore[override]
        remaining = getattr(self, "_range_remaining", None)
        if remaining is None:
            super().copyfile(source, outputfile)
            return
        bufsize = 64 * 1024
        while remaining > 0:
            chunk = source.read(min(bufsize, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)


class QuietThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server() -> tuple[QuietThreadingHTTPServer, int]:
    server = QuietThreadingHTTPServer(("127.0.0.1", 0), RangeHTTPRequestHandler)
    port = int(server.server_address[1])
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def find_chromium_executable() -> str | None:
    cache = pathlib.Path.home() / ".cache" / "ms-playwright"
    if not cache.exists():
        return None
    candidates = sorted(cache.glob("chromium-*/chrome-linux*/chrome"))
    if candidates:
        return str(candidates[-1])
    shell_candidates = sorted(
        cache.glob("chromium_headless_shell-*/chrome-headless-shell-linux*/chrome-headless-shell")
    )
    if shell_candidates:
        return str(shell_candidates[-1])
    return None


def launch_browser(p: Any):
    args = ["--autoplay-policy=no-user-gesture-required"]
    try:
        return p.chromium.launch(headless=True, args=args)
    except Exception:
        exe = find_chromium_executable()
        if not exe:
            raise
        return p.chromium.launch(headless=True, executable_path=exe, args=args)


def assert_cond(cond: bool, msg: str) -> None:
    if not cond:
        raise AssertionError(msg)


def verify_static_assets() -> dict[str, dict[str, Any]]:
    print("[1/4] Verifying static MP3 + JSON assets & copywriting hygiene...")
    loaded: dict[str, dict[str, Any]] = {}

    for tab_id, stem in CAPSULES:
        mp3_path = AUDIO_DIR / f"{stem}.mp3"
        json_path = AUDIO_DIR / f"{stem}.json"

        assert_cond(mp3_path.is_file(), f"Missing MP3: {mp3_path}")
        mp3_bytes = mp3_path.read_bytes()
        assert_cond(len(mp3_bytes) > 10_240, f"MP3 too small ({len(mp3_bytes)} B): {mp3_path}")
        valid_id3 = mp3_bytes[:3] == b"ID3"
        valid_mpeg = len(mp3_bytes) >= 2 and mp3_bytes[0] == 0xFF and (mp3_bytes[1] & 0xE0) == 0xE0
        assert_cond(valid_id3 or valid_mpeg, f"Invalid MP3 header in {mp3_path}: {mp3_bytes[:4]!r}")

        assert_cond(json_path.is_file(), f"Missing JSON: {json_path}")
        data = json.loads(json_path.read_text(encoding="utf-8"))
        assert_cond(isinstance(data, dict), f"JSON root must be object: {json_path}")
        assert_cond(data.get("voice_id") == EXPECTED_VOICE_ID, f"{stem}: unexpected voice_id {data.get('voice_id')}")
        assert_cond(data.get("model_id") == EXPECTED_MODEL_ID, f"{stem}: unexpected model_id {data.get('model_id')}")
        assert_cond(data.get("language_code") == EXPECTED_LANG, f"{stem}: unexpected language_code {data.get('language_code')}")

        duration = data.get("duration")
        assert_cond(isinstance(duration, (int, float)) and duration > 0, f"{stem}: invalid duration {duration}")

        text = data.get("text")
        words = data.get("words")
        assert_cond(isinstance(text, str) and len(text.strip()) > 0, f"{stem}: empty text")
        assert_cond(isinstance(words, list) and len(words) > 10, f"{stem}: words.length <= 10")

        prev_start = 0.0
        word_tokens: list[str] = []
        for idx, w in enumerate(words):
            assert_cond(isinstance(w, dict), f"{stem}: word[{idx}] not dict")
            token = w.get("word")
            start = w.get("start")
            end = w.get("end")
            assert_cond(isinstance(token, str) and token.strip() == token and token, f"{stem}: bad word[{idx}] {token!r}")
            assert_cond(isinstance(start, (int, float)) and isinstance(end, (int, float)), f"{stem}: non-numeric timing at {idx}")
            assert_cond(0 <= start <= end, f"{stem}: non-monotonic word[{idx}] start={start} end={end}")
            assert_cond(start >= prev_start - 1e-6, f"{stem}: word[{idx}] start={start} < prev_start={prev_start}")
            prev_start = float(start)
            word_tokens.append(token)
            for label, pattern in FORBIDDEN_PATTERNS:
                assert_cond(not pattern.search(token), f"{stem}: forbidden {label} in word[{idx}]={token!r}")

        assert_cond(duration >= float(words[-1]["end"]) - 0.02, f"{stem}: duration {duration} < last end {words[-1]['end']}")
        joined = " ".join(word_tokens)
        assert_cond(joined == text, f"{stem}: joined words != text")

        for label, pattern in FORBIDDEN_PATTERNS:
            assert_cond(not pattern.search(text), f"{stem}: forbidden {label} found in text")

        loaded[tab_id] = data
        print(f"  OK {stem}: {len(mp3_bytes)/1024:.1f} KB, {duration:.2f}s, {len(words)} words")

    tab5_text = loaded["auditoria"]["text"]
    assert_cond(
        "eme ce pe" in tab5_text.lower(),
        "Tab 5 transcript must explicitly guide to the MCP server ('eme ce pe')",
    )
    assert_cond(
        bool(re.search(r"\b(editor|instala\w*)\b", tab5_text, re.IGNORECASE)),
        "Tab 5 transcript must explicitly guide installation in the editor",
    )
    print("  OK narrative check: Tab 5 guides explicitly to 'eme ce pe' installation in the editor")
    return loaded


def parse_rgb(css_color: str) -> tuple[int, int, int, float] | None:
    m = re.match(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)", css_color or "")
    if not m:
        return None
    r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
    a = float(m.group(4)) if m.group(4) is not None else 1.0
    return (r, g, b, a)


def is_brand_palette_color(css_color: str) -> bool:
    parsed = parse_rgb(css_color)
    if parsed is None:
        return True
    r, g, b, a = parsed
    if a == 0.0:
        return True
    # Neutral grayscale (#0F0F0F, #121214, #F2F2F0, borders)
    if abs(r - g) <= 22 and abs(g - b) <= 22 and abs(r - b) <= 22:
        return True
    # Fenix orange (#F25C1F) and translucent/darker orange variants
    if r >= 120 and r >= g and g >= b and (r - b) >= 40 and b <= 90:
        return True
    return False


def open_tab(page: Page, tab_id: str) -> None:
    menu_btn = page.locator("#mobile-menu-btn")
    tab_btn = page.locator(f"#tab-btn-{tab_id}")
    if menu_btn.is_visible() and not tab_btn.is_visible():
        menu_btn.click()
        tab_btn.wait_for(state="visible", timeout=3000)
    tab_btn.click()
    page.locator(f"#tab-{tab_id}.active").wait_for(state="visible", timeout=3000)


def verify_browser_ui_and_palette(page: Page, base_url: str) -> None:
    print("[2/4] Verifying browser UI & minimalist design (AGENTS.md §5)...")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(base_url, wait_until="networkidle")

    body_text = page.evaluate("() => document.body.innerText")
    body_html = page.evaluate("() => document.body.innerHTML")
    for forbidden in ("VOZ FENIX", "HOVER / FOCUS"):
        assert_cond(forbidden not in body_text.upper(), f"Forbidden badge text in visible DOM: {forbidden}")
        assert_cond(forbidden not in body_html.upper(), f"Forbidden badge text in DOM HTML: {forbidden}")

    assert_cond(page.locator(".voice-pulse").count() == 0, "Forbidden .voice-pulse dot found in DOM")
    assert_cond(page.locator(".voice-hint-pill").count() == 0, "Forbidden .voice-hint-pill found in DOM")

    for tab_id, _ in CAPSULES:
        open_tab(page, tab_id)
        player = page.locator(f"#tab-{tab_id} .voice-player")
        assert_cond(player.count() == 1 and player.is_visible(), f"{tab_id}: missing visible .voice-player")

        play_btn = player.locator(".voice-play-btn")
        assert_cond(play_btn.count() == 1 and play_btn.is_visible(), f"{tab_id}: missing .voice-play-btn")
        btn_style = play_btn.evaluate(
            """el => {
                const cs = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                return { bg: cs.backgroundColor, br: parseFloat(cs.borderTopLeftRadius), w: r.width, h: r.height };
            }"""
        )
        assert_cond(btn_style["bg"] == ACCENT_RGB, f"{tab_id}: play button bg {btn_style['bg']} != {ACCENT_RGB}")
        assert_cond(
            abs(btn_style["w"] - btn_style["h"]) <= 2 and btn_style["br"] >= btn_style["w"] / 2 - 2,
            f"{tab_id}: play button is not circular: {btn_style}",
        )

        eq_bars = player.locator(".voice-eq i")
        assert_cond(eq_bars.count() == 3, f"{tab_id}: expected 3 .voice-eq bars, found {eq_bars.count()}")
        eq_color = eq_bars.first.evaluate("el => getComputedStyle(el).backgroundColor")
        assert_cond(eq_color == ACCENT_RGB, f"{tab_id}: .voice-eq bar color {eq_color} != {ACCENT_RGB}")

        for act in ("back", "fwd", "rate", "cc", "txt", "next"):
            ctl = player.locator(f".voice-ctl[data-act='{act}']")
            assert_cond(ctl.count() == 1 and ctl.is_visible(), f"{tab_id}: missing control [data-act={act}]")

        assert_cond(player.locator(".voice-next-btn").count() == 1, f"{tab_id}: missing .voice-next-btn")
        assert_cond(player.locator(".voice-ctl[data-act='back']").inner_text().strip() == "-10s", f"{tab_id}: bad -10s label")
        assert_cond(player.locator(".voice-ctl[data-act='fwd']").inner_text().strip() == "+10s", f"{tab_id}: bad +10s label")
        assert_cond(player.locator(".voice-ctl[data-act='rate']").inner_text().strip() == "1x", f"{tab_id}: bad rate label")
        assert_cond(player.locator(".voice-ctl[data-act='cc']").inner_text().strip() == "CC", f"{tab_id}: bad CC label")
        assert_cond(player.locator(".voice-ctl[data-act='txt']").inner_text().strip() == "Texto", f"{tab_id}: bad Texto label")

        # Strict brand palette check inside .voice-player
        colors = player.evaluate(
            """root => {
                const out = [];
                const els = [root, ...root.querySelectorAll('*')];
                for (const el of els) {
                    const cs = getComputedStyle(el);
                    out.push({
                        tag: el.tagName + (el.className ? '.' + String(el.className).replace(/\\s+/g, '.') : ''),
                        color: cs.color,
                        bg: cs.backgroundColor,
                        bc: cs.borderTopColor,
                    });
                }
                return out;
            }"""
        )
        for entry in colors:
            for prop in ("color", "bg", "bc"):
                val = entry[prop]
                assert_cond(
                    is_brand_palette_color(val),
                    f"{tab_id}: forbidden non-brand color {prop}={val} on {entry['tag']}",
                )

    print("  OK all 5 tabs render clean minimalist Audio Briefing player in strict #0F0F0F/#F2F2F0/#F25C1F palette")


def get_engine_state(page: Page) -> dict[str, Any]:
    return page.evaluate(
        """() => {
            const e = window.__geoAudioEngine;
            const domAudios = Array.from(document.querySelectorAll('audio'));
            const playingDom = domAudios.filter(a => !a.paused).length;
            const playingPlayers = document.querySelectorAll('.voice-player.is-playing').length;
            return {
                exists: Boolean(e),
                activeId: e ? e.activeId : null,
                pinnedId: e ? e.pinnedId : null,
                paused: e && e.audio ? e.audio.paused : true,
                currentTime: e && e.audio ? e.audio.currentTime : 0,
                duration: e && e.audio ? e.audio.duration : 0,
                playbackRate: e && e.audio ? e.audio.playbackRate : 1,
                src: e && e.audio ? e.audio.currentSrc || e.audio.src : '',
                playingDomCount: playingDom,
                playingPlayersCount: playingPlayers,
            };
        }"""
    )


def verify_functional_audio_and_tour(page: Page, base_url: str, transcripts: dict[str, dict[str, Any]]) -> None:
    print("[3/4] Verifying functional audio engine, karaoke CC & guided tour E2E...")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => Boolean(window.__geoAudioEngine && window.GEO_AUDIO)")

    # Move pointer to neutral area before hover test
    page.mouse.move(10, 10)
    page.evaluate("() => document.activeElement && document.activeElement.blur()")

    player1 = page.locator("#tab-geo .voice-player")

    # 3a. Hover + Focus strict hold
    player1.hover()
    page.wait_for_function(
        "() => window.__geoAudioEngine && !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.audio.currentTime > 0.1",
        timeout=5000,
    )
    st = get_engine_state(page)
    assert_cond(not st["paused"] and st["activeId"] == "tab-geo", f"Hover did not start tab-geo: {st}")

    # Mouseleave pauses and preserves exact timestamp (> 0)
    page.mouse.move(10, 10)
    page.evaluate("() => document.activeElement && document.activeElement.blur()")
    page.wait_for_function("() => window.__geoAudioEngine.audio.paused", timeout=2000)
    paused_state = get_engine_state(page)
    paused_time = paused_state["currentTime"]
    assert_cond(paused_state["paused"] and paused_time > 0.05, f"Mouseleave did not pause at >0s: {paused_state}")

    # Re-hover resumes from >= paused_time (never reset to 0)
    page.wait_for_timeout(150)
    player1.hover()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused", timeout=4000)
    page.wait_for_timeout(250)
    resumed = get_engine_state(page)
    assert_cond(
        not resumed["paused"] and resumed["currentTime"] >= paused_time - 0.05,
        f"Re-hover reset timestamp: paused_time={paused_time}, resumed={resumed}",
    )

    # Unhover again and verify focusin / focusout hold
    page.mouse.move(10, 10)
    page.evaluate("() => document.activeElement && document.activeElement.blur()")
    page.wait_for_function("() => window.__geoAudioEngine.audio.paused", timeout=2000)
    after_hover_time = get_engine_state(page)["currentTime"]

    player1.focus()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused", timeout=4000)
    page.wait_for_timeout(250)
    assert_cond(not get_engine_state(page)["paused"], "Focusin did not start playback")

    player1.evaluate("el => el.blur()")
    page.wait_for_function("() => window.__geoAudioEngine.audio.paused", timeout=2000)
    assert_cond(get_engine_state(page)["currentTime"] >= after_hover_time, "Focusout lost playback progress")
    print("  OK Hover + Focus strict hold & exact timestamp resume")

    # 3b. Play pinning
    page.wait_for_timeout(420)  # clear any pause cooldown before clicking Play
    play_btn1 = player1.locator(".voice-play-btn")
    play_btn1.click()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.pinnedId === 'tab-geo'", timeout=3000)

    page.mouse.move(10, 10)
    page.evaluate("() => document.activeElement && document.activeElement.blur()")
    page.wait_for_timeout(300)
    pinned_state = get_engine_state(page)
    assert_cond(not pinned_state["paused"] and pinned_state["pinnedId"] == "tab-geo", f"Play did not pin across mouseleave: {pinned_state}")

    play_btn1.click()
    page.wait_for_function("() => window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.pinnedId === null", timeout=3000)
    print("  OK Play button pins across mouseleave and second click pauses/unpins")

    # 3c. Singleton guarantee
    page.wait_for_timeout(420)
    page.evaluate("() => window.GEO_AUDIO.playTab('geo')")
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.activeId === 'tab-geo'", timeout=4000)

    open_tab(page, "caso")
    page.wait_for_timeout(150)
    page.locator("#tab-caso .voice-play-btn").click()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.activeId === 'tab-caso'", timeout=4000)
    s_caso = get_engine_state(page)
    assert_cond(s_caso["playingPlayersCount"] == 1 and s_caso["playingDomCount"] <= 1, f"Singleton violated on tab switch: {s_caso}")
    assert_cond(not page.locator("#tab-geo .voice-player.is-playing").count(), "Tab 1 still marked .is-playing")

    page.evaluate("() => window.GEO_AUDIO.playTab('industria')")
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.activeId === 'tab-industria'", timeout=4000)
    s_ind = get_engine_state(page)
    assert_cond(s_ind["playingPlayersCount"] == 1 and s_ind["playingDomCount"] <= 1, f"Singleton violated on playTab('industria'): {s_ind}")
    print("  OK global singleton guarantee (never > 1 playing audio)")

    # 3d. -10s / +10s & speed cycling on Tab 1
    open_tab(page, "geo")
    page.wait_for_timeout(420)
    page.evaluate("() => window.GEO_AUDIO.playTab('geo')")
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.audio.readyState >= 2", timeout=5000)

    page.evaluate("() => { window.__geoAudioEngine.audio.currentTime = 2.0; }")
    page.wait_for_timeout(150)
    before_fwd = get_engine_state(page)["currentTime"]
    player1.locator(".voice-ctl[data-act='fwd']").click()
    page.wait_for_timeout(250)
    after_fwd = get_engine_state(page)["currentTime"]
    assert_cond(after_fwd >= before_fwd + 8.0, f"+10s failed: before={before_fwd}, after={after_fwd}")

    player1.locator(".voice-ctl[data-act='back']").click()
    page.wait_for_timeout(250)
    after_back = get_engine_state(page)["currentTime"]
    assert_cond(after_back <= after_fwd - 8.0, f"-10s failed: after_fwd={after_fwd}, after_back={after_back}")

    rate_btn = player1.locator(".voice-ctl[data-act='rate']")
    assert_cond(rate_btn.inner_text().strip() == "1x", "Initial speed should be 1x")
    for expected_label, expected_rate in [("1.25x", 1.25), ("1.5x", 1.5), ("2x", 2.0), ("1x", 1.0)]:
        rate_btn.click()
        page.wait_for_timeout(60)
        actual_label = rate_btn.inner_text().strip()
        actual_rate = get_engine_state(page)["playbackRate"]
        assert_cond(actual_label == expected_label, f"Rate label expected {expected_label}, got {actual_label}")
        assert_cond(abs(actual_rate - expected_rate) < 0.01, f"audio.playbackRate expected {expected_rate}, got {actual_rate}")
    print("  OK -10s / +10s seek & 1x -> 1.25x -> 1.5x -> 2x -> 1x speed cycling")

    # Ensure JSON timestamps have loaded into the reel
    player1.locator(".voice-reel .reel-word").first.wait_for(state="attached", timeout=4000)

    # 3e. CC karaoke word highlight (including silent gap) & Texto toggle
    words = transcripts["geo"]["words"]
    mid_idx = len(words) // 2
    target_word = next(
        (w for w in words[mid_idx:] if len(w["word"]) >= 4 and (w["end"] - w["start"]) >= 0.12),
        words[mid_idx],
    )
    mid_ts = (target_word["start"] + target_word["end"]) / 2.0

    # Ensure audio stays at exact seek target while we verify CC rendering
    page.evaluate(
        """ts => new Promise(resolve => {
            const e = window.__geoAudioEngine;
            e.audio.pause();
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                e.positions['tab-geo'] = e.audio.currentTime;
                resolve(e.audio.currentTime);
            };
            const timer = setTimeout(finish, 1500);
            e.audio.addEventListener('seeked', () => {
                clearTimeout(timer);
                finish();
            }, { once: true });
            e.audio.currentTime = ts;
        })""",
        mid_ts,
    )
    page.wait_for_timeout(120)
    active_word = player1.locator(".voice-reel .reel-word.is-active")
    assert_cond(active_word.count() == 1, f"Expected 1 active .reel-word at {mid_ts:.2f}s, got {active_word.count()}")
    active_text = active_word.inner_text().strip()
    assert_cond(
        active_text == target_word["word"],
        f"Active CC word mismatch at {mid_ts:.2f}s: got {active_text!r}, expected {target_word['word']!r}",
    )
    active_color = active_word.evaluate("el => getComputedStyle(el).color")
    assert_cond(active_color == ACCENT_RGB, f"Active CC word color {active_color} != {ACCENT_RGB}")

    # Find a silent gap between consecutive words in the second half to ensure reel does NOT flash back to chunk 0
    gap_pair = None
    for i in range(max(10, len(words) // 3), len(words) - 1):
        gap = words[i + 1]["start"] - words[i]["end"]
        if gap >= 0.08:
            gap_pair = (words[i], words[i + 1])
            break
    if gap_pair:
        gap_ts = (gap_pair[0]["end"] + gap_pair[1]["start"]) / 2.0
        page.evaluate(
            """ts => new Promise(resolve => {
                const e = window.__geoAudioEngine;
                e.audio.pause();
                let done = false;
                const finish = () => {
                    if (done) return;
                    done = true;
                    e.positions['tab-geo'] = e.audio.currentTime;
                    resolve(e.audio.currentTime);
                };
                const timer = setTimeout(finish, 1500);
                e.audio.addEventListener('seeked', () => {
                    clearTimeout(timer);
                    finish();
                }, { once: true });
                e.audio.currentTime = ts;
            })""",
            gap_ts,
        )
        page.wait_for_timeout(120)
        reel_text = player1.locator(".voice-reel").inner_text()
        assert_cond(
            gap_pair[0]["word"] in reel_text or gap_pair[1]["word"] in reel_text,
            f"CC flashed back to wrong chunk during silent gap at {gap_ts:.2f}s: reel={reel_text!r}",
        )

    txt_btn = player1.locator(".voice-ctl[data-act='txt']")
    transcript_panel = player1.locator(".voice-transcript")
    assert_cond(not transcript_panel.is_visible(), "Transcript panel should start hidden")
    txt_btn.click()
    transcript_panel.wait_for(state="visible", timeout=2000)
    shown_text = transcript_panel.inner_text().strip()
    assert_cond(len(shown_text) > 30, "Transcript panel text unexpectedly short")
    assert_cond("[" not in shown_text and "]" not in shown_text, f"Audio tags leaked in Texto panel: {shown_text}")
    txt_btn.click()
    transcript_panel.wait_for(state="hidden", timeout=2000)
    print("  OK CC karaoke word highlight (#F25C1F, gap-safe) & clean Texto toggle")

    # 3f. Guided Tour Auto-Advance (1 -> 2 -> 3 -> 4 -> 5 -> #mcp-server-card)
    page.wait_for_timeout(420)
    player1.locator(".voice-play-btn").click()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.activeId === 'tab-geo'", timeout=4000)

    expected_transitions = [
        ("caso", "tab-caso"),
        ("industria", "tab-industria"),
        ("playbooks", "tab-playbooks"),
        ("auditoria", "tab-auditoria"),
    ]
    for next_tab, next_voice_id in expected_transitions:
        page.evaluate("() => window.__geoAudioEngine.audio.dispatchEvent(new Event('ended'))")
        page.locator(f"#tab-{next_tab}.active").wait_for(state="visible", timeout=4000)
        page.wait_for_function(
            "expected => window.__geoAudioEngine.activeId === expected",
            arg=next_voice_id,
            timeout=4000,
        )
        print(f"  OK auto-advanced to #{next_tab} ({next_voice_id})")

    # Dispatch ended on Tab 5 -> #mcp-server-card scrolled into view & spotlighted
    page.evaluate("() => window.__geoAudioEngine.audio.dispatchEvent(new Event('ended'))")
    page.wait_for_timeout(900)
    mcp_status = page.evaluate(
        """() => {
            const card = document.getElementById('mcp-server-card');
            const header = document.querySelector('.site-header');
            const r = card.getBoundingClientRect();
            const hRect = header ? header.getBoundingClientRect() : { bottom: 0 };
            return {
                spotlight: card.classList.contains('is-tour-spotlight'),
                top: r.top,
                bottom: r.bottom,
                vh: window.innerHeight,
                headerBottom: hRect.bottom,
            };
        }"""
    )
    assert_cond(
        mcp_status["top"] < mcp_status["vh"] and mcp_status["bottom"] > 0,
        f"#mcp-server-card not scrolled into viewport on Tab 5 ended: {mcp_status}",
    )
    assert_cond(
        mcp_status["spotlight"],
        f"#mcp-server-card missing .is-tour-spotlight class on Tab 5 ended: {mcp_status}",
    )
    print("  OK Tab 5 ended scrolled #mcp-server-card into view with .is-tour-spotlight")


def verify_responsive_6_viewports(page: Page, base_url: str) -> None:
    print("[4/4] Verifying 6-viewport responsive & console/network audit (AGENTS.md §6)...")
    console_errors: list[str] = []
    page_errors: list[str] = []
    failed_requests: list[str] = []

    def on_request_failed(req) -> None:
        failure = req.failure if isinstance(req.failure, str) else str(req.failure)
        if ".mp3" in req.url and failure == "net::ERR_ABORTED":
            return
        failed_requests.append(f"FAILED {req.url}: {failure}")

    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on("requestfailed", on_request_failed)
    page.on(
        "response",
        lambda res: failed_requests.append(f"HTTP {res.status} {res.url}") if res.status >= 400 else None,
    )

    for width, height in VIEWPORTS:
        page.set_viewport_size({"width": width, "height": height})
        page.goto(base_url, wait_until="networkidle")
        page.wait_for_function("() => Boolean(window.__geoAudioEngine)")

        for tab_id, _ in CAPSULES:
            open_tab(page, tab_id)
            page.wait_for_timeout(80)
            metrics = page.evaluate(
                """() => {
                    const header = document.querySelector('.site-header');
                    return {
                        scrollWidth: document.documentElement.scrollWidth,
                        innerWidth: window.innerWidth,
                        headerHeight: header ? header.getBoundingClientRect().height : 0,
                    };
                }"""
            )
            assert_cond(
                metrics["scrollWidth"] <= metrics["innerWidth"],
                f"Horizontal overflow at {width}x{height} on #{tab_id}: scrollWidth={metrics['scrollWidth']} > innerWidth={metrics['innerWidth']}",
            )
            assert_cond(
                metrics["headerHeight"] <= 68,
                f"Sticky header too tall at {width}x{height} on #{tab_id}: {metrics['headerHeight']}px > 68px",
            )
        print(f"  OK {width}x{height}: 0px horizontal overflow across all 5 tabs")

    assert_cond(not console_errors, f"Console errors detected: {console_errors}")
    assert_cond(not page_errors, f"Uncaught page errors detected: {page_errors}")
    assert_cond(not failed_requests, f"Failed HTTP requests detected: {failed_requests}")
    print("  OK 0 console errors, 0 uncaught page errors, 0 failed HTTP requests")


def main() -> int:
    transcripts = verify_static_assets()
    server, port = start_server()
    base_url = f"http://127.0.0.1:{port}/index.html"
    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            try:
                context = browser.new_context()
                page = context.new_page()
                verify_browser_ui_and_palette(page, base_url)
                verify_functional_audio_and_tour(page, base_url, transcripts)
                context.close()

                audit_ctx = browser.new_context()
                audit_page = audit_ctx.new_page()
                verify_responsive_6_viewports(audit_page, base_url)
                audit_ctx.close()
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()

    print("\nALL AUDIO TOUR & RESPONSIVE CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
