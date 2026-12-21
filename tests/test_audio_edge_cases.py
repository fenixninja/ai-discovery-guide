#!/usr/bin/env python3
"""Permanent regression suite for Gate 2 edge cases on geo.fenix.ninja audio tour.

Run with:
  uv run --offline --with playwright python tests/test_audio_edge_cases.py
"""

from __future__ import annotations

import json
import os
import pathlib
import sys
import threading
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from playwright.sync_api import Page, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "assets" / "audio"

CAPSULES = [
    ("geo", "tab1-geo"),
    ("caso", "tab2-caso"),
    ("industria", "tab3-industria"),
    ("playbooks", "tab4-playbooks"),
    ("auditoria", "tab5-auditoria"),
]


class RangeHTTPRequestHandler(SimpleHTTPRequestHandler):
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
                spec = range_header[len("bytes="):].split(",")[0].strip()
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
                self.end_headers()
                self._range_remaining = length
                return f
            self._range_remaining = None
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(size))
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
    threading.Thread(target=server.serve_forever, daemon=True).start()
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


def open_tab(page: Page, tab_id: str) -> None:
    menu_btn = page.locator("#mobile-menu-btn")
    tab_btn = page.locator(f"#tab-btn-{tab_id}")
    if menu_btn.is_visible() and not tab_btn.is_visible():
        menu_btn.click()
        tab_btn.wait_for(state="visible", timeout=3000)
    tab_btn.click()
    page.locator(f"#tab-{tab_id}.active").wait_for(state="visible", timeout=3000)


def get_state(page: Page) -> dict[str, Any]:
    return page.evaluate("""() => {
        const e = window.__geoAudioEngine;
        return {
            activeId: e.activeId,
            pinnedId: e.pinnedId,
            paused: e.audio.paused,
            currentTime: e.audio.currentTime,
            duration: e.audio.duration,
            needsUnlockHint: e.needsUnlockHint,
            playingCount: document.querySelectorAll('.voice-player.is-playing').length,
            activeTab: document.querySelector('.tab-panel.active')?.id || null,
        };
    }""")


def test_pause_vs_hover_and_touch_races(browser: Any, base_url: str) -> list[str]:
    failures: list[str] = []
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => Boolean(window.__geoAudioEngine)")
    page.mouse.move(10, 10)

    player = page.locator("#tab-geo .voice-player")
    play_btn = player.locator(".voice-play-btn")

    # Hover -> Pause while still hovering must stay paused past 120ms and 350ms
    player.hover()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused", timeout=4000)
    play_btn.hover()
    play_btn.click()
    for wait_ms in (120, 250, 450):
        page.wait_for_timeout(wait_ms)
        if not get_state(page)["paused"]:
            failures.append(f"Hover->Pause restarted while still hovering (+{wait_ms}ms)")
            break

    # Immediate control clicks right after hover must not start playback
    for act in ("cc", "txt", "back", "fwd"):
        page.mouse.move(10, 10)
        page.wait_for_timeout(400)
        box_p = player.bounding_box()
        box_c = player.locator(f".voice-ctl[data-act='{act}']").bounding_box()
        page.mouse.move(box_p["x"] + 10, box_p["y"] + 10)
        page.wait_for_timeout(20)
        page.mouse.click(box_c["x"] + box_c["width"] / 2, box_c["y"] + box_c["height"] / 2)
        page.wait_for_timeout(220)
        if not get_state(page)["paused"]:
            failures.append(f"Immediate click on {act} after hover spuriously started playback")
    ctx.close()

    # Touch tap race on mobile
    t_ctx = browser.new_context(viewport={"width": 360, "height": 800}, has_touch=True, is_mobile=True)
    t_page = t_ctx.new_page()
    t_page.goto(base_url, wait_until="networkidle")
    t_page.wait_for_function("() => Boolean(window.__geoAudioEngine)")
    t_player = t_page.locator("#tab-geo .voice-player")
    t_player.locator(".voice-ctl[data-act='cc']").tap()
    t_page.wait_for_timeout(300)
    if not get_state(t_page)["paused"]:
        failures.append("Touch tap on CC while paused triggered playback")
    t_player.locator(".voice-play-btn").tap()
    t_page.wait_for_function("() => !window.__geoAudioEngine.audio.paused", timeout=4000)
    t_player.locator(".voice-play-btn").tap()
    t_page.wait_for_timeout(450)
    if not get_state(t_page)["paused"]:
        failures.append("Touch tap Pause restarted playback")
    t_ctx.close()
    return failures


def test_external_seeked_updates_karaoke_and_gaps(browser: Any, base_url: str) -> list[str]:
    """Regression test: external seek / `seeked` event while paused must update engine & karaoke CC."""
    failures: list[str] = []
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => Boolean(window.__geoAudioEngine)")

    for tab_id, stem in CAPSULES:
        open_tab(page, tab_id)
        player = page.locator(f"#tab-{tab_id} .voice-player")
        player.locator(".voice-reel .reel-word").first.wait_for(state="attached", timeout=4000)
        data = json.loads((AUDIO_DIR / f"{stem}.json").read_text(encoding="utf-8"))
        words = data["words"]

        page.evaluate("id => window.GEO_AUDIO.playTab(id)", tab_id)
        page.wait_for_function(
            "() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.audio.readyState >= 2",
            timeout=5000,
        )
        page.evaluate("() => window.__geoAudioEngine.audio.pause()")
        page.wait_for_function("() => window.__geoAudioEngine.audio.paused", timeout=2000)

        gap = next(
            (
                (words[i], words[i + 1])
                for i in range(len(words) // 3, len(words) - 1)
                if words[i + 1]["start"] - words[i]["end"] >= 0.08
            ),
            None,
        )
        if gap:
            gap_ts = (gap[0]["end"] + gap[1]["start"]) / 2.0
            page.evaluate(
                """ts => {
                    const e = window.__geoAudioEngine;
                    e.audio.currentTime = ts;
                    e.audio.dispatchEvent(new Event('seeked'));
                }""",
                gap_ts,
            )
            page.wait_for_timeout(120)
            reel_txt = player.locator(".voice-reel").inner_text()
            if gap[0]["word"] not in reel_txt and gap[1]["word"] not in reel_txt:
                failures.append(
                    f"{tab_id}: seeked at paused silent gap {gap_ts:.3f}s ({gap[0]['word']}..{gap[1]['word']}) did not update reel ({reel_txt!r})"
                )

    ctx.close()
    return failures


def test_autoplay_blocked_fallback(browser: Any, base_url: str) -> list[str]:
    failures: list[str] = []
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => Boolean(window.__geoAudioEngine)")

    page.locator("#tab-geo .voice-play-btn").click()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused", timeout=4000)
    page.mouse.move(10, 10)
    page.evaluate("""() => {
        const origPlay = HTMLAudioElement.prototype.play;
        let rejectOnce = true;
        HTMLAudioElement.prototype.play = function(...args) {
            if (rejectOnce) {
                rejectOnce = false;
                return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
            }
            return origPlay.apply(this, args);
        };
        window.__geoAudioEngine.audio.dispatchEvent(new Event('ended'));
    }""")
    page.locator("#tab-caso.active").wait_for(state="visible", timeout=4000)
    page.wait_for_timeout(150)

    unlock_el = page.locator("#tab-caso .voice-unlock")
    if not unlock_el.is_visible():
        failures.append("Autoplay NotAllowedError did not reveal .voice-unlock")
    page.locator("#tab-caso .hero-title").click()
    page.wait_for_function(
        "() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.activeId === 'tab-caso' && !window.__geoAudioEngine.needsUnlockHint",
        timeout=4000,
    )
    unlock_el.wait_for(state="hidden", timeout=2000)
    if unlock_el.is_visible():
        failures.append(".voice-unlock remained visible after document unlock click")

    # Direct click on .voice-unlock banner itself must unlock and pin playback (even without hover)
    page.mouse.move(10, 10)
    page.evaluate("""() => {
        const origPlay = HTMLAudioElement.prototype.play;
        let rejectOnce = true;
        HTMLAudioElement.prototype.play = function(...args) {
            if (rejectOnce) {
                rejectOnce = false;
                return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
            }
            return origPlay.apply(this, args);
        };
        window.__geoAudioEngine.audio.dispatchEvent(new Event('ended'));
    }""")
    page.locator("#tab-industria.active").wait_for(state="visible", timeout=4000)
    unlock_ind = page.locator("#tab-industria .voice-unlock")
    unlock_ind.wait_for(state="visible", timeout=2000)
    unlock_ind.click()
    page.wait_for_function(
        "() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.activeId === 'tab-industria' && window.__geoAudioEngine.pinnedId === 'tab-industria' && !window.__geoAudioEngine.needsUnlockHint",
        timeout=4000,
    )
    unlock_ind.wait_for(state="hidden", timeout=2000)
    ctx.close()
    return failures


def test_natural_ended_resets_previous_position(browser: Any, base_url: str) -> list[str]:
    """Regression test: natural `ended` must reset positions[endedId] to 0 without !ended overwrite."""
    failures: list[str] = []
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => Boolean(window.__geoAudioEngine)")

    page.locator("#tab-geo .voice-play-btn").click()
    page.wait_for_function(
        "() => !window.__geoAudioEngine.audio.paused && window.__geoAudioEngine.audio.readyState >= 2 && isFinite(window.__geoAudioEngine.audio.duration)",
        timeout=5000,
    )
    page.evaluate("""() => {
        const a = window.__geoAudioEngine.audio;
        a.currentTime = Math.max(0, a.duration - 0.25);
    }""")
    page.locator("#tab-caso.active").wait_for(state="visible", timeout=5000)
    page.wait_for_function(
        "() => window.__geoAudioEngine.activeId === 'tab-caso' && !window.__geoAudioEngine.audio.paused",
        timeout=4000,
    )
    pos_geo = page.evaluate("() => window.__geoAudioEngine.positions['tab-geo']")
    if pos_geo != 0:
        failures.append(f"Natural ended did not keep positions['tab-geo'] === 0 (got {pos_geo})")
    ctx.close()
    return failures


def test_rapid_tab_switch_and_360_clearance(browser: Any, base_url: str) -> list[str]:
    failures: list[str] = []
    ctx = browser.new_context(viewport={"width": 360, "height": 800})
    page = ctx.new_page()
    page.goto(base_url, wait_until="networkidle")
    page.wait_for_function("() => Boolean(window.__geoAudioEngine)")

    # Play Tab 1 -> rapid switch 1 -> 3 -> 5 -> 1
    page.locator("#tab-geo .voice-play-btn").click()
    page.wait_for_function("() => !window.__geoAudioEngine.audio.paused", timeout=4000)
    for tab_id in ("industria", "auditoria", "geo"):
        open_tab(page, tab_id)
    page.wait_for_timeout(350)
    st = get_state(page)
    if not st["paused"] or st["playingCount"] != 0:
        failures.append(f"Rapid tab switch ghost-played on return to Tab 1: {st}")

    # 360x800 CC + Texto + Drawer + Tab 5 ended clearance
    for tab_id, _ in CAPSULES:
        open_tab(page, tab_id)
        player = page.locator(f"#tab-{tab_id} .voice-player")
        if not player.locator(".voice-transcript").is_visible():
            player.locator(".voice-ctl[data-act='txt']").click()
        ov = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
        if ov:
            failures.append(f"360x800 overflow on #{tab_id} with CC + Texto expanded")

    page.evaluate("() => window.GEO_AUDIO.playTab('auditoria')")
    page.wait_for_function("() => window.__geoAudioEngine.activeId === 'tab-auditoria'", timeout=4000)
    page.evaluate("() => window.__geoAudioEngine.audio.dispatchEvent(new Event('ended'))")
    page.wait_for_timeout(900)
    clearance = page.evaluate("""() => {
        const card = document.getElementById('mcp-server-card').getBoundingClientRect();
        const hdr = document.querySelector('.site-header').getBoundingClientRect();
        return { top: card.top, headerBottom: hdr.bottom };
    }""")
    if clearance["top"] < clearance["headerBottom"] - 1:
        failures.append(f"360x800 #mcp-server-card top {clearance['top']} < header bottom {clearance['headerBottom']}")

    ctx.close()
    return failures


def main() -> int:
    server, port = start_server()
    base_url = f"http://127.0.0.1:{port}/index.html"
    failures: list[str] = []
    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            try:
                failures.extend(test_pause_vs_hover_and_touch_races(browser, base_url))
                failures.extend(test_external_seeked_updates_karaoke_and_gaps(browser, base_url))
                failures.extend(test_autoplay_blocked_fallback(browser, base_url))
                failures.extend(test_natural_ended_resets_previous_position(browser, base_url))
                failures.extend(test_rapid_tab_switch_and_360_clearance(browser, base_url))
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()

    if failures:
        print("REGRESSION FAILURES:", file=sys.stderr)
        for f in failures:
            print(f"  - {f}", file=sys.stderr)
        return 1
    print("ALL GATE 2 REGRESSION TESTS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
