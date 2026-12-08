#!/usr/bin/env python3
"""End-to-end Playwright smoke test for softwear-lab/garment-shaping-calc."""

import http.server
import socketserver
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(REPO_ROOT), **kwargs)

    def log_message(self, format, *args):
        pass


def run_suite() -> int:
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    failures = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1440, "height": 900})
            page_errors = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")

            # 1. Default Taper tab renders SVG silhouette + RC table
            assert page.locator("#svg-stage svg").is_visible(), "SVG diagram should render"
            row_count = page.locator("#rc-tbody tr").count()
            assert row_count >= 10, f"Expected >= 10 shaping rows for default sleeve taper, got {row_count}"
            print(f"[PASS] Default Taper schedule rendered ({row_count} RC rows, {page.inner_text('#summary-chip')!r})")

            # 2. Check row progress & verify persistence across reload
            page.locator("#rc-tbody tr").first.click()
            page.wait_for_timeout(120)
            assert page.inner_text("#progress-badge").startswith("1 /"), f"Progress badge did not increment: {page.inner_text('#progress-badge')!r}"
            page.reload(wait_until="networkidle")
            assert page.inner_text("#progress-badge").startswith("1 /"), "Checked row progress did not persist in localStorage"
            page.click("#btn-reset-progress")
            assert page.inner_text("#progress-badge").startswith("0 /")
            print("[PASS] Checkable RC progress persists across reload & resets cleanly")

            # 3. Sloped Shoulder & Curved Armhole tabs + cm/sts unit switch
            page.click(".mode-tab[data-mode='shoulder']")
            page.wait_for_timeout(120)
            assert "H-turns" in page.inner_text("#bed-range-note")
            assert page.locator("#rc-tbody tr").count() >= 4
            print(f"[PASS] Sloped Shoulder (H cam) tab ({page.inner_text('#summary-chip')!r})")

            page.click(".mode-tab[data-mode='curve']")
            page.wait_for_timeout(120)
            assert page.locator("#rc-tbody tr").count() >= 4
            print(f"[PASS] Curved Armhole/Neckline tab ({page.inner_text('#summary-chip')!r})")

            page.click("#unit-btn-sts")
            page.wait_for_timeout(120)
            assert "Stitches" in page.inner_text(".lbl-cv-w")
            page.click("#unit-btn-cm")
            page.wait_for_timeout(120)
            print("[PASS] cm <-> sts unit switcher")

            # 4. EN / PL toggle & embedded mode (?embed=1) postMessage sync
            page.click("#lang-toggle-btn")
            page.wait_for_timeout(100)
            assert "Kopiuj" in page.inner_text("#btn-copy-schedule")
            page.click("#lang-toggle-btn")
            page.wait_for_timeout(100)
            assert "Copy" in page.inner_text("#btn-copy-schedule")

            page.goto(f"http://127.0.0.1:{port}/index.html?embed=1", wait_until="networkidle")
            assert page.evaluate("() => document.documentElement.getAttribute('data-embed') === 'true'")
            page.evaluate("() => window.postMessage({ type: 'lang-change', lang: 'pl' }, '*')")
            page.wait_for_timeout(100)
            assert "Kopiuj" in page.inner_text("#btn-copy-schedule")
            print("[PASS] EN / PL bilingual & embedded hub postMessage sync")

            if page_errors:
                failures.append(f"Page errors: {page_errors}")
            browser.close()
    finally:
        httpd.shutdown()

    if failures:
        print("\nFAILURES:", failures)
        return 1
    print("\nALL GARMENT SHAPING CALCULATOR TESTS PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(run_suite())
