/* ==========================================================================
   SockPlan — simple flat single-bed sock calculator (Brother KH-930)
   1:1 port of compute_sock_plan() in
   softwear-lab/machine-knitting-workspace/tools/garment_shaping.py
   Works in the browser (window.SockPlan) and in Node (module.exports).
   ========================================================================== */

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SockPlan = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KH930_MAX_NEEDLES = 200;
  // EU shoe size pair -> [foot length cm, ball-of-foot circumference cm]
  const EU_SOCK_SIZES = {
    '35-36': [22.5, 20.5],
    '37-38': [24.0, 21.5],
    '39-40': [25.0, 23.0],
    '41-42': [26.5, 24.0],
    '43-44': [28.0, 25.0],
    '45-46': [29.5, 26.0]
  };
  const FOOT_LENGTH_FIT = 0.96;
  const WASTE_ROWS = 8;

  const roundHalfUp = (x) => Math.floor(x + 0.5);
  const evenRows = (x) => Math.max(2, 2 * roundHalfUp(x / 2));
  const needleLabel = (side, half, idx) => (side === 'left' ? `L${half - idx}` : `R${idx + 1}`);

  function shortRowSteps(section, rc0, side, half, k) {
    const steps = [];
    let heldL = 0;
    let heldR = 0;
    let rc = rc0;
    for (let i = 0; i < 2 * k; i++) {
      const carriageRight = rc % 2 === 0;
      let needle;
      let edge;
      if (carriageRight) {
        needle = needleLabel(side, half, heldL);
        heldL += 1;
        edge = 'left';
      } else {
        needle = needleLabel(side, half, half - 1 - heldR);
        heldR += 1;
        edge = 'right';
      }
      steps.push({ section, rc, kind: 'hold', needle, edge, dir: carriageRight ? 'L' : 'R', working: half - heldL - heldR });
      rc += 1;
    }
    for (let i = 0; i < 2 * k; i++) {
      const carriageRight = rc % 2 === 0;
      let needle;
      let partner;
      let edge;
      if (carriageRight) {
        heldL -= 1;
        needle = needleLabel(side, half, heldL);
        partner = heldL > 0 ? needleLabel(side, half, heldL - 1) : null;
        edge = 'left';
      } else {
        heldR -= 1;
        needle = needleLabel(side, half, half - 1 - heldR);
        partner = heldR > 0 ? needleLabel(side, half, half - heldR) : null;
        edge = 'right';
      }
      steps.push({ section, rc, kind: 'return', needle, partner, edge, dir: carriageRight ? 'L' : 'R', working: half - heldL - heldR });
      rc += 1;
    }
    return steps;
  }

  function compute(opts) {
    const o = Object.assign({
      sts10: 32, rows10: 44, euSize: '39-40', footLengthCm: null, footCircCm: null,
      easePct: 13, legCm: 15, cuffCm: 3, heelSide: 'left', startFrom: 'cuff', bedMode: 'single', cuffStyle: 'fnr'
    }, opts || {});
    const base = EU_SOCK_SIZES[o.euSize] || EU_SOCK_SIZES['39-40'];
    const footLen = o.footLengthCm ? o.footLengthCm : base[0];
    const footCirc = o.footCircCm ? o.footCircCm : base[1];
    const bedMode = o.bedMode === 'double' ? 'double' : 'single';
    const cuffStyle = o.cuffStyle === 'tubular' ? 'tubular' : 'fnr';
    const heelSide = o.heelSide === 'right' ? 'right' : 'left';
    const startFrom = o.startFrom === 'toe' ? 'toe' : (o.startFrom === 'tube' && bedMode === 'double' ? 'tube' : 'cuff');
    const stsCm = o.sts10 / 10;
    const rowsCm = o.rows10 / 10;

    const n = Math.max(24, 4 * roundHalfUp(footCirc * (1 - o.easePct / 100) * stsCm / 4));
    const half = n / 2;
    let k = roundHalfUp(half / 3);
    if (half - 2 * k < 4) k = Math.floor((half - 4) / 2);
    const centre = half - 2 * k;
    const shortRows = 4 * k;
    const cupDepthCm = (2 * k) / rowsCm;

    const other = heelSide === 'left' ? 'right' : 'left';
    const toeSide = other;

    const steps = [];
    let rc = 0;

    if (bedMode === 'double') {
      const q = half / 2;
      const dbBed = `L${q}–R${q}`;
      const cuffRows = cuffStyle === 'tubular'
        ? 2 * Math.max(2, roundHalfUp(2 * o.cuffCm * rowsCm))
        : evenRows(o.cuffCm * rowsCm);
      const legRows = 2 * Math.max(1, roundHalfUp(Math.max(1, o.legCm - o.cuffCm) * rowsCm));
      const footLenAdj = startFrom === 'tube'
        ? Math.max(1, footLen * FOOT_LENGTH_FIT - cupDepthCm / 2)
        : Math.max(1, footLen * FOOT_LENGTH_FIT - cupDepthCm - cupDepthCm / 2);
      const footRows = 2 * Math.max(1, roundHalfUp(footLenAdj * rowsCm));
      const khRange = `KH ${dbBed}`;
      const krRange = `KR ${dbBed}`;

      if (startFrom === 'toe') {
        steps.push({ section: 'cast-on', rc, kind: 'caston_db_toe', needles: dbBed, dir: 'R', working: n });
        steps.push({ section: 'toe', rc, kind: 'holdhalf_db', needles: khRange, bed: 'KR', working: half });
        steps.push(...shortRowSteps('toe', rc, 'left', half, k).map(s => Object.assign({}, s, { bed: 'KR' })));
        rc += shortRows;
        steps.push({ section: 'foot', rc, kind: 'releasehalf_db', needles: khRange, working: n });
        steps.push({ section: 'foot', rc, kind: 'knit_db', rows: footRows, tension: 'T6', dir: 'RL', working: n });
        rc += footRows;
        steps.push({ section: 'heel', rc, kind: 'holdhalf_db', needles: krRange, bed: 'KH', working: half });
        steps.push(...shortRowSteps('heel', rc, 'left', half, k).map(s => Object.assign({}, s, { bed: 'KH' })));
        rc += shortRows;
        steps.push({ section: 'leg', rc, kind: 'releasehalf_db', needles: krRange, working: n });
        steps.push({ section: 'leg', rc, kind: 'knit_db', rows: legRows, tension: 'T6', dir: 'RL', working: n });
        rc += legRows;
        if (cuffStyle === 'tubular') {
          steps.push({ section: 'cuff', rc, kind: 'knit_db', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
          rc += cuffRows;
          steps.push({ section: 'cuff', rc, kind: 'tophem_db', needles: dbBed, working: n });
          steps.push({ section: 'finish', rc, kind: 'graft_start', needles: `${khRange} ↔ ${krRange}`, working: half });
        } else {
          steps.push({ section: 'cuff', rc, kind: 'knit_rib', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
          rc += cuffRows;
          steps.push({ section: 'cuff', rc, kind: 'rib_bindoff', working: n });
          steps.push({ section: 'finish', rc, kind: 'graft_start', needles: `${khRange} ↔ ${krRange}`, working: half });
          steps.push({ section: 'finish', rc, kind: 'seam_cuff', working: n });
        }
      } else if (startFrom === 'tube') {
        if (cuffStyle === 'tubular') {
          steps.push({ section: 'cast-on', rc, kind: 'caston_db_toe', needles: dbBed, dir: 'R', working: n });
          steps.push({ section: 'cuff', rc, kind: 'knit_db', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
          rc += cuffRows;
          steps.push({ section: 'cuff', rc, kind: 'hem_db', needles: dbBed, working: n });
        } else {
          steps.push({ section: 'cast-on', rc, kind: 'caston_db', needles: dbBed, dir: 'R', working: n });
          steps.push({ section: 'cuff', rc, kind: 'knit_rib', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
          rc += cuffRows;
          steps.push({ section: 'leg', rc, kind: 'tubular_start', needles: dbBed, working: n });
        }
        steps.push({ section: 'leg', rc, kind: 'knit_db', rows: legRows, tension: 'T6', dir: 'RL', working: n });
        rc += legRows;
        steps.push({ section: 'heel', rc, kind: 'lifeline', needles: khRange, dir: 'L', working: half });
        rc += 2;
        steps.push({ section: 'foot', rc, kind: 'knit_db', rows: footRows, tension: 'T6', dir: 'RL', working: n });
        rc += footRows;
        for (let i = 0; i < k; i++) {
          const curQ = q - (i + 1);
          const remW = n - 4 * (i + 1);
          steps.push({ section: 'toe', rc, kind: 'dec_toe_db', needles: `L${curQ}–R${curQ}`, rows: 4, dir: 'RL', working: remW });
          rc += 4;
        }
        const tipQ = q - k;
        const tipRange = `L${tipQ}–R${tipQ}`;
        const tipWorking = n - 4 * k;
        steps.push({ section: 'finish', rc, kind: 'waste_db', rows: WASTE_ROWS, dir: 'RL', working: tipWorking });
        steps.push({ section: 'finish', rc, kind: 'graft', needles: `KH ${tipRange} ↔ KR ${tipRange}`, working: tipWorking / 2 });
        steps.push({ section: 'finish', rc, kind: 'afterthought_heel', needles: khRange, working: half });
        if (cuffStyle === 'fnr') steps.push({ section: 'finish', rc, kind: 'seam_cuff', working: n });
      } else {
        if (cuffStyle === 'tubular') {
          steps.push({ section: 'cast-on', rc, kind: 'caston_db_toe', needles: dbBed, dir: 'R', working: n });
          steps.push({ section: 'cuff', rc, kind: 'knit_db', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
          rc += cuffRows;
          steps.push({ section: 'cuff', rc, kind: 'hem_db', needles: dbBed, working: n });
        } else {
          steps.push({ section: 'cast-on', rc, kind: 'caston_db', needles: dbBed, dir: 'R', working: n });
          steps.push({ section: 'cuff', rc, kind: 'knit_rib', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
          rc += cuffRows;
          steps.push({ section: 'leg', rc, kind: 'tubular_start', needles: dbBed, working: n });
        }
        steps.push({ section: 'leg', rc, kind: 'knit_db', rows: legRows, tension: 'T6', dir: 'RL', working: n });
        rc += legRows;
        steps.push({ section: 'heel', rc, kind: 'holdhalf_db', needles: krRange, bed: 'KH', working: half });
        steps.push(...shortRowSteps('heel', rc, 'left', half, k).map(s => Object.assign({}, s, { bed: 'KH' })));
        rc += shortRows;
        steps.push({ section: 'foot', rc, kind: 'releasehalf_db', needles: krRange, working: n });
        steps.push({ section: 'foot', rc, kind: 'knit_db', rows: footRows, tension: 'T6', dir: 'RL', working: n });
        rc += footRows;
        steps.push({ section: 'toe', rc, kind: 'holdhalf_db', needles: khRange, bed: 'KR', working: half });
        steps.push(...shortRowSteps('toe', rc, 'left', half, k).map(s => Object.assign({}, s, { bed: 'KR' })));
        rc += shortRows;
        steps.push({ section: 'finish', rc, kind: 'waste_db', rows: WASTE_ROWS, dir: 'RL', working: n });
        steps.push({ section: 'finish', rc, kind: 'graft', needles: `${khRange} ↔ ${krRange}`, working: half });
        if (cuffStyle === 'fnr') steps.push({ section: 'finish', rc, kind: 'seam_cuff', working: n });
      }

      const warnings = [];
      if (half > KH930_MAX_NEEDLES) warnings.push(`${half} needles/bed exceeds the KH-930 200-needle bed`);
      if (centre < 6) warnings.push(`Only ${centre} centre needles left in heel/toe – consider a finer gauge`);

      return {
        gauge: { sts10: o.sts10, rows10: o.rows10 },
        footLengthCm: footLen, footCircCm: footCirc, easePct: o.easePct,
        legCm: o.legCm, cuffCm: o.cuffCm, bedMode, cuffStyle, heelSide: 'KH', toeSide: 'KR', instepSide: 'KR',
        startFrom,
        n, half, k, centre,
        cuffRows, legRows, heelRows: startFrom === 'tube' ? 2 : shortRows, footRows, toeRows: shortRows, totalRows: rc,
        bed: dbBed, soleRange: khRange, instepRange: krRange, warnings, steps
      };
    }

    const cuffRows = evenRows(2 * o.cuffCm * rowsCm);
    const legRows = evenRows(Math.max(1, o.legCm - o.cuffCm) * rowsCm);
    const footRows = evenRows(Math.max(1, footLen * FOOT_LENGTH_FIT - cupDepthCm - cupDepthCm / 2) * rowsCm);

    const soleRange = heelSide === 'left' ? `L${half}–L1` : `R1–R${half}`;
    const instepRange = heelSide === 'left' ? `R1–R${half}` : `L${half}–L1`;
    const bed = `L${half}–R${half}`;

    if (startFrom === 'toe') {
      steps.push({ section: 'cast-on', rc, kind: 'caston_all', needles: bed, dir: 'R', working: n });
      steps.push({ section: 'toe', rc, kind: 'holdhalf', needles: soleRange, working: half });
      steps.push(...shortRowSteps('toe', rc, toeSide, half, k));
      rc += shortRows;
      steps.push({ section: 'foot', rc, kind: 'releasehalf', needles: soleRange, working: n });
      steps.push({ section: 'foot', rc, kind: 'knit', rows: footRows, tension: 'T6', dir: 'RL', working: n });
      rc += footRows;
      steps.push({ section: 'heel', rc, kind: 'holdhalf', needles: instepRange, working: half });
      steps.push(...shortRowSteps('heel', rc, heelSide, half, k));
      rc += shortRows;
      steps.push({ section: 'leg', rc, kind: 'releasehalf', needles: instepRange, working: n });
      steps.push({ section: 'leg', rc, kind: 'knit', rows: legRows, tension: 'T6', dir: 'RL', working: n });
      rc += legRows;
      steps.push({ section: 'cuff', rc, kind: 'knit', rows: cuffRows, tension: 'T4', dir: 'RL', working: n });
      rc += cuffRows;
      steps.push({ section: 'cuff', rc, kind: 'tophem', working: n });
      steps.push({ section: 'finish', rc, kind: 'graft_start', needles: `${soleRange} ↔ ${instepRange}`, working: half });
      steps.push({ section: 'finish', rc, kind: 'seam_simple', working: n });
    } else {
      steps.push({ section: 'cast-on', rc, kind: 'caston', needles: bed, dir: 'R', working: half });
      steps.push({ section: 'cuff', rc, kind: 'knit', rows: cuffRows, tension: 'T4', dir: 'RL', working: half });
      rc += cuffRows;
      steps.push({ section: 'cuff', rc, kind: 'hem', working: n });
      steps.push({ section: 'leg', rc, kind: 'knit', rows: legRows, tension: 'T6', dir: 'RL', working: n });
      rc += legRows;
      steps.push({ section: 'heel', rc, kind: 'holdhalf', needles: instepRange, working: half });
      steps.push(...shortRowSteps('heel', rc, heelSide, half, k));
      rc += shortRows;
      steps.push({ section: 'foot', rc, kind: 'releasehalf', needles: instepRange, working: n });
      steps.push({ section: 'foot', rc, kind: 'knit', rows: footRows, tension: 'T6', dir: 'RL', working: n });
      rc += footRows;
      steps.push({ section: 'toe', rc, kind: 'holdhalf', needles: soleRange, working: half });
      steps.push(...shortRowSteps('toe', rc, toeSide, half, k));
      rc += shortRows;
      steps.push({ section: 'finish', rc, kind: 'waste', rows: WASTE_ROWS, dir: 'RL', working: n });
      steps.push({ section: 'finish', rc, kind: 'graft', needles: `${soleRange} ↔ ${instepRange}`, working: half });
      steps.push({ section: 'finish', rc, kind: 'seam', working: n });
    }

    const warnings = [];
    if (n > KH930_MAX_NEEDLES) warnings.push(`${n} needles exceeds the KH-930 200-needle bed`);
    if (centre < 6) warnings.push(`Only ${centre} centre needles left in heel/toe – consider a finer gauge`);

    return {
      gauge: { sts10: o.sts10, rows10: o.rows10 },
      footLengthCm: footLen, footCircCm: footCirc, easePct: o.easePct,
      legCm: o.legCm, cuffCm: o.cuffCm, bedMode, cuffStyle, heelSide, toeSide, instepSide: other,
      startFrom,
      n, half, k, centre,
      cuffRows, legRows, heelRows: shortRows, footRows, toeRows: shortRows, totalRows: rc,
      bed, soleRange, instepRange, warnings, steps
    };
  }

  return { compute, EU_SOCK_SIZES, KH930_MAX_NEEDLES };
});
