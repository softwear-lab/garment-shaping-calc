/* ==========================================================================
   HoodPlan — Single-bed Brother KH-930 hood / balaclava shaping calculator
   1:1 port of compute_hood_plan() in
   softwear-lab/machine-knitting-workspace/tools/garment_shaping.py
   Works in the browser (window.HoodPlan) and in Node (module.exports).
   ========================================================================== */

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HoodPlan = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KH930_MAX_NEEDLES = 200;

  // Head size presets -> [headCircCm, headHeightCm, neckCm, faceHeightCm]
  const HEAD_SIZES = {
    S: [54.0, 23.0, 9.0, 11.5],
    M: [57.0, 25.0, 10.0, 12.5],
    L: [60.0, 26.5, 11.0, 13.5]
  };

  const WASTE_ROWS = 8;

  const roundHalfUp = (x) => Math.floor(x + 0.5);
  const evenRows = (x) => Math.max(2, 2 * roundHalfUp(x / 2));
  const evenSts = (x, minVal) => Math.max(minVal || 20, 2 * roundHalfUp(x / 2));
  const bedRange = (n) => {
    const h = n / 2;
    return `L${h}–R${h}`;
  };

  function computeSideToSide(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm) {
    const n = evenSts((neckCm + headHeight) * stsCm, 40);
    const half = n / 2;
    const bed = bedRange(n);

    const halfDepthCm = (headCirc / 2) * (1 - o.easePct / 100);
    const sideRows = evenRows(halfDepthCm * 0.42 * rowsCm);
    const kCrown = Math.max(4, Math.min(Math.floor(n / 3), roundHalfUp((halfDepthCm * 0.36 * rowsCm) / 2)));
    const crownWedgeRows = kCrown * 4;
    const frontRows = evenRows(Math.max(2.0, halfDepthCm * 0.22) * rowsCm);

    const steps = [];
    let rc = 0;

    steps.push({ section: 'cast-on', rc, kind: 'caston_side', needles: bed, dir: 'R', working: n });
    steps.push({ section: 'side-1', rc, kind: 'plain', rows: sideRows, needles: bed, dir: 'LR', working: n });
    rc += sideRows;

    // Crown short-row wedge (hold from R edge, i.e. top of hood)
    for (let i = 1; i <= kCrown; i++) {
      const heldR = half - i + 1;
      steps.push({
        section: 'crown-1', rc, kind: 'hold_crown',
        needle: `R${heldR}`, edge: 'right', dir: 'LR', working: n - i
      });
      rc += 2;
    }
    for (let i = kCrown - 1; i >= 0; i--) {
      const retR = half - i;
      steps.push({
        section: 'crown-1', rc, kind: 'return_crown',
        needle: `R${retR}`, edge: 'right', dir: 'LR', working: n - i
      });
      rc += 2;
    }

    steps.push({ section: 'face-edge', rc, kind: 'face_front', rows: frontRows, needles: bed, dir: 'LR', working: n });
    rc += frontRows;

    // Mirrored crown wedge on second half
    for (let i = 1; i <= kCrown; i++) {
      const heldR = half - i + 1;
      steps.push({
        section: 'crown-2', rc, kind: 'hold_crown',
        needle: `R${heldR}`, edge: 'right', dir: 'LR', working: n - i
      });
      rc += 2;
    }
    for (let i = kCrown - 1; i >= 0; i--) {
      const retR = half - i;
      steps.push({
        section: 'crown-2', rc, kind: 'return_crown',
        needle: `R${retR}`, edge: 'right', dir: 'LR', working: n - i
      });
      rc += 2;
    }

    steps.push({ section: 'side-2', rc, kind: 'plain', rows: sideRows, needles: bed, dir: 'LR', working: n });
    rc += sideRows;

    steps.push({ section: 'finish', rc, kind: 'waste_seam', rows: WASTE_ROWS, needles: bed, dir: 'LR', working: n });

    const warnings = [];
    if (n > KH930_MAX_NEEDLES) {
      warnings.push(`Requires ${n} needles (exceeds KH-930 ${KH930_MAX_NEEDLES}-needle bed).`);
    }

    return {
      method: 'side-to-side',
      size: o.size,
      headCircCm: headCirc,
      headHeightCm: headHeight,
      neckCm,
      faceHeightCm: faceHeight,
      easePct: o.easePct,
      stsPer10cm: o.sts10,
      rowsPer10cm: o.rows10,
      n,
      half,
      bed,
      kCrown,
      sideRows,
      crownWedgeRows,
      frontRows,
      totalRows: rc,
      maxSts: n,
      warnings,
      steps
    };
  }

  function compute(opts) {
    const o = Object.assign({
      sts10: 28,
      rows10: 38,
      size: 'M',
      headCircCm: null,
      headHeightCm: null,
      neckCm: null,
      faceHeightCm: null,
      easePct: 5,
      method: 'side-to-side'
    }, opts || {});

    const preset = HEAD_SIZES[o.size] || HEAD_SIZES.M;
    const headCirc = o.headCircCm ? o.headCircCm : preset[0];
    const headHeight = o.headHeightCm ? o.headHeightCm : preset[1];
    const neckCm = o.neckCm ? o.neckCm : preset[2];
    const faceHeight = o.faceHeightCm ? o.faceHeightCm : preset[3];
    const stsCm = o.sts10 / 10;
    const rowsCm = o.rows10 / 10;

    return computeSideToSide(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm);
  }

  return { HEAD_SIZES, KH930_MAX_NEEDLES, compute };
});
