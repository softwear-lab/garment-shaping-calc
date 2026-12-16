#!/usr/bin/env python3
"""Parity test: web app sock.js must produce exactly the same plan as garment_shaping.py sock.

Usage: python3 tests/test_sock_parity.py [path/to/garment_shaping.py]
Defaults to ../machine-knitting-workspace/tools/garment_shaping.py next to this repo.
"""

import importlib.util
import json
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CLI = REPO_ROOT.parent / "machine-knitting-workspace" / "tools" / "garment_shaping.py"

CASES = [
    dict(sts10=32, rows10=44, euSize="39-40", heelSide="left"),
    dict(sts10=32, rows10=44, euSize="39-40", heelSide="left", startFrom="toe"),
    dict(sts10=32, rows10=44, euSize="39-40", bedMode="double", startFrom="cuff"),
    dict(sts10=32, rows10=44, euSize="39-40", bedMode="double", startFrom="cuff", cuffStyle="tubular"),
    dict(sts10=32, rows10=44, euSize="39-40", bedMode="double", startFrom="toe"),
    dict(sts10=32, rows10=44, euSize="39-40", bedMode="double", startFrom="toe", cuffStyle="tubular"),
    dict(sts10=32, rows10=44, euSize="39-40", bedMode="double", startFrom="tube"),
    dict(sts10=32, rows10=44, euSize="39-40", bedMode="double", startFrom="tube", cuffStyle="tubular"),
    dict(sts10=28, rows10=40, euSize="37-38", heelSide="left"),
    dict(sts10=36, rows10=50, euSize="41-42", heelSide="right", startFrom="toe"),
    dict(sts10=30, rows10=42, euSize="45-46", heelSide="right", easePct=10, legCm=20, cuffCm=4),
    dict(sts10=26, rows10=36, euSize="35-36", footLengthCm=23.2, footCircCm=21.0),
]


def main() -> int:
    cli = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_CLI
    if not cli.exists():
        print(f"[SKIP] CLI not found at {cli}")
        return 0
    spec = importlib.util.spec_from_file_location("garment_shaping", cli)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

    js = (
        "const S=require(process.argv[1]);"
        "const cases=JSON.parse(process.argv[2]);"
        "console.log(JSON.stringify(cases.map(c=>S.compute(c))));"
    )
    out = subprocess.run(["node", "-e", js, str(REPO_ROOT / "sock.js"), json.dumps(CASES)],
                         capture_output=True, text=True, check=True).stdout
    js_plans = json.loads(out)

    failures = 0
    for case, jp in zip(CASES, js_plans):
        pp = mod.compute_sock_plan(case["sts10"], case["rows10"], case.get("euSize"),
                                   case.get("footLengthCm"), case.get("footCircCm"),
                                   case.get("easePct", 13.0), case.get("legCm", 15.0),
                                   case.get("cuffCm", 3.0), case.get("heelSide", "left"),
                                   case.get("startFrom", "cuff"), case.get("bedMode", "single"),
                                   case.get("cuffStyle", "fnr"))
        # Normalise numbers (Python floats vs JS ints) through JSON round-trip with float coercion.
        norm = lambda d: json.loads(json.dumps(d), parse_int=float)
        if norm(pp) != norm(jp):
            failures += 1
            for key in pp:
                if norm(pp[key]) != norm(jp.get(key)):
                    print(f"[FAIL] {case}: key {key!r} differs")
                    break
        else:
            print(f"[PASS] {case['euSize']} @ {case['sts10']}×{case['rows10']}: N={pp['n']} k={pp['k']} "
                  f"rows {pp['cuffRows']}/{pp['legRows']}/{pp['heelRows']}/{pp['footRows']}/{pp['toeRows']} "
                  f"total RC {pp['totalRows']} ({len(pp['steps'])} steps)")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
