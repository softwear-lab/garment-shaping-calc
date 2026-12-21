#!/usr/bin/env python3
"""End-to-end Playwright smoke & export test for softwear-lab/garment-shaping-calc."""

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
            page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
            page_errors = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")

            # 1. Default Sock tab renders SVG silhouette + RC table
            assert page.is_visible("#panel-sock"), "Sock panel should be visible by default"
            assert page.locator("#svg-stage svg").is_visible(), "SVG diagram should render"
            row_count = page.locator("#rc-tbody tr").count()
            assert row_count >= 10, f"Expected >= 10 shaping rows for default sock, got {row_count}"
            print(f"[PASS] Default Sock schedule rendered ({row_count} RC rows, {page.inner_text('#summary-chip')!r})")

            # 2. Check row progress & verify persistence across reload
            page.locator("#rc-tbody tr").first.click()
            page.wait_for_timeout(120)
            assert page.inner_text("#progress-badge").startswith("1 /"), f"Progress badge did not increment: {page.inner_text('#progress-badge')!r}"
            page.reload(wait_until="networkidle")
            assert page.inner_text("#progress-badge").startswith("1 /"), "Checked row progress did not persist in localStorage"
            page.click("#btn-reset-progress")
            assert page.inner_text("#progress-badge").startswith("0 /")
            print("[PASS] Checkable RC progress persists across reload & resets cleanly")

            # 3. 2-Tab Help modal via '?' shortcut & Esc close
            page.locator("body").click(position={"x": 10, "y": 10})
            page.keyboard.press("?")
            page.wait_for_timeout(120)
            assert page.is_visible("#help-modal"), "'?' shortcut did not open Help modal"
            page.click(".help-tab-btn[data-help-tab='tips']")
            page.wait_for_timeout(100)
            assert page.is_visible("#help-panel-tips"), "Shortcuts & Tips tab did not activate"
            page.keyboard.press("Escape")
            page.wait_for_timeout(100)
            assert not page.is_visible("#help-modal"), "Esc did not close Help modal"
            print("[PASS] 2-Tab Help Modal (? shortcut, Shortcuts & Tips tab, Esc close)")

            # 4. Export options drawer: Markdown (.md), CSV (.csv), Diagram (.svg)
            page.click("#export-options-details > summary")
            page.wait_for_timeout(120)

            with page.expect_download() as dl_md:
                page.click("#btn-export-md")
            md_text = Path(dl_md.value.path()).read_text(encoding="utf-8")
            assert dl_md.value.suggested_filename.endswith(".md") and "- [ ] **RC " in md_text
            print(f"[PASS] Markdown export ({dl_md.value.suggested_filename})")

            with page.expect_download() as dl_csv:
                page.click("#btn-export-csv")
            csv_text = Path(dl_csv.value.path()).read_text(encoding="utf-8")
            assert dl_csv.value.suggested_filename.endswith(".csv") and '"RC","Action","Needles"' in csv_text
            print(f"[PASS] CSV export ({dl_csv.value.suggested_filename})")

            with page.expect_download() as dl_svg:
                page.click("#btn-export-svg")
            svg_text = Path(dl_svg.value.path()).read_text(encoding="utf-8")
            assert dl_svg.value.suggested_filename.endswith(".svg") and svg_text.startswith("<svg") and "</svg>" in svg_text
            print(f"[PASS] SVG diagram export ({dl_svg.value.suggested_filename})")

            # 5. Sloped Shoulder & Curved Armhole tabs + cm/sts unit switch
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

            # 5b. Sock tab (EUR 39-40 at 32x44 gauge -> 64 sts, 11/side -> 10 centre, 99 RC steps)
            page.fill("#gauge-sts", "32")
            page.fill("#gauge-rows", "44")
            page.click(".mode-tab[data-mode='sock']")
            page.wait_for_timeout(150)
            assert page.locator("#svg-stage svg").is_visible(), "Sock SVG diagram should render"
            sock_summary = page.inner_text("#summary-chip")
            assert "64 sts" in sock_summary and "11/side" in sock_summary and "10 centre" in sock_summary, f"Unexpected sock summary: {sock_summary!r}"
            assert "L32–R32" in page.inner_text("#bed-range-note")
            sock_rows = page.locator("#rc-tbody tr").count()
            assert sock_rows == 99, f"Expected 99 sock RC rows, got {sock_rows}"
            with page.expect_download() as dl_sock_md:
                page.click("#btn-export-md")
            sock_md = Path(dl_sock_md.value.path()).read_text(encoding="utf-8")
            assert dl_sock_md.value.suggested_filename == "shaping_sock_schedule.md" and "[Heel]" in sock_md
            assert "T4:" in sock_md and "MARKER" in sock_md, "Expected T4 cuff tension and cuff marker note in sock MD"
            assert "←" in sock_md and "→" in sock_md, "Expected carriage direction arrows in sock MD"
            assert "L32–L1 heel / R1–R32 toe" in page.inner_text("#bed-range-note"), "Expected heel & toe on opposite halves"
            assert page.locator("#rc-tbody .dir-pill").count() >= 40, "Expected carriage direction pills in RC table"

            page.select_option("#sock-start-from", "toe")
            page.wait_for_timeout(150)
            first_toe_rc = page.locator("#rc-tbody tr", has_text="TOE").first.inner_text()
            assert "RC 000" in first_toe_rc, f"Expected toe to start at RC 000, got {first_toe_rc!r}"
            assert "L32–L1" in first_toe_rc, f"Expected toe holdhalf to hold sole L32–L1 when heel is left, got {first_toe_rc!r}"
            first_heel_rc = page.locator("#rc-tbody tr", has_text="HEEL").first.inner_text()
            assert "RC 116" in first_heel_rc, f"Expected heel at RC 116 (after 44 toe + 72 foot), got {first_heel_rc!r}"
            page.select_option("#sock-start-from", "cuff")
            page.wait_for_timeout(100)

            # 5c. Double-bed sock methods: cuff-down, toe-up, tube + afterthought heel
            page.select_option("#sock-bed", "double")
            page.wait_for_timeout(120)
            assert "KH+KR L16–R16" in page.inner_text("#bed-range-note")
            assert page.locator("#opt-sock-tube").is_enabled(), "Tube option should be enabled in double-bed mode"
            assert page.locator("#sock-cuff-style").count() == 0, "FNR cuff style selector should be removed"
            assert "Folded tubular hem" in page.locator("#rc-tbody").inner_text()
            assert "TUBULAR CUFF" in page.locator("#svg-stage svg").text_content()
            assert "Decrease 1 st" in page.locator("#rc-tbody tr", has_text="TOE").first.inner_text()
            assert "TOE (DEC)" in page.locator("#svg-stage svg").text_content()

            page.select_option("#sock-start-from", "toe")
            page.wait_for_timeout(120)
            assert "Increase 1 st" in page.locator("#rc-tbody tr", has_text="TOE").first.inner_text()
            assert "TOE (INC)" in page.locator("#svg-stage svg").text_content()
            assert "[KH]" in page.locator("#rc-tbody tr", has_text="HEEL").nth(1).inner_text()
            assert "Folded tubular hem" in page.locator("#rc-tbody").inner_text()

            page.select_option("#sock-start-from", "tube")
            page.wait_for_timeout(120)
            assert "afterthought" in page.inner_text("#bed-range-note").lower()
            assert "AFTERTHOUGHT HEEL" in page.locator("#svg-stage svg").text_content()
            assert "TOE (DEC)" in page.locator("#svg-stage svg").text_content()
            assert "Decrease 1 st" in page.locator("#rc-tbody tr", has_text="TOE").first.inner_text()
            assert "Folded tubular hem" in page.locator("#rc-tbody").inner_text()

            page.select_option("#sock-bed", "single")
            page.wait_for_timeout(100)
            assert page.input_value("#sock-start-from") == "cuff", "Switching back to single bed should reset tube to cuff"
            print(f"[PASS] Sock tab ({sock_summary!r}, {sock_rows} RC rows, single & double bed + tube afterthought heel)")

            # 6. Right-side Glossary dock (click & hover + EN/PL translation)
            assert page.is_visible("#glossary-trigger"), "Glossary icon trigger should be visible"
            page.click("#glossary-trigger")
            page.wait_for_timeout(200)
            assert page.is_visible("#glossary-panel"), "Clicking glossary trigger should open panel"
            assert page.locator("#glossary-body svg").is_visible(), "Carriage diagrams SVG should render in glossary"
            assert "PART" in page.locator("#glossary-body svg").text_content()
            assert "N / P.R." in page.locator("#glossary-body svg").text_content()
            assert "lili" in page.locator("#glossary-body svg").text_content()
            page.locator(".ctrl-hotspot[data-ctrl='kh-hold']").hover()
            page.wait_for_timeout(80)
            assert "Holding Cam Lever" in page.inner_text("#glossary-ctrl-tip"), "Hovering control should show explanation"
            assert "H — Hold Cam" in page.inner_text("#glossary-body")
            assert "PR — Ribber Part" in page.inner_text("#glossary-body")
            assert page.locator("#glossary-body .glossary-link").count() >= 10, "Expected helpful tutorial links in glossary"
            page.click("#glossary-close")
            page.wait_for_timeout(200)

            # 6b. Hood (Balaclava) tab: all 4 methods + size presets
            page.click(".mode-tab[data-mode='hood']")
            page.wait_for_timeout(120)
            assert page.is_visible("#panel-hood"), "Hood panel should be visible"
            assert "side-to-side" in page.inner_text("#bed-range-note")
            hood_rows = page.locator("#rc-tbody tr").count()
            assert hood_rows >= 30, f"Expected >= 30 rows for side-to-side hood, got {hood_rows}"
            assert "undefined" not in page.inner_text("#rc-tbody"), "Hood action text should not be undefined"
            assert "FACE EDGE" in page.locator("#svg-stage svg").text_content()
            page.select_option("#hood-size", "L")
            page.wait_for_timeout(100)
            assert page.input_value("#hood-head-circ") == "60"
            for m, svg_tok in [("face-to-back", "CROWN TURN"), ("hinged", "GAITER"), ("three-panel", "CHEEK L")]:
                page.select_option("#hood-method", m)
                page.wait_for_timeout(100)
                assert m in page.inner_text("#bed-range-note")
                assert "undefined" not in page.inner_text("#rc-tbody")
                assert svg_tok in page.locator("#svg-stage svg").text_content()
            print(f"[PASS] Hood tab (all 4 methods verified, side-to-side {hood_rows} rows)")

            # 7. EN / PL toggle & embedded mode (?embed=1) postMessage sync
            page.click("#lang-toggle-btn")
            page.wait_for_timeout(100)
            assert "Kopiuj" in page.inner_text("#btn-copy-schedule")
            assert "słownik" in page.inner_text("#glossary-trigger").lower()
            page.click("#lang-toggle-btn")
            page.wait_for_timeout(100)
            assert "Copy" in page.inner_text("#btn-copy-schedule")

            page.goto(f"http://127.0.0.1:{port}/index.html?mode=hood&embed=1", wait_until="networkidle")
            assert page.evaluate("() => document.documentElement.getAttribute('data-embed') === 'true'")
            assert page.locator(".mode-tab[data-mode='hood']").evaluate("el => el.classList.contains('active')"), "?mode=hood should activate Hood tab on load"
            assert page.is_visible("#panel-hood"), "?mode=hood should show Hood panel on load"
            assert page.is_visible("#btn-help"), "Footer Help button should stay visible in embed mode"
            page.evaluate("() => window.postMessage({ type: 'lang-change', lang: 'pl' }, '*')")
            page.wait_for_timeout(100)
            assert "Kopiuj" in page.inner_text("#btn-copy-schedule")
            print("[PASS] EN / PL bilingual, ?mode=hood deep link, footer Help & embedded hub postMessage sync")

            # 8. Yarn weight presets & automatic custom fallback
            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
            if page.inner_text("#lang-toggle-btn").strip() == "PL":
                page.click("#lang-toggle-btn")
                page.wait_for_timeout(100)
            assert page.input_value("#gauge-yarn-weight") == "fingering"
            assert "Dial T6 (cuff T4)" in page.inner_text("#metric-tension")
            page.select_option("#gauge-yarn-weight", "sport")
            page.wait_for_timeout(120)
            assert page.input_value("#gauge-sts") == "25" and page.input_value("#gauge-rows") == "34"
            assert "Dial T8 (cuff T5)" in page.inner_text("#metric-tension")
            assert "T5:" in page.inner_text("#rc-tbody")
            page.select_option("#gauge-yarn-weight", "worsted")
            page.wait_for_timeout(120)
            assert page.input_value("#gauge-sts") == "17" and page.input_value("#gauge-rows") == "24"
            assert "EON" in page.inner_text("#metric-tension")
            page.fill("#gauge-sts", "30")
            page.wait_for_timeout(100)
            assert page.input_value("#gauge-yarn-weight") == "custom"
            assert "Custom swatch" in page.inner_text("#metric-tension")
            print("[PASS] Yarn weight presets (Lace..Worsted EON, tension dial sync & custom fallback)")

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
