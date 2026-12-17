#!/usr/bin/env python3
"""Parity test: verify hood.js (Node) produces 1:1 identical JSON output
to garment_shaping.py compute_hood_plan() across sizes, gauges, and methods."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PY_TOOL_DIR = ROOT.parent / "machine-knitting-workspace" / "tools"
sys.path.insert(0, str(PY_TOOL_DIR))

from garment_shaping import compute_hood_plan  # noqa: E402

CASES = [
    (28, 38, "S", "side-to-side", 5),
    (28, 38, "M", "side-to-side", 5),
    (28, 38, "L", "side-to-side", 5),
    (28, 38, "M", "face-to-back", 5),
    (32, 44, "L", "face-to-back", 8),
    (28, 38, "M", "hinged", 5),
    (24, 32, "S", "hinged", 3),
    (28, 38, "M", "three-panel", 5),
    (32, 44, "L", "three-panel", 5),
]


def run_js(case: tuple) -> dict:
    sts10, rows10, size, method, ease = case
    script = (
        f"const H = require({json.dumps(str(ROOT / 'hood.js'))});"
        f"console.log(JSON.stringify(H.compute({{sts10:{sts10},rows10:{rows10},size:{json.dumps(size)},method:{json.dumps(method)},easePct:{ease}}})));"
    )
    out = subprocess.check_output(["node", "-e", script], text=True)
    return json.loads(out)


def main() -> int:
    for case in CASES:
        sts10, rows10, size, method, ease = case
        js_plan = run_js(case)
        py_plan = compute_hood_plan(sts10, rows10, size=size, ease_pct=ease, method=method)
        if js_plan != py_plan:
            print(f"MISMATCH for {case}:", file=sys.stderr)
            print("JS:", json.dumps(js_plan, indent=2)[:800], file=sys.stderr)
            print("PY:", json.dumps(py_plan, indent=2)[:800], file=sys.stderr)
            return 1
        print(
            f"[PASS] {size} {method} @ {sts10}×{rows10}: "
            f"N={py_plan['n']} ({py_plan['bed']}) total RC {py_plan['totalRows']} ({len(py_plan['steps'])} steps)"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
