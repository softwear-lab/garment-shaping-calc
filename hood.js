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

  function computeFaceToBack(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm) {
    const n = evenSts((faceHeight * 2 + headCirc * 0.32) * (1 - o.easePct / 100) * stsCm, 48);
    const half = n / 2;
    const bed = bedRange(n);

    const hemRows = evenRows(2.5 * rowsCm);
    const backRows = evenRows(headCirc * 0.24 * rowsCm);
    const kCrown = Math.max(4, Math.min(Math.floor(n / 3), roundHalfUp(n / 6)));
    const crownRows = kCrown * 4;
    const centre = n - 2 * kCrown;
    const neckRows = evenRows(neckCm * rowsCm);

    const steps = [];
    let rc = 0;

    steps.push({ section: 'cast-on', rc, kind: 'caston_face', needles: bed, dir: 'R', working: n });
    steps.push({ section: 'face-hem', rc, kind: 'face_hem', rows: hemRows, needles: bed, dir: 'LR', working: n });
    rc += hemRows;
    steps.push({ section: 'face-hem', rc, kind: 'hang_hem', needles: bed, dir: 'R', working: n });
    steps.push({ section: 'hood-back', rc, kind: 'plain', rows: backRows, needles: bed, dir: 'LR', working: n });
    rc += backRows;

    let heldL = 0;
    let heldR = 0;
    for (let i = 0; i < 2 * kCrown; i++) {
      const carriageRight = rc % 2 === 0;
      let needle;
      let edge;
      if (carriageRight) {
        needle = `L${half - heldL}`;
        heldL += 1;
        edge = 'left';
      } else {
        needle = `R${half - heldR}`;
        heldR += 1;
        edge = 'right';
      }
      steps.push({
        section: 'crown-turn', rc, kind: 'hold_turn', needle, edge,
        dir: carriageRight ? 'L' : 'R', working: n - heldL - heldR
      });
      rc += 1;
    }
    for (let i = 0; i < 2 * kCrown; i++) {
      const carriageRight = rc % 2 === 0;
      let needle;
      let edge;
      if (carriageRight) {
        heldL -= 1;
        needle = `L${half - heldL}`;
        edge = 'left';
      } else {
        heldR -= 1;
        needle = `R${half - heldR}`;
        edge = 'right';
      }
      steps.push({
        section: 'crown-turn', rc, kind: 'return_turn', needle, edge,
        dir: carriageRight ? 'L' : 'R', working: n - heldL - heldR
      });
      rc += 1;
    }

    steps.push({ section: 'neck', rc, kind: 'plain', rows: neckRows, needles: bed, dir: 'LR', working: n });
    rc += neckRows;
    steps.push({ section: 'finish', rc, kind: 'waste_neck', rows: WASTE_ROWS, needles: bed, dir: 'LR', working: n });

    const warnings = [];
    if (n > KH930_MAX_NEEDLES) {
      warnings.push(`Requires ${n} needles (exceeds KH-930 ${KH930_MAX_NEEDLES}-needle bed).`);
    }

    return {
      method: 'face-to-back',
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
      centre,
      hemRows,
      backRows,
      crownRows,
      neckRows,
      totalRows: rc,
      maxSts: n,
      warnings,
      steps
    };
  }

  function computeHinged(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm) {
    const nGaiter = evenSts(headCirc * (1 - o.easePct / 100) * stsCm, 40);
    const gaiterBed = bedRange(nGaiter);
    const hemRows = evenRows(2.5 * rowsCm);
    const gaiterRows = evenRows(neckCm * rowsCm);

    const nHood = evenSts(headHeight * stsCm, 40);
    const halfHood = nHood / 2;
    const hoodBed = bedRange(nHood);
    const halfDepthCm = (headCirc / 2) * (1 - o.easePct / 100);
    const sideRows = evenRows(halfDepthCm * 0.42 * rowsCm);
    const kCrown = Math.max(4, Math.min(Math.floor(nHood / 3), roundHalfUp((halfDepthCm * 0.36 * rowsCm) / 2)));
    const crownWedgeRows = kCrown * 4;
    const frontRows = evenRows(Math.max(2.0, halfDepthCm * 0.22) * rowsCm);

    const steps = [];
    let rc = 0;

    // Piece 1: Neck / chin gaiter
    steps.push({ section: 'gaiter', rc, kind: 'caston_gaiter', needles: gaiterBed, dir: 'R', working: nGaiter });
    steps.push({ section: 'gaiter', rc, kind: 'face_hem', rows: hemRows, needles: gaiterBed, dir: 'LR', working: nGaiter });
    rc += hemRows;
    steps.push({ section: 'gaiter', rc, kind: 'hang_hem', needles: gaiterBed, dir: 'R', working: nGaiter });
    steps.push({ section: 'gaiter', rc, kind: 'plain', rows: gaiterRows, needles: gaiterBed, dir: 'LR', working: nGaiter });
    rc += gaiterRows;
    steps.push({ section: 'gaiter', rc, kind: 'waste_gaiter', rows: WASTE_ROWS, needles: gaiterBed, dir: 'LR', working: nGaiter });

    // Piece 2: Side-to-side hood cap (reset RC to 000)
    let hRc = 0;
    steps.push({ section: 'hood-cap', rc: hRc, kind: 'caston_hood_cap', needles: hoodBed, dir: 'R', working: nHood });
    steps.push({ section: 'side-1', rc: hRc, kind: 'plain', rows: sideRows, needles: hoodBed, dir: 'LR', working: nHood });
    hRc += sideRows;

    for (let i = 1; i <= kCrown; i++) {
      steps.push({
        section: 'crown-1', rc: hRc, kind: 'hold_crown',
        needle: `R${halfHood - i + 1}`, edge: 'right', dir: 'LR', working: nHood - i
      });
      hRc += 2;
    }
    for (let i = kCrown - 1; i >= 0; i--) {
      steps.push({
        section: 'crown-1', rc: hRc, kind: 'return_crown',
        needle: `R${halfHood - i}`, edge: 'right', dir: 'LR', working: nHood - i
      });
      hRc += 2;
    }

    steps.push({ section: 'face-edge', rc: hRc, kind: 'face_front', rows: frontRows, needles: hoodBed, dir: 'LR', working: nHood });
    hRc += frontRows;

    for (let i = 1; i <= kCrown; i++) {
      steps.push({
        section: 'crown-2', rc: hRc, kind: 'hold_crown',
        needle: `R${halfHood - i + 1}`, edge: 'right', dir: 'LR', working: nHood - i
      });
      hRc += 2;
    }
    for (let i = kCrown - 1; i >= 0; i--) {
      steps.push({
        section: 'crown-2', rc: hRc, kind: 'return_crown',
        needle: `R${halfHood - i}`, edge: 'right', dir: 'LR', working: nHood - i
      });
      hRc += 2;
    }

    steps.push({ section: 'side-2', rc: hRc, kind: 'plain', rows: sideRows, needles: hoodBed, dir: 'LR', working: nHood });
    hRc += sideRows;
    steps.push({ section: 'finish', rc: hRc, kind: 'waste_hinged', rows: WASTE_ROWS, needles: hoodBed, dir: 'LR', working: nHood });

    const maxSts = Math.max(nGaiter, nHood);
    const warnings = [];
    if (maxSts > KH930_MAX_NEEDLES) {
      warnings.push(`Requires ${maxSts} needles (exceeds KH-930 ${KH930_MAX_NEEDLES}-needle bed).`);
    }

    return {
      method: 'hinged',
      size: o.size,
      headCircCm: headCirc,
      headHeightCm: headHeight,
      neckCm,
      faceHeightCm: faceHeight,
      easePct: o.easePct,
      stsPer10cm: o.sts10,
      rowsPer10cm: o.rows10,
      n: nHood,
      nGaiter,
      gaiterBed,
      bed: hoodBed,
      hemRows,
      gaiterRows,
      kCrown,
      sideRows,
      crownWedgeRows,
      frontRows,
      gaiterTotalRows: rc,
      hoodTotalRows: hRc,
      totalRows: rc + hRc,
      maxSts,
      warnings,
      steps
    };
  }

  function computeThreePanel(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm) {
    const stripW = evenSts(headCirc * 0.28 * (1 - o.easePct / 100) * stsCm, 24);
    const stripBed = bedRange(stripW);
    const stripRows = evenRows((headHeight * 1.15 + neckCm * 0.5) * rowsCm);

    const sideSts = evenSts((headHeight + neckCm * 0.6) * stsCm, 30);
    const sideBed = bedRange(sideSts);
    const faceHemRows = evenRows(2.0 * rowsCm);
    const sideRows = evenRows(headCirc * 0.30 * (1 - o.easePct / 100) * rowsCm);

    const steps = [];
    let rc = 0;

    // Panel 1: Center crown strip
    steps.push({ section: 'center-strip', rc, kind: 'caston_strip', needles: stripBed, dir: 'R', working: stripW });
    steps.push({ section: 'center-strip', rc, kind: 'plain', rows: stripRows, needles: stripBed, dir: 'LR', working: stripW });
    rc += stripRows;
    steps.push({ section: 'center-strip', rc, kind: 'waste_strip', rows: WASTE_ROWS, needles: stripBed, dir: 'LR', working: stripW });

    // Panels 2 & 3: Left & Right cheek side panels (x2)
    let sRc = 0;
    steps.push({ section: 'side-panels', rc: sRc, kind: 'caston_cheek', needles: sideBed, dir: 'R', working: sideSts });
    steps.push({ section: 'side-panels', rc: sRc, kind: 'face_hem', rows: faceHemRows, needles: sideBed, dir: 'LR', working: sideSts });
    sRc += faceHemRows;
    steps.push({ section: 'side-panels', rc: sRc, kind: 'hang_hem', needles: sideBed, dir: 'R', working: sideSts });
    steps.push({ section: 'side-panels', rc: sRc, kind: 'plain', rows: sideRows, needles: sideBed, dir: 'LR', working: sideSts });
    sRc += sideRows;
    steps.push({ section: 'finish', rc: sRc, kind: 'waste_cheek', rows: WASTE_ROWS, needles: sideBed, dir: 'LR', working: sideSts });

    const maxSts = Math.max(stripW, sideSts);
    const warnings = [];
    if (maxSts > KH930_MAX_NEEDLES) {
      warnings.push(`Requires ${maxSts} needles (exceeds KH-930 ${KH930_MAX_NEEDLES}-needle bed).`);
    }

    return {
      method: 'three-panel',
      size: o.size,
      headCircCm: headCirc,
      headHeightCm: headHeight,
      neckCm,
      faceHeightCm: faceHeight,
      easePct: o.easePct,
      stsPer10cm: o.sts10,
      rowsPer10cm: o.rows10,
      n: sideSts,
      bed: sideBed,
      stripW,
      stripBed,
      stripRows,
      sideSts,
      sideBed,
      faceHemRows,
      sideRows,
      totalRows: stripRows + (faceHemRows + sideRows) * 2,
      maxSts,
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

    if (o.method === 'face-to-back') {
      return computeFaceToBack(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm);
    }
    if (o.method === 'hinged') {
      return computeHinged(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm);
    }
    if (o.method === 'three-panel') {
      return computeThreePanel(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm);
    }
    return computeSideToSide(o, headCirc, headHeight, neckCm, faceHeight, stsCm, rowsCm);
  }

  return { HEAD_SIZES, KH930_MAX_NEEDLES, compute };
});
