/* ==========================================================================
   Garment Shaping Calculator — Brother KH-930 / KR-850
   Faithful web port of softwear-lab/machine-knitting-workspace/tools/garment_shaping.py
   ========================================================================== */

(function () {
  'use strict';

  const KH930_MAX_NEEDLES = 200;
  const PROGRESS_STORAGE_KEY = 'softwear-shaping-progress-v1';

  const I18N = {
    en: {
      gaugeHeading: 'Swatch Gauge (10×10 cm)',
      unitSts: 'sts',
      stsPer10: 'Sts / 10cm',
      rowsPer10: 'Rows / 10cm',
      modeHeading: 'Shaping Mode',
      tabTaper: 'Taper',
      tabShoulder: 'Shoulder',
      tabCurve: 'Curve',
      taperInputs: 'Sleeve / Waist / Raglan Taper',
      startWidthCm: 'Start Width (cm)',
      endWidthCm: 'End Width (cm)',
      lengthCm: 'Length (cm)',
      startWidthSts: 'Start Stitches',
      endWidthSts: 'End Stitches',
      lengthRows: 'Total Rows',
      startRc: 'Start RC',
      bothSides: 'Shape symmetrically on both sides',
      shoulderInputs: 'Short-Row Sloped Shoulder (H Cam)',
      shoulderWidthCm: 'Shoulder Width (cm)',
      shoulderDropCm: 'Slope Drop (cm)',
      shoulderWidthSts: 'Shoulder Stitches',
      shoulderDropRows: 'Slope Rows',
      curveInputs: 'Curved Armhole / Half-Neckline',
      curveWidthCm: 'Curve Width / side (cm)',
      curveHeightCm: 'Curve Height (cm)',
      curveWidthSts: 'Curve Stitches / side',
      curveHeightRows: 'Curve Rows',
      copySchedule: 'Copy Schedule',
      printSheet: 'Print',
      diagramTitle: 'Piece Silhouette & Brother KH-930 Needle Bed',
      scheduleTitle: 'Brother Row Counter (RC) Schedule',
      resetProgress: 'Reset Checks',
      colRc: 'RC',
      colAction: 'Action',
      colNeedles: 'Needles (L–0–R)',
      colTotal: 'Total Sts',
      kh930Ok: 'KH-930 OK',
      kh930Over: 'Over 200 sts',
      aspectPrefix: 'Aspect ',
      maxWidthPrefix: 'KH-930 max ',
      actionIncBoth: 'Increase 1 st each side',
      actionDecBoth: 'Decrease 1 st each side',
      actionIncOne: 'Increase 1 st one side',
      actionDecOne: 'Decrease 1 st one side',
      straightMsg: 'Knit straight (no shaping needed)',
      steepMsg: 'Steep taper — requires multi-stitch bind-off/decreases',
      everyRows: 'every {n} rows × {c}',
      holdTurn: 'Bring {n} needles to E (opposite carriage), knit 2 rows & wrap',
      holdFinish: 'Cancel Hold (cam lever → N), knit 1–2 rows across all {n} sts & bind off',
      curveBind: 'Bind off / hold {n} sts',
      curveDec: 'Decrease 1 st',
      toastCopied: 'Schedule copied to clipboard',
      shoulderSummary: '{sts} sts · {rows} rows ({turns} turns)',
      curveSummary: '{sts} sts/side · {rows} rows ({steps} steps)'
    },
    pl: {
      gaugeHeading: 'Próbka Ściegu (10×10 cm)',
      unitSts: 'ocz.',
      stsPer10: 'Oczka / 10cm',
      rowsPer10: 'Rzędy / 10cm',
      modeHeading: 'Tryb Modelowania',
      tabTaper: 'Skos / Rękaw',
      tabShoulder: 'Ramię',
      tabCurve: 'Pacha / Dekolt',
      taperInputs: 'Rękaw / Talia / Reglan',
      startWidthCm: 'Szer. początkowa (cm)',
      endWidthCm: 'Szer. końcowa (cm)',
      lengthCm: 'Długość (cm)',
      startWidthSts: 'Oczka początkowe',
      endWidthSts: 'Oczka końcowe',
      lengthRows: 'Liczba rzędów',
      startRc: 'Start RC',
      bothSides: 'Modeluj symetrycznie po obu stronach',
      shoulderInputs: 'Skos Ramienia — Rzędy Skrócone (H)',
      shoulderWidthCm: 'Szerokość ramienia (cm)',
      shoulderDropCm: 'Spadek ramienia (cm)',
      shoulderWidthSts: 'Oczka ramienia',
      shoulderDropRows: 'Rzędy skosu',
      curveInputs: 'Podkrój Pachy / Połowa Dekoltu',
      curveWidthCm: 'Szerokość podkroju / str. (cm)',
      curveHeightCm: 'Wysokość podkroju (cm)',
      curveWidthSts: 'Oczka podkroju / str.',
      curveHeightRows: 'Rzędy podkroju',
      copySchedule: 'Kopiuj Harmonogram',
      printSheet: 'Drukuj',
      diagramTitle: 'Sylwetka Wykroju i Łoże Igłowe Brother KH-930',
      scheduleTitle: 'Harmonogram Licznika Rzędów (RC)',
      resetProgress: 'Wyczyść',
      colRc: 'RC',
      colAction: 'Czynność',
      colNeedles: 'Igły (L–0–R)',
      colTotal: 'Oczka',
      kh930Ok: 'KH-930 OK',
      kh930Over: 'Ponad 200 ocz.',
      aspectPrefix: 'Proporcja ',
      maxWidthPrefix: 'KH-930 maks. ',
      actionIncBoth: 'Dodaj po 1 oczku z obu stron',
      actionDecBoth: 'Odejmij po 1 oczku z obu stron',
      actionIncOne: 'Dodaj 1 oczko z jednej strony',
      actionDecOne: 'Odejmij 1 oczko z jednej strony',
      straightMsg: 'Dziergaj prosto (bez modelowania)',
      steepMsg: 'Ostry skos — wymaga zamykania wielu oczek naraz',
      everyRows: 'co {n} rz. × {c}',
      holdTurn: 'Wysuń {n} igieł do E (przeciwnie do sanek), przerób 2 rz. i owiń',
      holdFinish: 'Wyłącz Hold (dźwignia → N), przerób 1–2 rz. po wszystkich {n} ocz. i zamknij',
      curveBind: 'Zamknij / wysuń {n} ocz.',
      curveDec: 'Odejmij 1 oczko',
      toastCopied: 'Skopiowano harmonogram do schowka',
      shoulderSummary: '{sts} ocz. · {rows} rz. ({turns} skróceń)',
      curveSummary: '{sts} ocz./str. · {rows} rz. ({steps} kroków)'
    }
  };

  let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  let currentLang = 'en';
  let activeUnit = 'cm';
  let activeMode = 'taper';
  let checkedMap = {};
  let lastResult = null;

  const SVG_SUN = '<svg class="sl-icon sl-icon-md" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const SVG_MOON = '<svg class="sl-icon sl-icon-md" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function t(key, vars = {}) {
    let str = (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (raw) checkedMap = JSON.parse(raw) || {};
    } catch (e) {
      checkedMap = {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch (e) {}
  }

  function formatNeedles(totalSts) {
    const left = Math.floor(totalSts / 2);
    const right = totalSts - left;
    return `L${left}–0–R${right}`;
  }

  // Exact Bresenham-like shaping distribution from garment_shaping.py
  function distributeShaping(totalSteps, totalRows, startRow) {
    if (totalSteps <= 0 || totalRows <= 0) return [];
    const base = Math.floor(totalRows / totalSteps);
    const rem = totalRows % totalSteps;
    const intervals = [];
    let acc = 0;
    for (let i = 0; i < totalSteps; i++) {
      acc += rem;
      if (acc >= totalSteps) {
        intervals.push(base + 1);
        acc -= totalSteps;
      } else {
        intervals.push(base);
      }
    }
    const rows = [];
    let cur = startRow;
    for (let idx = 0; idx < intervals.length; idx++) {
      cur += intervals[idx];
      rows.push({ rc: cur, stepIdx: idx + 1, interval: intervals[idx] });
    }
    return rows;
  }

  function getGauge() {
    const sts10 = Math.max(1, parseFloat(document.getElementById('gauge-sts').value) || 28);
    const rows10 = Math.max(1, parseFloat(document.getElementById('gauge-rows').value) || 38);
    const stsPerCm = sts10 / 10;
    const rowsPerCm = rows10 / 10;
    const aspect = rowsPerCm / stsPerCm;
    const maxWidthCm = KH930_MAX_NEEDLES / stsPerCm;
    return { sts10, rows10, stsPerCm, rowsPerCm, aspect, maxWidthCm };
  }

  function computeTaper(g) {
    const rawStart = parseFloat(document.getElementById('taper-start').value) || 20;
    const rawEnd = parseFloat(document.getElementById('taper-end').value) || 36;
    const rawLen = parseFloat(document.getElementById('taper-length').value) || 44;
    const startRc = Math.max(0, parseInt(document.getElementById('taper-start-rc').value, 10) || 0);
    const bothSides = Boolean(document.getElementById('taper-both-sides').checked);

    let startSts = activeUnit === 'cm' ? Math.max(2, Math.round(rawStart * g.stsPerCm)) : Math.max(2, Math.round(rawStart));
    let endSts = activeUnit === 'cm' ? Math.max(2, Math.round(rawEnd * g.stsPerCm)) : Math.max(2, Math.round(rawEnd));
    const totalRows = activeUnit === 'cm' ? Math.max(2, Math.round(rawLen * g.rowsPerCm)) : Math.max(2, Math.round(rawLen));

    if (bothSides && (endSts - startSts) % 2 !== 0) {
      endSts += endSts > startSts ? 1 : -1;
    }

    const diff = endSts - startSts;
    const isInc = diff > 0;
    const steps = Math.floor(Math.abs(diff) / (bothSides ? 2 : 1));
    const maxSts = Math.max(startSts, endSts);

    const rows = [];
    let summary = t('straightMsg');
    if (steps > 0 && steps <= totalRows) {
      const sched = distributeShaping(steps, totalRows, startRc);
      const counts = new Map();
      for (const s of sched) counts.set(s.interval, (counts.get(s.interval) || 0) + 1);
      summary = Array.from(counts.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([iv, cnt]) => t('everyRows', { n: iv, c: cnt }))
        .join(', ');

      let curSts = startSts;
      const delta = (bothSides ? 2 : 1) * (isInc ? 1 : -1);
      const actLabel = bothSides
        ? (isInc ? t('actionIncBoth') : t('actionDecBoth'))
        : (isInc ? t('actionIncOne') : t('actionDecOne'));

      for (const s of sched) {
        curSts += delta;
        rows.push({
          key: `taper-${s.rc}-${s.stepIdx}`,
          rc: s.rc,
          action: `${actLabel} (#${s.stepIdx})`,
          needles: formatNeedles(curSts),
          totalSts: curSts
        });
      }
    } else if (steps > totalRows) {
      summary = t('steepMsg');
    }

    return {
      mode: 'taper',
      startSts,
      endSts,
      totalRows,
      startRc,
      maxSts,
      bedRange: `${formatNeedles(startSts)} → ${formatNeedles(endSts)}`,
      summary,
      subtitle: `${startSts} → ${endSts} sts · ${totalRows} rows (${summary})`,
      rows
    };
  }

  function computeShoulder(g) {
    const rawW = parseFloat(document.getElementById('shoulder-width').value) || 13;
    const rawDrop = parseFloat(document.getElementById('shoulder-drop').value) || 3.5;
    const startRc = Math.max(0, parseInt(document.getElementById('shoulder-start-rc').value, 10) || 0);

    const shoulderSts = activeUnit === 'cm' ? Math.max(2, Math.round(rawW * g.stsPerCm)) : Math.max(2, Math.round(rawW));
    const slopeRows = activeUnit === 'cm' ? Math.max(2, Math.round(rawDrop * g.rowsPerCm)) : Math.max(2, Math.round(rawDrop));
    const passes = Math.max(1, Math.floor(slopeRows / 2));
    const base = Math.floor(shoulderSts / passes);
    const rem = shoulderSts % passes;
    const groups = [];
    for (let i = 0; i < passes; i++) groups.push(base + (i < rem ? 1 : 0));

    const rows = [];
    let rc = startRc;
    let held = 0;
    for (let i = 0; i < groups.length; i++) {
      const grp = groups[i];
      held += grp;
      rows.push({
        key: `shoulder-${i + 1}-${rc}`,
        rc,
        action: t('holdTurn', { n: grp }),
        needles: `E: ${held}/${shoulderSts}`,
        totalSts: shoulderSts - held
      });
      rc += 2;
    }
    rows.push({
      key: `shoulder-finish-${rc}`,
      rc,
      action: t('holdFinish', { n: shoulderSts }),
      needles: `N: 0–${shoulderSts}`,
      totalSts: shoulderSts
    });

    return {
      mode: 'shoulder',
      shoulderSts,
      slopeRows,
      passes,
      groups,
      maxSts: shoulderSts,
      bedRange: `${shoulderSts} sts · ${passes} H-turns`,
      summary: t('shoulderSummary', { sts: shoulderSts, rows: slopeRows, turns: passes }),
      subtitle: `${shoulderSts} sts · ${slopeRows} rows · RC ${startRc}–${rc}`,
      rows
    };
  }

  function computeCurve(g) {
    const rawW = parseFloat(document.getElementById('curve-width').value) || 6;
    const rawH = parseFloat(document.getElementById('curve-height').value) || 8;
    const startRc = Math.max(0, parseInt(document.getElementById('curve-start-rc').value, 10) || 0);

    const totalSts = activeUnit === 'cm' ? Math.max(2, Math.round(rawW * g.stsPerCm)) : Math.max(2, Math.round(rawW));
    const totalRows = activeUnit === 'cm' ? Math.max(2, Math.round(rawH * g.rowsPerCm)) : Math.max(2, Math.round(rawH));

    let prevRemoved = 0;
    const steps = [];
    for (let r = 0; r <= totalRows; r += 2) {
      const frac = Math.min(1.0, r / Math.max(1, totalRows));
      let targetRemoved = Math.round(
        totalSts * (1.0 - Math.sqrt(Math.max(0.0, 1.0 - Math.pow(1.0 - Math.pow(1.0 - frac, 1.6), 2))))
      );
      if (r === 0) targetRemoved = Math.max(1, Math.round(totalSts * 0.3));
      const delta = Math.max(0, targetRemoved - prevRemoved);
      if (delta > 0) {
        steps.push({ rc: startRc + r, dec: delta, relRow: r });
        prevRemoved += delta;
      }
    }
    if (prevRemoved < totalSts) {
      steps.push({ rc: startRc + totalRows, dec: totalSts - prevRemoved, relRow: totalRows });
    }

    const rows = [];
    let rem = totalSts;
    for (let i = 0; i < steps.length; i++) {
      rem -= steps[i].dec;
      rows.push({
        key: `curve-${i + 1}-${steps[i].rc}`,
        rc: steps[i].rc,
        action: steps[i].dec > 1 ? t('curveBind', { n: steps[i].dec }) : t('curveDec'),
        needles: `−${totalSts - rem}/${totalSts}`,
        totalSts: rem
      });
    }

    return {
      mode: 'curve',
      totalSts,
      totalRows,
      steps,
      maxSts: totalSts * 2,
      bedRange: `−${totalSts} sts / side · ${totalRows} rows`,
      summary: t('curveSummary', { sts: totalSts, rows: totalRows, steps: steps.length }),
      subtitle: `${totalSts} sts/side · ${totalRows} rows · RC ${startRc}–${startRc + totalRows}`,
      rows
    };
  }

  function renderDiagramSvg(res) {
    const stage = document.getElementById('svg-stage');
    if (!stage) return;
    const isLight = currentTheme === 'light';
    const strokeAccent = isLight ? '#d9487b' : '#f472b6';
    const fillSoft = isLight ? 'rgba(217, 72, 123, 0.14)' : 'rgba(244, 114, 182, 0.14)';
    const textCol = isLight ? '#3d3038' : '#d6c8d2';
    const dimCol = isLight ? '#8a7a85' : '#8d7d88';
    const rulerBg = isLight ? '#eae2e7' : '#251e24';

    const W = 720;
    const H = 220;
    const cx = W / 2;
    const topY = 26;
    const botY = 156;
    const bedY = 178;
    const bedHalfW = 310; // represents 100 needles per side (L100 .. 0 .. R100)

    const parts = [
      `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Garment shaping silhouette and Brother needle bed">`
    ];

    // Brother KH-930 Needle Bed Ruler (L100 .. 0 .. R100)
    parts.push(`<rect x="${cx - bedHalfW}" y="${bedY}" width="${bedHalfW * 2}" height="12" rx="3" fill="${rulerBg}" stroke="${dimCol}" stroke-width="0.8"/>`);
    for (let n = -100; n <= 100; n += 10) {
      const x = cx + (n / 100) * bedHalfW;
      const major = n === 0 || Math.abs(n) % 50 === 0;
      parts.push(`<line x1="${x.toFixed(1)}" y1="${bedY}" x2="${x.toFixed(1)}" y2="${bedY + (major ? 14 : 9)}" stroke="${n === 0 ? strokeAccent : dimCol}" stroke-width="${major ? 1.4 : 0.8}"/>`);
      if (n === 0 || Math.abs(n) % 20 === 0) {
        const lbl = n === 0 ? '0' : (n < 0 ? `L${Math.abs(n)}` : `R${n}`);
        parts.push(`<text x="${x.toFixed(1)}" y="${bedY + 28}" fill="${n === 0 ? strokeAccent : dimCol}" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="middle">${lbl}</text>`);
      }
    }

    // Center axis line
    parts.push(`<line x1="${cx}" y1="${topY - 8}" x2="${cx}" y2="${bedY}" stroke="${dimCol}" stroke-dasharray="3 3" stroke-width="0.9"/>`);

    if (res.mode === 'taper') {
      const scale = bedHalfW / 100;
      const wStart = Math.min(bedHalfW, (res.startSts / 2) * scale);
      const wEnd = Math.min(bedHalfW, (res.endSts / 2) * scale);
      const poly = `${(cx - wStart).toFixed(1)},${botY} ${(cx + wStart).toFixed(1)},${botY} ${(cx + wEnd).toFixed(1)},${topY} ${(cx - wEnd).toFixed(1)},${topY}`;
      parts.push(`<polygon points="${poly}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);
      // Highlight active cast-on range on needle bed
      parts.push(`<rect x="${(cx - Math.max(wStart, wEnd)).toFixed(1)}" y="${bedY + 2}" width="${(Math.max(wStart, wEnd) * 2).toFixed(1)}" height="8" rx="2" fill="${strokeAccent}" opacity="0.45"/>`);
      parts.push(`<text x="${cx}" y="${topY - 8}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">${res.endSts} sts (${formatNeedles(res.endSts)})</text>`);
      parts.push(`<text x="${cx}" y="${botY + 14}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" text-anchor="middle">${res.startSts} sts (${formatNeedles(res.startSts)})</text>`);
      parts.push(`<text x="${cx + Math.max(wStart, wEnd) + 14}" y="${(topY + botY) / 2 + 4}" fill="${dimCol}" font-family="JetBrains Mono, monospace" font-size="11">${res.totalRows} rows</text>`);
    } else if (res.mode === 'shoulder') {
      const boxW = Math.min(bedHalfW * 1.4, Math.max(180, res.shoulderSts * 4.5));
      const x0 = cx - boxW / 2;
      const x1 = cx + boxW / 2;
      const baseTop = topY + 14;
      const dropY = botY - 16;
      // Draw stepped short-row wedge
      const pts = [`${x0},${botY}`, `${x1},${botY}`, `${x1},${baseTop}`];
      let accSts = 0;
      for (let i = 0; i < res.groups.length; i++) {
        const yStep = dropY - ((dropY - baseTop) * (i + 1) / res.groups.length);
        const xLeft = x0 + (accSts / res.shoulderSts) * boxW;
        accSts += res.groups[i];
        const xRight = x0 + (accSts / res.shoulderSts) * boxW;
        parts.push(`<line x1="${xLeft.toFixed(1)}" y1="${yStep.toFixed(1)}" x2="${xRight.toFixed(1)}" y2="${yStep.toFixed(1)}" stroke="${strokeAccent}" stroke-width="1.6" stroke-dasharray="4 2"/>`);
      }
      pts.push(`${x0},${dropY}`);
      parts.push(`<polygon points="${pts.join(' ')}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);
      parts.push(`<text x="${cx}" y="${topY - 4}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">${res.shoulderSts} sts · ${res.passes} short-row turns (H cam)</text>`);
      parts.push(`<text x="${x1 + 12}" y="${(baseTop + dropY) / 2 + 4}" fill="${dimCol}" font-family="JetBrains Mono, monospace" font-size="11">${res.slopeRows} rows</text>`);
    } else {
      // Curved armhole / neckline stepped silhouette
      const boxW = 240;
      const x0 = cx - boxW / 2;
      const x1 = cx + boxW / 2;
      const pts = [`${x0},${botY}`, `${x1},${botY}`, `${x1},${topY}`];
      let removed = 0;
      const stepPoints = [];
      for (const st of res.steps) {
        const y = botY - (st.relRow / Math.max(1, res.totalRows)) * (botY - topY);
        const xPrev = x0 + (removed / res.totalSts) * (boxW * 0.65);
        removed += st.dec;
        const xNext = x0 + (removed / res.totalSts) * (boxW * 0.65);
        stepPoints.push(`${xPrev.toFixed(1)},${y.toFixed(1)}`);
        stepPoints.push(`${xNext.toFixed(1)},${y.toFixed(1)}`);
      }
      const curvePts = [`${x0},${botY}`, ...stepPoints, `${x1},${topY}`, `${x1},${botY}`];
      parts.push(`<polygon points="${curvePts.join(' ')}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);
      parts.push(`<text x="${cx}" y="${topY - 6}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">−${res.totalSts} sts / side over ${res.totalRows} rows</text>`);
    }

    parts.push('</svg>');
    stage.innerHTML = parts.join('');
  }

  function renderScheduleTable(res) {
    const tbody = document.getElementById('rc-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    let doneCount = 0;
    for (const row of res.rows) {
      const isDone = Boolean(checkedMap[row.key]);
      if (isDone) doneCount++;
      const tr = document.createElement('tr');
      if (isDone) tr.classList.add('done');

      const tdChk = document.createElement('td');
      tdChk.className = 'col-check';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = isDone;
      chk.setAttribute('aria-label', `RC ${row.rc}`);
      tdChk.appendChild(chk);

      const tdRc = document.createElement('td');
      tdRc.innerHTML = `<span class="rc-pill">RC ${String(row.rc).padStart(3, '0')}</span>`;

      const tdAct = document.createElement('td');
      tdAct.textContent = row.action;

      const tdNeedles = document.createElement('td');
      tdNeedles.textContent = row.needles;

      const tdTotal = document.createElement('td');
      tdTotal.textContent = String(row.totalSts);

      tr.append(tdChk, tdRc, tdAct, tdNeedles, tdTotal);

      const toggleRow = (checked) => {
        checkedMap[row.key] = checked;
        chk.checked = checked;
        tr.classList.toggle('done', checked);
        saveProgress();
        updateProgressBadge(res);
      };

      chk.addEventListener('change', (e) => {
        e.stopPropagation();
        toggleRow(chk.checked);
      });
      tr.addEventListener('click', (e) => {
        if (e.target === chk) return;
        toggleRow(!chk.checked);
      });

      tbody.appendChild(tr);
    }
    updateProgressBadge(res);
  }

  function updateProgressBadge(res) {
    const badge = document.getElementById('progress-badge');
    if (!badge || !res) return;
    const total = res.rows.length;
    const done = res.rows.filter(r => checkedMap[r.key]).length;
    badge.textContent = `${done} / ${total}`;
  }

  function updateUnitLabels() {
    const isCm = activeUnit === 'cm';
    const set = (sel, key) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = t(key);
    };
    set('.lbl-start-w', isCm ? 'startWidthCm' : 'startWidthSts');
    set('.lbl-end-w', isCm ? 'endWidthCm' : 'endWidthSts');
    set('.lbl-length', isCm ? 'lengthCm' : 'lengthRows');
    set('.lbl-sh-w', isCm ? 'shoulderWidthCm' : 'shoulderWidthSts');
    set('.lbl-sh-drop', isCm ? 'shoulderDropCm' : 'shoulderDropRows');
    set('.lbl-cv-w', isCm ? 'curveWidthCm' : 'curveWidthSts');
    set('.lbl-cv-h', isCm ? 'curveHeightCm' : 'curveHeightRows');
  }

  function recalculate() {
    const g = getGauge();
    document.getElementById('metric-aspect').textContent = `${t('aspectPrefix')}${g.aspect.toFixed(2)}`;
    document.getElementById('metric-max-w').textContent = `${t('maxWidthPrefix')}${g.maxWidthCm.toFixed(1)} cm`;

    let res;
    if (activeMode === 'shoulder') res = computeShoulder(g);
    else if (activeMode === 'curve') res = computeCurve(g);
    else res = computeTaper(g);

    lastResult = res;
    document.getElementById('summary-chip').textContent = res.summary;
    document.getElementById('schedule-subtitle').textContent = res.subtitle;
    document.getElementById('bed-range-note').textContent = res.bedRange;

    const khPill = document.getElementById('kh930-pill');
    const ok = res.maxSts <= KH930_MAX_NEEDLES;
    khPill.classList.toggle('ok', ok);
    khPill.classList.toggle('warn', !ok);
    khPill.textContent = ok ? t('kh930Ok') : `${t('kh930Over')} (${res.maxSts})`;

    renderDiagramSvg(res);
    renderScheduleTable(res);
  }

  function applyTheme(theme) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try { localStorage.setItem('theme', currentTheme); } catch (e) {}
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.innerHTML = currentTheme === 'light' ? SVG_MOON : SVG_SUN;
    if (lastResult) renderDiagramSvg(lastResult);
  }

  function applyLanguage(lang, broadcast = false) {
    currentLang = lang === 'pl' ? 'pl' : 'en';
    document.documentElement.lang = currentLang;
    try { localStorage.setItem('softwear-lang', currentLang); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) langBtn.textContent = currentLang.toUpperCase();
    updateUnitLabels();
    recalculate();
    if (broadcast) {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'lang-change', lang: currentLang }, '*');
        }
      } catch (e) {}
    }
  }

  window.addEventListener('message', (e) => {
    if (!e.data) return;
    if (e.data.type === 'theme-change' && (e.data.theme === 'light' || e.data.theme === 'dark')) {
      applyTheme(e.data.theme);
    } else if (e.data.type === 'lang-change' && (e.data.lang === 'en' || e.data.lang === 'pl')) {
      applyLanguage(e.data.lang, false);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
      applyTheme(e.newValue);
    } else if (e.key === 'softwear-lang' && (e.newValue === 'en' || e.newValue === 'pl')) {
      applyLanguage(e.newValue, false);
    }
  });

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.querySelector('.toast-message').textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function buildPlainTextSchedule() {
    if (!lastResult) return '';
    const g = getGauge();
    const lines = [
      `Brother KH-930 / KR-850 Garment Shaping Schedule (${lastResult.mode.toUpperCase()})`,
      `Gauge: ${g.sts10} sts x ${g.rows10} rows / 10cm (Aspect ${g.aspect.toFixed(2)})`,
      `Summary: ${lastResult.subtitle}`,
      ''
    ];
    for (const r of lastResult.rows) {
      const mark = checkedMap[r.key] ? '[x]' : '[ ]';
      lines.push(`${mark} RC ${String(r.rc).padStart(3, '0')} | ${r.action} | ${r.needles} | ${r.totalSts} sts`);
    }
    return lines.join('\n');
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    applyTheme(currentTheme);

    let savedLang = 'en';
    try {
      const stored = localStorage.getItem('softwear-lang');
      if (stored === 'en' || stored === 'pl') savedLang = stored;
    } catch (e) {}

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) themeBtn.addEventListener('click', () => applyTheme(currentTheme === 'light' ? 'dark' : 'light'));
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) langBtn.addEventListener('click', () => applyLanguage(currentLang === 'pl' ? 'en' : 'pl', true));

    // Unit switcher (converts values proportionally when switching between cm and sts/rows)
    document.querySelectorAll('.unit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextUnit = btn.getAttribute('data-unit');
        if (nextUnit === activeUnit) return;
        const g = getGauge();
        const convert = (id, factor) => {
          const el = document.getElementById(id);
          if (!el) return;
          const v = parseFloat(el.value) || 0;
          el.value = nextUnit === 'sts' ? String(Math.max(2, Math.round(v * factor))) : String(Math.max(0.5, Math.round((v / factor) * 2) / 2));
        };
        convert('taper-start', g.stsPerCm);
        convert('taper-end', g.stsPerCm);
        convert('taper-length', g.rowsPerCm);
        convert('shoulder-width', g.stsPerCm);
        convert('shoulder-drop', g.rowsPerCm);
        convert('curve-width', g.stsPerCm);
        convert('curve-height', g.rowsPerCm);

        activeUnit = nextUnit;
        document.querySelectorAll('.unit-btn').forEach(b => b.classList.toggle('active', b === btn));
        updateUnitLabels();
        recalculate();
      });
    });

    // Mode tabs
    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeMode = btn.getAttribute('data-mode');
        document.querySelectorAll('.mode-tab').forEach(b => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        document.querySelectorAll('.mode-panel').forEach(panel => {
          panel.classList.toggle('hidden', panel.id !== `panel-${activeMode}`);
        });
        recalculate();
      });
    });

    // All numeric & checkbox inputs trigger instant recalculation
    [
      'gauge-sts', 'gauge-rows',
      'taper-start', 'taper-end', 'taper-length', 'taper-start-rc',
      'shoulder-width', 'shoulder-drop', 'shoulder-start-rc',
      'curve-width', 'curve-height', 'curve-start-rc'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', recalculate);
    });
    document.getElementById('taper-both-sides').addEventListener('change', recalculate);

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (!lastResult) return;
      for (const r of lastResult.rows) delete checkedMap[r.key];
      saveProgress();
      renderScheduleTable(lastResult);
    });

    document.getElementById('btn-copy-schedule').addEventListener('click', () => {
      const text = buildPlainTextSchedule();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(t('toastCopied'))).catch(() => showToast(t('toastCopied')));
      } else {
        showToast(t('toastCopied'));
      }
    });

    document.getElementById('btn-print-schedule').addEventListener('click', () => window.print());

    applyLanguage(savedLang, false);
  });
})();
