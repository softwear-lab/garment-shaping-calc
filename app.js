/* ==========================================================================
   Garment Shaping Calculator — Brother KH-930 / KR-850
   Faithful web port of softwear-lab/machine-knitting-workspace/tools/garment_shaping.py
   ========================================================================== */

(function () {
  'use strict';

  const KH930_MAX_NEEDLES = 200;
  const PROGRESS_STORAGE_KEY = 'softwear-shaping-progress-v1';
  const YARN_WEIGHTS = {
    lace:            { sts10: 36, rows10: 50, cuffT: 'T2', mainT: 'T3', eon: false },
    light_fingering: { sts10: 32, rows10: 44, cuffT: 'T3', mainT: 'T5', eon: false },
    fingering:       { sts10: 28, rows10: 38, cuffT: 'T4', mainT: 'T6', eon: false },
    sport:           { sts10: 25, rows10: 34, cuffT: 'T5', mainT: 'T8', eon: false },
    dk:              { sts10: 22, rows10: 30, cuffT: 'T6', mainT: 'T9', eon: false },
    worsted:         { sts10: 17, rows10: 24, cuffT: 'T7', mainT: 'T9', eon: true }
  };

  const I18N = {
    en: {
      gaugeHeading: 'Swatch Gauge (10×10 cm)',
      yarnWeight: 'Yarn weight',
      yarnLace: 'Lace / 2-ply (36×50 · T3)',
      yarnLightFingering: 'Light Fingering / 3-ply (32×44 · T5)',
      yarnFingering: 'Fingering / 4-ply (28×38 · T6)',
      yarnSport: 'Sport / 5-ply (25×34 · T8)',
      yarnDk: 'DK / 8-ply (22×30 · T9)',
      yarnWorsted: 'Worsted · EON (17×24 · T9)',
      yarnCustom: 'Custom swatch',
      metricTension: 'Dial {mainT} (cuff {cuffT})',
      metricTensionEon: 'Dial {mainT} · EON (cuff {cuffT})',
      metricTensionCustom: 'Custom swatch',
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
      exportOptions: 'Export options',
      exportMd: 'Notes .MD',
      exportCsv: 'Table .CSV',
      exportSvg: 'Diagram .SVG',
      copySchedule: 'Copy Schedule',
      printSheet: 'Print',
      help: 'Help',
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
      toastDownloaded: 'Downloaded ',
      shoulderSummary: '{sts} sts · {rows} rows ({turns} turns)',
      curveSummary: '{sts} sts/side · {rows} rows ({steps} steps)',
      tipGauge: 'Measure a washed/blocked tension swatch over 10×10 cm. Used to convert cm measurements into Brother needle counts & rows.',
      tipBothSides: 'Increases/decreases 1 stitch at both left & right edges on each shaping row (2 sts/row). Uncheck for one-sided V-neck halves.',
      tipHoldCam: 'Set Brother carriage cam lever to H (Hold). Every 2 rows, push the next group of needles to E on the side opposite the carriage and wrap the first held needle.',
      tipCurve: 'Quarter-ellipse shaping for one side of an armhole or half-neckline: initial ~30% base bind-off followed by smooth 2-row decreases.',
      helpTitle: 'Garment Shaping Calculator — Help',
      helpTabGuide: 'Guide',
      helpTabTips: 'Shortcuts & Tips',
      helpS1Title: 'Enter Your Swatch Gauge',
      helpS1Body: 'Input <strong>Sts / 10cm</strong> and <strong>Rows / 10cm</strong> from a blocked tension swatch. Toggle between <code>cm</code> and <code>sts</code> units at any time — values convert automatically.',
      helpS2Title: 'Choose Shaping Mode',
      helpS2Body: 'Pick <strong>Taper</strong> (sleeves, waist, raglan, V-neck), <strong>Shoulder</strong> (Brother short-row Holding <code>H</code> cam), <strong>Curve</strong> (stepped armhole / half-neckline), or <strong>Sock</strong> (complete simple flat sock with short-row heel & toe by EU size).',
      helpS3Title: 'Track Rows at the Machine',
      helpS3Body: 'Click any row in the <strong>Brother Row Counter (RC) Schedule</strong> to check it off as you knit. Checkmarks auto-save locally in your browser.',
      helpS4Title: 'Copy, Print, or Export Notes',
      helpS4Body: 'Use <strong>Copy Schedule</strong> or <strong>Print</strong> for a clean workshop sheet, or expand <strong>Export options</strong> to download <strong>Notes .MD</strong>, <strong>Table .CSV</strong>, or the <strong>Diagram .SVG</strong>.',
      helpShortcutsHeading: 'Keyboard Shortcuts',
      scHelp: 'Open or close this Help modal',
      scEsc: 'Close Help modal',
      scModes: 'Switch between Sock, Hood, Taper, Shoulder & Curve tabs',
      helpMachineHeading: 'Brother KH-930 / KR-850 Tips',
      tipMachine1: '<strong>Centered Needle Bed:</strong> Needles are listed symmetrically around <code>0</code> (e.g. <code>L31–0–R31</code>) so piece tension stays balanced across the KH-930 200-needle bed.',
      tipMachine2: '<strong>Short-Row Wrapping:</strong> On Holding (<code>H</code>) cam turns, always bring needles to <code>E</code> on the side <em>opposite</em> the carriage and wrap the yarn under the first held needle to avoid holes.',
      tipMachine3: '<strong>Full-Fashioned Decreases:</strong> Transfer 2–3 edge stitches inward with a multi-prong tool for neat selvedge seams.',
      helpFaqHeading: 'Troubleshooting',
      faq1: '<strong>Steep taper note:</strong> If shaping requires &gt;1 stitch per row on an edge, switch to the <strong>Curve</strong> tab for stepped bind-offs instead of single-stitch transfers.',
      faq2: '<strong>Over 200 needles warning:</strong> Your piece exceeds the KH-930 bed width — knit in two panels or use a slightly finer tension dial.',
      tabSock: 'Sock',
      sockInputs: 'Sock Shaping (KH-930 / KR-850)',
      tipSock: 'Choose Single bed (flat, one side seam) or Double bed (tubular KH-930 + KR-850, seamless), cuff-down, toe-up, or tube with afterthought heel. Sock inputs are always in cm.',
      sockBed: 'Bed setup',
      sockBedSingle: 'Single bed (flat)',
      sockBedDouble: 'Double bed (KH+KR)',
      sockSize: 'EU shoe size',
      sockCustom: 'Custom',
      sockFootLen: 'Foot length (cm)',
      sockFootCirc: 'Foot circumference (cm)',
      sockEase: 'Negative ease (%)',
      sockLeg: 'Leg incl. cuff (cm)',
      sockCuff: 'Cuff height (cm)',
      sockHeelSide: 'Heel on (toe opposite)',
      sockLeft: 'Left half (L)',
      sockRight: 'Right half (R)',
      sockSummary: '{n} sts · hold {k}/side → {c} centre · RC {total}',
      sockSubtitle: 'Cuff {cuff} · leg {leg} · heel {heel} · foot {foot} · toe {toe} rows',
      secCaston: 'Cast-on',
      secCuff: 'Cuff',
      secLeg: 'Leg',
      secHeel: 'Heel',
      secFoot: 'Foot',
      secToe: 'Toe',
      secFinish: 'Finish',
      edgeLeft: 'left',
      edgeRight: 'right',
      sCaston: 'Waste-yarn cast-on on every other needle (1×1) across {bed} ({half} needles in B), ~8 rows waste yarn + ravel cord; carriage on the right',
      sKnit: 'Main yarn, {t}: knit {rows} rows',
      sKnitCuff: 'Main yarn, {t}: knit {rows} rows — MARKER: mark 1st cuff row (cuff start) to hang hem later',
      sHem: 'Mock-rib hem (cuff end): bring empty needles to B, hang bars of marked 1st cuff row on them; mark side edge for seam alignment; set {mainT}',
      sHoldHalf: 'Holding cam lever H; push opposite half {needles} to E',
      sReleaseHalf: 'Push held half {needles} from E back to B',
      sHold: 'Bring {needle} ({edge} edge) to E, knit 1 row',
      sReturn2: 'Push {needle} + {partner} to D, knit 1 row, put {partner} back to E',
      sReturn1: 'Push {needle} to D, knit 1 row',
      sWaste: 'Held needles to D, cam lever N; knit {rows} rows waste yarn on all {n} needles, release',
      sGraft: 'Kitchener-graft the toe under the foot: {needles}',
      sSeam: 'Mattress-stitch the side seam toe → cuff (align cuff marker); unpick cuff waste yarn',
      sockStartFrom: 'Method',
      sockFromCuff: 'Cuff down',
      sockFromToe: 'Toe up',
      sockFromTube: 'Tube + afterthought heel',
      sCastonAll: 'Waste-yarn cast-on across all {n} needles ({bed}), ~8 rows waste yarn + ravel cord; carriage on the right',
      sTopHem: 'Folded cuff hem (cuff end): hang loops of marked 1st {cuffT} row onto the needles, knit 1 loose row (T10) & latch bind-off',
      sGraftStart: 'Remove starting ravel cord/waste yarn & Kitchener-graft the toe under the foot: {needles}',
      sSeamSimple: 'Mattress-stitch the side seam toe → cuff (align cuff marker); weave in ends',
      sCastonDbToe: 'Tubular waste-yarn cast-on (KH+KR {needles}, H pitch, {n} sts total): ~8 passes waste yarn + ravel cord; carriage on the right',
      sKnitDb: 'Tubular main yarn, {t}: knit {rows} passes ({rounds} rounds)',
      sKnitDbCuff: 'Tubular cuff ({t}): knit {rows} passes ({rounds} rounds) — MARKER: mark 1st {cuffT} round (cuff start) to hang hem later',
      sHemDb: 'Folded tubular hem (cuff end): fold cuff, hang marked 1st {cuffT} round loops onto KH & KR ({needles}), remove waste yarn; set {mainT} (seamless)',
      sTophemDb: 'Folded tubular hem (cuff end): fold cuff, hang marked 1st {cuffT} round loops onto KH & KR ({needles}), knit 1 loose round (T10) & latch bind-off (seamless)',
      sHoldHalfDb: 'Set {otherBed} to slip both ways (holds {needles}); set {bed} cam to H for short rows',
      sReleaseHalfDb: 'Re-engage tubular knitting on KH+KR (cancel H, restore circular cams) → all {n} sts in work',
      sLifeline: 'Afterthought heel marker: set KR to slip, knit 2 passes on {needles} with contrasting waste yarn / ravel cord; resume main yarn',
      sWasteDb: 'Cancel H, knit {rows} circular passes waste yarn on KH+KR ({n} sts) & release',
      sDecToeDb: 'Decrease 1 st at both edges of KH & KR (−4 sts → {needles}, outer needles to A); knit {rows} tubular passes (2 rounds)',
      sIncToeDb: 'Increase 1 st at both edges of KH & KR (+4 sts → {needles}, bring outer needles to B & e-wrap/pick up bar); knit {rows} tubular passes (2 rounds)',
      sAfterthoughtHeel: 'Afterthought heel: pick up loops above & below waste-yarn lifeline on {needles}, remove lifeline, knit short-row heel cup (or decrease in round & graft)',
      glossaryLabel: 'Glossary',
      glossaryTitle: 'Glossary & Controls',
      tabHood: 'Hood',
      hoodInputs: 'Hood / Balaclava (KH-930)',
      tipHood: 'Single-bed Brother KH-930 balaclava: Side-to-side (H cam), Face-to-back (heel-turn crown), 2-piece hinged (gaiter + hood), or 3-panel bonnet. Hood inputs are always in cm.',
      hoodMethod: 'Method',
      hoodSideToSide: 'Side-to-side (H cam)',
      hoodFaceToBack: 'Face-to-back (heel-turn crown)',
      hoodHinged: '2-piece hinged (gaiter + hood)',
      hoodThreePanel: '3-panel bonnet (center strip)',
      hoodSize: 'Head size',
      hoodCustom: 'Custom',
      hoodEase: 'Negative ease (%)',
      hoodHeadCirc: 'Head circ. (cm)',
      hoodHeadHeight: 'Head height (cm)',
      hoodNeck: 'Neck / collar (cm)',
      hoodFace: 'Face opening (cm)',
      hoodSummary: '{n} sts · {bed} · RC {total}',
      hoodSubtitleSideToSide: 'Cheek {side} · crown wedge {wedge} ×2 · front {front} rows',
      hoodSubtitleFaceToBack: 'Face hem {hem} · back {back} · crown turn {crown} · neck {neck} rows',
      hoodSubtitleHinged: 'Gaiter {gaiter} ({gBed}) + hood {hood} ({bed}) rows',
      hoodSubtitleThreePanel: 'Center strip {strip} ({stripBed}) + 2× cheek {cheek} ({sideBed})',
      hSecCaston: 'Cast-on',
      hSecFaceHem: 'Face hem',
      hSecHoodBack: 'Hood back',
      hSecCrownTurn: 'Crown turn',
      hSecNeck: 'Neck',
      hSecGaiter: 'Gaiter',
      hSecHoodCap: 'Hood cap',
      hSecCenterStrip: 'Center strip',
      hSecSidePanels: 'Cheeks ×2',
      hSecFinish: 'Finish',
      hSecSide1: 'Cheek L',
      hSecCrown1: 'Crown L',
      hSecFaceEdge: 'Face edge',
      hSecCrown2: 'Crown R',
      hSecSide2: 'Cheek R',
      hCastonSide: 'Cast on {n} sts ({needles}, L=neck / R=crown) with waste yarn + ravel cord',
      hCastonFace: 'Cast on {n} sts ({needles}) with waste yarn + ravel cord for face opening',
      hFaceHem: 'Folded mock-rib hem (T4): knit {rows} passes — MARKER: mark 1st row',
      hHangHem: 'Fold hem, hang marked 1st-row loops onto {needles}; set main tension',
      hPlain: 'Knit {rows} passes plain stockinette ({needles})',
      hHoldCrown: 'H cam: push {needle} (crown edge) to E, knit 2 passes & wrap',
      hReturnCrown: 'H cam: return {needle} to D (crown edge), knit 2 passes',
      hHoldTurn: 'H cam: push {needle} ({edge}) to E, knit 1 pass & wrap',
      hReturnTurn: 'H cam: return {needle} ({edge}) to D, knit 1 pass',
      hFaceFront: 'Knit {rows} passes across front face opening ({needles})',
      hWasteSeam: 'Knit {rows} rows waste yarn ({needles}), remove; mattress-stitch center-back seam',
      hWasteNeck: 'Knit {rows} rows waste yarn ({needles}), remove; seam neck/chin edge',
      hCastonGaiter: 'Piece 1 (Neck gaiter): cast on {n} sts ({needles}) with waste yarn + ravel cord',
      hWasteGaiter: 'Knit {rows} rows waste yarn ({needles}), remove; mattress-stitch gaiter back seam',
      hCastonHoodCap: 'Piece 2 (Hood cap, reset RC 000): cast on {n} sts ({needles})',
      hWasteHinged: 'Knit {rows} rows waste yarn ({needles}), remove; seam back & attach to gaiter',
      hCastonStrip: 'Panel 1 (Center strip): cast on {n} sts ({needles}) with waste yarn',
      hWasteStrip: 'Knit {rows} rows waste yarn ({needles}), remove center strip',
      hCastonCheek: 'Panels 2 & 3 (Cheeks ×2, reset RC 000): cast on {n} sts ({needles})',
      hWasteCheek: 'Knit {rows} rows waste yarn ({needles}), remove; repeat 2nd cheek, seam to center strip'
    },
    pl: {
      gaugeHeading: 'Próbka Ściegu (10×10 cm)',
      yarnWeight: 'Grubość włóczki',
      yarnLace: 'Lace / 2-nitkowa (36×50 · T3)',
      yarnLightFingering: 'Light Fingering / 3-nitkowa (32×44 · T5)',
      yarnFingering: 'Fingering / 4-nitkowa (28×38 · T6)',
      yarnSport: 'Sport / 5-nitkowa (25×34 · T8)',
      yarnDk: 'DK / 8-nitkowa (22×30 · T9)',
      yarnWorsted: 'Worsted · co 2. igła (17×24 · T9)',
      yarnCustom: 'Własna próbka',
      metricTension: 'Gęstość {mainT} (mankiet {cuffT})',
      metricTensionEon: 'Gęstość {mainT} · co 2. igła (mankiet {cuffT})',
      metricTensionCustom: 'Własna próbka',
      unitSts: 'ocz.',
      stsPer10: 'Oczka / 10cm',
      rowsPer10: 'Rzędy / 10cm',
      modeHeading: 'Tryb Modelowania',
      tabTaper: 'Skos',
      tabShoulder: 'Ramię',
      tabCurve: 'Pacha',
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
      exportOptions: 'Opcje eksportu',
      exportMd: 'Notatki .MD',
      exportCsv: 'Tabela .CSV',
      exportSvg: 'Schemat .SVG',
      copySchedule: 'Kopiuj Harmonogram',
      printSheet: 'Drukuj',
      help: 'Pomoc',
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
      toastDownloaded: 'Pobrano ',
      shoulderSummary: '{sts} ocz. · {rows} rz. ({turns} skróceń)',
      curveSummary: '{sts} ocz./str. · {rows} rz. ({steps} kroków)',
      tipGauge: 'Zmierz wypraną i zblokowaną próbkę 10×10 cm. Służy do przeliczania wymiarów cm na igły i rzędy Brother.',
      tipBothSides: 'Dodaje/odejmuje po 1 oczku na lewej i prawej krawędzi w każdym rzędzie modelowania (2 ocz./rz.). Odznacz dla połówki dekoltu V.',
      tipHoldCam: 'Ustaw dźwignię sanek Brother na H (Hold). Co 2 rzędy wysuwaj kolejną grupę igieł do pozycji E po stronie przeciwnej do sanek i owijaj pierwszą igłę.',
      tipCurve: 'Ćwierć-elipsa dla jednej strony podkroju pachy lub dekoltu: początkowe zamknięcie ~30% podstawy, a potem płynne ujmowanie co 2 rzędy.',
      helpTitle: 'Kalkulator Wykrojów — Pomoc',
      helpTabGuide: 'Instrukcja',
      helpTabTips: 'Skróty i Wskazówki',
      helpS1Title: 'Podaj Próbkę Ściegu',
      helpS1Body: 'Wpisz <strong>Oczka / 10cm</strong> i <strong>Rzędy / 10cm</strong> z zblokowanej próbki. Możesz w każdej chwili przełączać jednostki <code>cm</code> / <code>ocz.</code>.',
      helpS2Title: 'Wybierz Tryb Modelowania',
      helpS2Body: 'Wybierz <strong>Skos / Rękaw</strong> (rękawy, talia, reglan), <strong>Ramię</strong> (rzędy skrócone <code>H</code>) <strong>Pacha / Dekolt</strong> (łuk podkroju) lub <strong>Skarpeta</strong> (cała prosta skarpeta z piętą i palcami z rzędów skróconych wg rozmiaru EU).',
      helpS3Title: 'Odznaczaj Rzędy przy Maszynie',
      helpS3Body: 'Kliknij dowolny wiersz w <strong>Harmonogramie RC</strong>, aby go odhaczyć podczas dziania. Postęp zapisuje się automatycznie lokalnie.',
      helpS4Title: 'Kopiuj, Drukuj lub Eksportuj',
      helpS4Body: 'Użyj <strong>Kopiuj Harmonogram</strong> lub <strong>Drukuj</strong>, albo rozwiń <strong>Opcje eksportu</strong>, aby pobrać <strong>Notatki .MD</strong>, <strong>Tabelę .CSV</strong> lub <strong>Schemat .SVG</strong>.',
      helpShortcutsHeading: 'Skróty Klawiszowe',
      scHelp: 'Otwórz lub zamknij okno Pomocy',
      scEsc: 'Zamknij okno Pomocy',
      scModes: 'Przełączaj zakładki Skarpeta / Kaptur / Skos / Ramię / Pacha',
      helpMachineHeading: 'Wskazówki Brother KH-930 / KR-850',
      tipMachine1: '<strong>Wyśrodkowanie na łożu:</strong> Igły są liczone symetrycznie wokół <code>0</code> (np. <code>L31–0–R31</code>), co zapewnia równe obciążenie łoża KH-930.',
      tipMachine2: '<strong>Owijanie w rzędach skróconych:</strong> Na pozycji <code>H</code> zawsze wysuwaj igły do <code>E</code> po stronie przeciwnej do sanek i owijaj pierwszą igłę, aby uniknąć dziurek.',
      tipMachine3: '<strong>Zamykanie ozdobne:</strong> Przenoś 2–3 skrajne oczka do środka wielooczkowym przenośnikiem dla estetycznych szwów.',
      helpFaqHeading: 'Rozwiązywanie Problemów',
      faq1: '<strong>Ostry skos:</strong> Gdy modelowanie wymaga &gt;1 oczka na rząd po jednej stronie, przełącz na zakładkę <strong>Pacha / Dekolt</strong>.',
      faq2: '<strong>Ponad 200 igieł:</strong> Szerokość przekracza łoże KH-930 — podziel element na dwie części lub użyj ciaśniejszej gęstości.',
      tabSock: 'Skarpeta',
      sockInputs: 'Modelowanie Skarpety (KH-930 / KR-850)',
      tipSock: 'Wybierz Jedno łoże (dziana płasko, jeden szew boczny) lub Dwa łoża (na okrągło KH-930 + KR-850, bez szwu), od mankietu, od palców lub tuba z piętą afterthought. Wymiary zawsze w cm.',
      sockBed: 'Układ łóż',
      sockBedSingle: 'Jedno łoże (płasko)',
      sockBedDouble: 'Dwa łoża (KH+KR)',
      sockSize: 'Rozmiar buta EU',
      sockCustom: 'Własny',
      sockFootLen: 'Długość stopy (cm)',
      sockFootCirc: 'Obwód stopy (cm)',
      sockEase: 'Luz ujemny (%)',
      sockLeg: 'Cholewka z mankietem (cm)',
      sockCuff: 'Wysokość mankietu (cm)',
      sockHeelSide: 'Pięta na (palce po drugiej str.)',
      sockLeft: 'Lewa strona (L)',
      sockRight: 'Prawa strona (R)',
      sockSummary: '{n} ocz. · {k}/str. w E → {c} w środku · RC {total}',
      sockSubtitle: 'Mankiet {cuff} · cholewka {leg} · pięta {heel} · stopa {foot} · palce {toe} rz.',
      secCaston: 'Nabieranie',
      secCuff: 'Mankiet',
      secLeg: 'Cholewka',
      secHeel: 'Pięta',
      secFoot: 'Stopa',
      secToe: 'Palce',
      secFinish: 'Wykończenie',
      edgeLeft: 'lewa',
      edgeRight: 'prawa',
      sCaston: 'Nabierz włóczką pomocniczą co drugą igłę (1×1) na {bed} ({half} igieł w B), ~8 rz. pomocniczą + nitka do prucia; sanki po prawej',
      sKnit: 'Włóczka główna, {t}: przerób {rows} rz.',
      sKnitCuff: 'Włóczka główna, {t}: przerób {rows} rz. — ZNACZNIK: zaznacz 1. rząd mankietu (początek), by później zawiesić lamówkę',
      sHem: 'Lamówka (koniec mankietu): puste igły do B, zawieś poprzeczki zaznaczonego 1. rzędu; zaznacz brzeg do zszywania; ustaw {mainT}',
      sHoldHalf: 'Dźwignia H; drugą połowę {needles} wysuń do E',
      sReleaseHalf: 'Wstrzymane igły {needles} przesuń z E z powrotem do B',
      sHold: 'Wysuń {needle} (krawędź {edge}) do E, przerób 1 rz.',
      sReturn2: 'Przesuń {needle} + {partner} do D, przerób 1 rz., wysuń {partner} z powrotem do E',
      sReturn1: 'Przesuń {needle} do D, przerób 1 rz.',
      sWaste: 'Wstrzymane igły do D, dźwignia N; przerób {rows} rz. włóczką pomocniczą na wszystkich {n} igłach i zdejmij',
      sGraft: 'Zszyj palce ściegiem Kitchener pod stopą: {needles}',
      sSeam: 'Zszyj szew boczny ściegiem materacowym od palców do mankietu (wyrównaj znacznik mankietu); wypruj włóczkę pomocniczą',
      sockStartFrom: 'Metoda',
      sockFromCuff: 'Od mankietu',
      sockFromToe: 'Od palców',
      sockFromTube: 'Tuba + pięta afterthought',
      sCastonAll: 'Nabierz włóczką pomocniczą wszystkie {n} igły ({bed}), ~8 rz. pomocniczą + nitka do prucia; sanki po prawej',
      sTopHem: 'Podwinięty mankiet (koniec mankietu): zawieś oczka zaznaczonego 1. rzędu {cuffT} na igły, przerób 1 luźny rząd (T10) i zamknij szydełkiem',
      sGraftStart: 'Wyciągnij nitkę początkową / włóczkę pomocniczą i zszyj palce ściegiem Kitchener pod stopą: {needles}',
      sSeamSimple: 'Zszyj szew boczny ściegiem materacowym od palców do mankietu (wyrównaj znacznik mankietu); schowaj nitki',
      sCastonDbToe: 'Okrągłe nabieranie włóczką pomocniczą (KH+KR {needles}, podział H, {n} ocz.): ~8 przejść pomocniczej + nitka do prucia; sanki po prawej',
      sKnitDb: 'Dzianie okrągłe, {t}: przerób {rows} przejść ({rounds} okrążeń)',
      sKnitDbCuff: 'Mankiet okrągły ({t}): przerób {rows} przejść ({rounds} okr.) — ZNACZNIK: zaznacz 1. okr. {cuffT} (początek), by zawiesić lamówkę',
      sHemDb: 'Podwinięty mankiet okrągły (koniec): złóż mankiet, zawieś oczka 1. okr. {cuffT} na KH i KR ({needles}), wypruj nitkę; ustaw {mainT} (bez szwu)',
      sTophemDb: 'Podwinięty mankiet okrągły (koniec): złóż mankiet, zawieś oczka 1. okr. {cuffT} na KH i KR ({needles}), 1 luźne okr. (T10) i zamknij (bez szwu)',
      sHoldHalfDb: 'Ustaw {otherBed} na omijanie w obie strony (trzyma {needles}); ustaw {bed} na H do rzędów skróconych',
      sReleaseHalfDb: 'Przywróć dzianie okrągłe KH+KR (wyłącz H, ustaw krzywki okrągłe) → wszystkie {n} ocz. w pracy',
      sLifeline: 'Znacznik pięty afterthought: KR na omijanie, przerób 2 przejścia na {needles} kontrastową włóczką / nitką do prucia; wróć do włóczki głównej',
      sWasteDb: 'Wyłącz H, przerób {rows} przejść okrągłych włóczką pomocniczą na KH+KR ({n} ocz.) i zdejmij',
      sDecToeDb: 'Odejmij po 1 oczku po obu stronach KH i KR (−4 ocz. → {needles}, puste igły do A); przerób {rows} przejścia okrągłe (2 okr.)',
      sIncToeDb: 'Dodaj po 1 oczku po obu stronach KH i KR (+4 ocz. → {needles}, wysuń skrajne igły do B i nawiń); przerób {rows} przejścia okrągłe (2 okr.)',
      sAfterthoughtHeel: 'Pięta afterthought: nabierz oczka nad i pod kontrastową nitką na {needles}, wyprój nitkę i wydziergaj piętę rzędami skróconymi (lub zamknij na okrągło)',
      glossaryLabel: 'Słownik',
      glossaryTitle: 'Słownik i Przyciski',
      tabHood: 'Kaptur',
      hoodInputs: 'Kaptur / Kominiarka (KH-930)',
      tipHood: 'Kominiarka jednołożowa Brother KH-930: Bok-do-boku (krzywka H), Od twarzy do tyłu (pięta na czubku), 2-częściowa z kominem lub 3-panelowa. Wymiary w cm.',
      hoodMethod: 'Metoda',
      hoodSideToSide: 'Bok-do-boku (krzywka H)',
      hoodFaceToBack: 'Od twarzy do tyłu (czubek H)',
      hoodHinged: '2-częściowa (komin + kaptur)',
      hoodThreePanel: '3-panelowa (środkowy pas)',
      hoodSize: 'Rozmiar głowy',
      hoodCustom: 'Własny',
      hoodEase: 'Luz ujemny (%)',
      hoodHeadCirc: 'Obwód głowy (cm)',
      hoodHeadHeight: 'Wysokość głowy (cm)',
      hoodNeck: 'Szyja / kołnierz (cm)',
      hoodFace: 'Otwór twarzy (cm)',
      hoodSummary: '{n} ocz. · {bed} · RC {total}',
      hoodSubtitleSideToSide: 'Policzek {side} · klin czubka {wedge} ×2 · przód {front} rz.',
      hoodSubtitleFaceToBack: 'Lamówka {hem} · tył {back} · czubek H {crown} · szyja {neck} rz.',
      hoodSubtitleHinged: 'Komin {gaiter} ({gBed}) + kaptur {hood} ({bed}) rz.',
      hoodSubtitleThreePanel: 'Środkowy pas {strip} ({stripBed}) + 2× policzek {cheek} ({sideBed})',
      hSecCaston: 'Nabieranie',
      hSecFaceHem: 'Lamówka',
      hSecHoodBack: 'Tył kaptura',
      hSecCrownTurn: 'Czubek H',
      hSecNeck: 'Szyja',
      hSecGaiter: 'Komin',
      hSecHoodCap: 'Kaptur',
      hSecCenterStrip: 'Pas środkowy',
      hSecSidePanels: 'Policzki ×2',
      hSecFinish: 'Wykończenie',
      hSecSide1: 'Policzek L',
      hSecCrown1: 'Czubek L',
      hSecFaceEdge: 'Krawędź tw.',
      hSecCrown2: 'Czubek P',
      hSecSide2: 'Policzek P',
      hCastonSide: 'Nabierz {n} ocz. ({needles}, L=szyja / R=czubek) włóczką pomocniczą + nitką do prucia',
      hCastonFace: 'Nabierz {n} ocz. ({needles}) włóczką pomocniczą + nitką do prucia na otwór twarzy',
      hFaceHem: 'Podwinięty fałszywy ściągacz (T4): przerób {rows} przejść — ZNACZNIK: 1. rząd',
      hHangHem: 'Złóż lamówkę, zawieś oczka 1. rzędu na {needles}; ustaw główne naprężenie',
      hPlain: 'Przerób {rows} przejść ściegiem gładkim ({needles})',
      hHoldCrown: 'Krzywka H: wysuń {needle} (czubek) do E, przerób 2 przejścia i owiń',
      hReturnCrown: 'Krzywka H: przywróć {needle} do D (czubek), przerób 2 przejścia',
      hHoldTurn: 'Krzywka H: wysuń {needle} ({edge}) do E, przerób 1 przejście i owiń',
      hReturnTurn: 'Krzywka H: przywróć {needle} ({edge}) do D, przerób 1 przejście',
      hFaceFront: 'Przerób {rows} przejść wzdłuż przedniego otworu twarzy ({needles})',
      hWasteSeam: 'Przerób {rows} rz. włóczką pomocniczą ({needles}), zdejmij; zszyj szew z tyłu',
      hWasteNeck: 'Przerób {rows} rz. włóczką pomocniczą ({needles}), zdejmij; zszyj brzeg szyi',
      hCastonGaiter: 'Część 1 (Komin): nabierz {n} ocz. ({needles}) włóczką pomocniczą + nitką do prucia',
      hWasteGaiter: 'Przerób {rows} rz. włóczką pomocniczą ({needles}), zdejmij; zszyj szew z tyłu komina',
      hCastonHoodCap: 'Część 2 (Kaptur, wyzeruj RC 000): nabierz {n} ocz. ({needles})',
      hWasteHinged: 'Przerób {rows} rz. włóczką pomocniczą ({needles}), zdejmij; zszyj tył i przyszyj do komina',
      hCastonStrip: 'Panel 1 (Środkowy pas): nabierz {n} ocz. ({needles}) włóczką pomocniczą',
      hWasteStrip: 'Przerób {rows} rz. włóczką pomocniczą ({needles}), zdejmij środkowy pas',
      hCastonCheek: 'Panele 2 i 3 (Policzki ×2, wyzeruj RC 000): nabierz {n} ocz. ({needles})',
      hWasteCheek: 'Przerób {rows} rz. włóczką pomocniczą ({needles}), zdejmij; powtórz 2. policzek, zszyj z pasem'
    }
  };

  let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  let currentLang = 'en';
  let activeUnit = 'cm';
  let activeMode = 'sock';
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
    const yarnEl = document.getElementById('gauge-yarn-weight');
    const yarnWeight = yarnEl ? yarnEl.value : 'fingering';
    const preset = YARN_WEIGHTS[yarnWeight] || null;
    const sts10 = Math.max(1, parseFloat(document.getElementById('gauge-sts').value) || 28);
    const rows10 = Math.max(1, parseFloat(document.getElementById('gauge-rows').value) || 38);
    const stsPerCm = sts10 / 10;
    const rowsPerCm = rows10 / 10;
    const aspect = rowsPerCm / stsPerCm;
    const maxWidthCm = KH930_MAX_NEEDLES / stsPerCm;
    const cuffT = preset ? preset.cuffT : 'T4';
    const mainT = preset ? preset.mainT : 'T6';
    const eon = preset ? preset.eon : false;
    return { sts10, rows10, stsPerCm, rowsPerCm, aspect, maxWidthCm, yarnWeight, cuffT, mainT, eon };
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

  function sockSectionLabel(sec) {
    const map = {
      'cast-on': 'secCaston',
      cuff: 'secCuff',
      leg: 'secLeg',
      heel: 'secHeel',
      foot: 'secFoot',
      toe: 'secToe',
      finish: 'secFinish'
    };
    return t(map[sec] || sec);
  }

  function formatSockStep(s, plan, g) {
    const cuffT = (g && g.cuffT) || 'T4';
    const mainT = (g && g.mainT) || 'T6';
    const stepT = s.tension === 'T4' ? cuffT : (s.tension === 'T6' ? mainT : s.tension);
    const kind = s.kind;
    if (kind === 'caston') return t('sCaston', { bed: s.needles, half: plan.half });
    if (kind === 'caston_all') return t('sCastonAll', { bed: s.needles, n: plan.n });
    if (kind === 'knit') {
      if (s.section === 'cuff') return t('sKnitCuff', { t: stepT, rows: s.rows });
      return t('sKnit', { t: stepT, rows: s.rows });
    }
    if (kind === 'hem') return t('sHem', { mainT });
    if (kind === 'tophem') return t('sTopHem', { cuffT });
    if (kind === 'holdhalf') return t('sHoldHalf', { needles: s.needles });
    if (kind === 'releasehalf') return t('sReleaseHalf', { needles: s.needles });
    if (kind === 'hold') {
      const base = t('sHold', { needle: s.needle, edge: t(s.edge === 'left' ? 'edgeLeft' : 'edgeRight') });
      return s.bed ? `[${s.bed}] ${base}` : base;
    }
    if (kind === 'return') {
      const base = s.partner ? t('sReturn2', { needle: s.needle, partner: s.partner }) : t('sReturn1', { needle: s.needle });
      return s.bed ? `[${s.bed}] ${base}` : base;
    }
    if (kind === 'waste') return t('sWaste', { rows: s.rows, n: plan.n });
    if (kind === 'graft') return t('sGraft', { needles: s.needles });
    if (kind === 'graft_start') return t('sGraftStart', { needles: s.needles });
    if (kind === 'seam') return t('sSeam');
    if (kind === 'seam_simple') return t('sSeamSimple');
    if (kind === 'caston_db_toe') return t('sCastonDbToe', { needles: s.needles, n: s.working || plan.n });
    if (kind === 'knit_db') {
      if (s.section === 'cuff') return t('sKnitDbCuff', { t: stepT, rows: s.rows, rounds: Math.floor(s.rows / 2), cuffT });
      return t('sKnitDb', { t: stepT, rows: s.rows, rounds: Math.floor(s.rows / 2) });
    }
    if (kind === 'hem_db') return t('sHemDb', { needles: s.needles, cuffT, mainT });
    if (kind === 'tophem_db') return t('sTophemDb', { needles: s.needles, cuffT });
    if (kind === 'holdhalf_db') return t('sHoldHalfDb', { bed: s.bed, otherBed: s.bed === 'KH' ? 'KR' : 'KH', needles: s.needles });
    if (kind === 'releasehalf_db') return t('sReleaseHalfDb', { n: plan.n });
    if (kind === 'lifeline') return t('sLifeline', { needles: s.needles });
    if (kind === 'waste_db') return t('sWasteDb', { rows: s.rows, n: s.working || plan.n });
    if (kind === 'dec_toe_db') return t('sDecToeDb', { needles: s.needles, rows: s.rows });
    if (kind === 'inc_toe_db') return t('sIncToeDb', { needles: s.needles, rows: s.rows });
    if (kind === 'afterthought_heel') return t('sAfterthoughtHeel', { needles: s.needles });
    return kind;
  }

  function syncSockBedUi(bedMode) {
    const tubeOpt = document.getElementById('opt-sock-tube');
    const startEl = document.getElementById('sock-start-from');
    const heelWrap = document.getElementById('sock-heel-side-wrap');
    const isDouble = bedMode === 'double';
    if (tubeOpt) {
      tubeOpt.hidden = !isDouble;
      tubeOpt.disabled = !isDouble;
    }
    if (!isDouble && startEl && startEl.value === 'tube') {
      startEl.value = 'cuff';
    }
    if (heelWrap) {
      heelWrap.style.opacity = isDouble ? '0.45' : '';
      const sel = document.getElementById('sock-heel-side');
      if (sel) sel.disabled = isDouble;
    }
  }

  function computeSock(g) {
    const bedEl = document.getElementById('sock-bed');
    const bedMode = (bedEl && bedEl.value === 'double') ? 'double' : 'single';
    syncSockBedUi(bedMode);

    const sizeSel = document.getElementById('sock-size');
    const euSize = sizeSel ? sizeSel.value : '39-40';
    const footLen = parseFloat(document.getElementById('sock-foot-len').value) || 25;
    const footCirc = parseFloat(document.getElementById('sock-foot-circ').value) || 23;
    const easePct = Math.max(0, parseFloat(document.getElementById('sock-ease').value) || 13);
    const legCm = Math.max(3, parseFloat(document.getElementById('sock-leg').value) || 15);
    const cuffCm = Math.max(1, parseFloat(document.getElementById('sock-cuff').value) || 3);
    const heelSide = (document.getElementById('sock-heel-side').value === 'right') ? 'right' : 'left';
    const startFromEl = document.getElementById('sock-start-from');
    const rawStart = startFromEl ? startFromEl.value : 'cuff';
    const startFrom = rawStart === 'toe' ? 'toe' : (rawStart === 'tube' && bedMode === 'double' ? 'tube' : 'cuff');

    const plan = window.SockPlan.compute({
      sts10: g.sts10,
      rows10: g.rows10,
      euSize: euSize === 'custom' ? null : euSize,
      footLengthCm: footLen,
      footCircCm: footCirc,
      easePct,
      legCm,
      cuffCm,
      heelSide,
      startFrom,
      bedMode,
      cuffStyle: 'tubular'
    });

    const rows = plan.steps.map((s, idx) => ({
      key: `sock-${idx}-${s.section}-${s.rc}-${s.kind}`,
      rc: s.rc,
      dir: s.dir || null,
      sectionLabel: sockSectionLabel(s.section),
      action: formatSockStep(s, plan, g),
      needles: s.needles || (s.bed ? `${s.bed} ${s.needle}` : null) || s.needle || plan.bed,
      totalSts: s.working
    }));

    const bedRange = bedMode === 'double'
      ? `KH+KR ${plan.bed} (${plan.n} sts · ${plan.half}/bed${startFrom === 'tube' ? ' · afterthought heel' : ' · heel on KH'})`
      : `${plan.bed} (${plan.n} sts · ${plan.soleRange} heel / ${plan.instepRange} toe)`;

    return {
      mode: 'sock',
      plan,
      cuffT: g.cuffT,
      maxSts: bedMode === 'double' ? plan.half : plan.n,
      bedRange,
      summary: t('sockSummary', { n: plan.n, k: plan.k, c: plan.centre, total: plan.totalRows }),
      subtitle: t('sockSubtitle', {
        cuff: plan.cuffRows,
        leg: plan.legRows,
        heel: plan.heelRows,
        foot: plan.footRows,
        toe: plan.toeRows
      }),
      rows
    };
  }

  function hoodSectionLabel(section) {
    const secMap = {
      'cast-on': 'hSecCaston',
      'face-hem': 'hSecFaceHem',
      'hood-back': 'hSecHoodBack',
      'crown-turn': 'hSecCrownTurn',
      neck: 'hSecNeck',
      gaiter: 'hSecGaiter',
      'hood-cap': 'hSecHoodCap',
      'center-strip': 'hSecCenterStrip',
      'side-panels': 'hSecSidePanels',
      finish: 'hSecFinish',
      'side-1': 'hSecSide1',
      'crown-1': 'hSecCrown1',
      'face-edge': 'hSecFaceEdge',
      'crown-2': 'hSecCrown2',
      'side-2': 'hSecSide2'
    };
    return t(secMap[section] || 'hSecNeck');
  }

  function hoodStepLabel(s, plan) {
    if (s.kind === 'caston_side') return t('hCastonSide', { n: plan.n, needles: s.needles });
    if (s.kind === 'caston_face') return t('hCastonFace', { n: s.working, needles: s.needles });
    if (s.kind === 'face_hem') return t('hFaceHem', { rows: s.rows });
    if (s.kind === 'hang_hem') return t('hHangHem', { needles: s.needles });
    if (s.kind === 'plain') return t('hPlain', { rows: s.rows, needles: s.needles });
    if (s.kind === 'hold_crown') return t('hHoldCrown', { needle: s.needle });
    if (s.kind === 'return_crown') return t('hReturnCrown', { needle: s.needle });
    if (s.kind === 'hold_turn') return t('hHoldTurn', { needle: s.needle, edge: t(s.edge === 'right' ? 'edgeRight' : 'edgeLeft') });
    if (s.kind === 'return_turn') return t('hReturnTurn', { needle: s.needle, edge: t(s.edge === 'right' ? 'edgeRight' : 'edgeLeft') });
    if (s.kind === 'face_front') return t('hFaceFront', { rows: s.rows, needles: s.needles });
    if (s.kind === 'waste_seam') return t('hWasteSeam', { rows: s.rows, needles: s.needles });
    if (s.kind === 'waste_neck') return t('hWasteNeck', { rows: s.rows, needles: s.needles });
    if (s.kind === 'caston_gaiter') return t('hCastonGaiter', { n: s.working, needles: s.needles });
    if (s.kind === 'waste_gaiter') return t('hWasteGaiter', { rows: s.rows, needles: s.needles });
    if (s.kind === 'caston_hood_cap') return t('hCastonHoodCap', { n: s.working, needles: s.needles });
    if (s.kind === 'waste_hinged') return t('hWasteHinged', { rows: s.rows, needles: s.needles });
    if (s.kind === 'caston_strip') return t('hCastonStrip', { n: s.working, needles: s.needles });
    if (s.kind === 'waste_strip') return t('hWasteStrip', { rows: s.rows, needles: s.needles });
    if (s.kind === 'caston_cheek') return t('hCastonCheek', { n: s.working, needles: s.needles });
    if (s.kind === 'waste_cheek') return t('hWasteCheek', { rows: s.rows, needles: s.needles });
    return s.kind || '';
  }

  function computeHood(g) {
    const methodEl = document.getElementById('hood-method');
    const rawMethod = methodEl ? methodEl.value : 'side-to-side';
    const method = ['side-to-side', 'face-to-back', 'hinged', 'three-panel'].includes(rawMethod) ? rawMethod : 'side-to-side';
    const sizeEl = document.getElementById('hood-size');
    const size = sizeEl ? sizeEl.value : 'M';
    const headCirc = parseFloat(document.getElementById('hood-head-circ').value) || 57;
    const headHeight = parseFloat(document.getElementById('hood-head-height').value) || 25;
    const neckCm = parseFloat(document.getElementById('hood-neck').value) || 10;
    const faceCm = parseFloat(document.getElementById('hood-face').value) || 12.5;
    const easePct = Math.max(0, parseFloat(document.getElementById('hood-ease').value) || 5);

    const plan = window.HoodPlan.compute({
      sts10: g.sts10,
      rows10: g.rows10,
      size,
      headCircCm: headCirc,
      headHeightCm: headHeight,
      neckCm,
      faceHeightCm: faceCm,
      easePct,
      method
    });

    const rows = plan.steps.map((s, idx) => ({
      key: `hood-${method}-${idx}-${s.rc}`,
      rc: s.rc,
      sectionLabel: hoodSectionLabel(s.section),
      dir: s.dir,
      action: hoodStepLabel(s, plan),
      needles: s.needles || s.needle || plan.bed,
      totalSts: s.working
    }));

    let subtitle;
    if (method === 'face-to-back') {
      subtitle = t('hoodSubtitleFaceToBack', { hem: plan.hemRows, back: plan.backRows, crown: plan.crownRows, neck: plan.neckRows });
    } else if (method === 'hinged') {
      subtitle = t('hoodSubtitleHinged', { gaiter: plan.gaiterTotalRows, gBed: plan.gaiterBed, hood: plan.hoodTotalRows, bed: plan.bed });
    } else if (method === 'three-panel') {
      subtitle = t('hoodSubtitleThreePanel', { strip: plan.stripRows, stripBed: plan.stripBed, cheek: plan.faceHemRows + plan.sideRows, sideBed: plan.sideBed });
    } else {
      subtitle = t('hoodSubtitleSideToSide', { side: plan.sideRows, wedge: plan.crownWedgeRows, front: plan.frontRows });
    }

    return {
      mode: 'hood',
      plan,
      maxSts: plan.maxSts,
      bedRange: `KH ${plan.bed} (${plan.n} sts · ${method})`,
      summary: t('hoodSummary', { n: plan.n, bed: plan.bed, total: plan.totalRows }),
      subtitle,
      rows
    };
  }

  function buildDiagramSvgString(res, forceLight = false) {
    const isLight = forceLight ? true : (currentTheme === 'light');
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
    const bedHalfW = 310;

    const parts = [
      `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Garment shaping silhouette and Brother needle bed">`
    ];
    if (forceLight) {
      parts.push(`<rect width="100%" height="100%" fill="#ffffff"/>`);
    }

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

    parts.push(`<line x1="${cx}" y1="${topY - 8}" x2="${cx}" y2="${bedY}" stroke="${dimCol}" stroke-dasharray="3 3" stroke-width="0.9"/>`);

    if (res.mode === 'taper') {
      const scale = bedHalfW / 100;
      const wStart = Math.min(bedHalfW, (res.startSts / 2) * scale);
      const wEnd = Math.min(bedHalfW, (res.endSts / 2) * scale);
      const poly = `${(cx - wStart).toFixed(1)},${botY} ${(cx + wStart).toFixed(1)},${botY} ${(cx + wEnd).toFixed(1)},${topY} ${(cx - wEnd).toFixed(1)},${topY}`;
      parts.push(`<polygon points="${poly}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);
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
    } else if (res.mode === 'sock') {
      const p = res.plan;
      const scale = bedHalfW / 100;
      if (p.bedMode === 'double') {
        const dbHalfW = Math.min(bedHalfW, (p.half / 2) * scale);
        const xL = cx - dbHalfW;
        const xR = cx + dbHalfW;
        const bedSpan = dbHalfW * 2;
        const cFrac = p.centre / p.half;
        const neckHalf = dbHalfW * cFrac;

        // Highlight active needles on both beds (centered around 0)
        parts.push(`<rect x="${xL.toFixed(1)}" y="${bedY + 2}" width="${bedSpan.toFixed(1)}" height="8" rx="2" fill="${strokeAccent}" opacity="0.45"/>`);

        // Carriage start & direction indicator on the right of the bed
        const carX = Math.min(W - 88, xR + 14);
        parts.push(`<text x="${carX.toFixed(1)}" y="${bedY - 4}" fill="${strokeAccent}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">← CARRIAGE</text>`);

        // Tubular sock body (KH + KR)
        parts.push(`<rect x="${xL.toFixed(1)}" y="${topY}" width="${bedSpan.toFixed(1)}" height="${botY - topY}" rx="3" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);

        const tot = Math.max(1, p.totalRows);
        const scaleY = (rows) => (rows / tot) * (botY - topY);
        let yHeel0, yHeel1, yToe0, yToe1, yCuff, yCuffStart;
        if (p.startFrom === 'toe') {
          yToe0 = botY;
          yToe1 = yToe0 - scaleY(p.toeRows);
          yHeel0 = yToe1 - scaleY(p.footRows);
          yHeel1 = yHeel0 - scaleY(p.heelRows);
          yCuff = topY + scaleY(p.cuffRows);
          yCuffStart = yCuff;
        } else {
          yCuff = botY - scaleY(p.cuffRows);
          yCuffStart = botY;
          yHeel0 = yCuff - scaleY(p.legRows);
          yHeel1 = yHeel0 - scaleY(p.heelRows);
          yToe0 = yHeel1 - scaleY(p.footRows);
          yToe1 = topY;
        }
        parts.push(`<line x1="${xL.toFixed(1)}" y1="${yCuff.toFixed(1)}" x2="${xR.toFixed(1)}" y2="${yCuff.toFixed(1)}" stroke="${strokeAccent}" stroke-dasharray="4 2" stroke-width="1.2"/>`);
        parts.push(`<circle cx="${xR.toFixed(1)}" cy="${yCuffStart.toFixed(1)}" r="3.2" fill="${strokeAccent}"/>`);
        parts.push(`<circle cx="${xR.toFixed(1)}" cy="${yCuff.toFixed(1)}" r="3.2" fill="${strokeAccent}"/>`);
        parts.push(`<text x="${(xR + 8).toFixed(1)}" y="${((yCuffStart + yCuff) / 2 + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9">◆ TUBULAR CUFF (${res.cuffT || 'T4'}) MARKERS</text>`);

        const drawDbCup = (y0, y1, label) => {
          const ym = (y0 + y1) / 2;
          const pts = [
            `${xL.toFixed(1)},${y0.toFixed(1)}`,
            `${(cx - neckHalf).toFixed(1)},${ym.toFixed(1)}`,
            `${xL.toFixed(1)},${y1.toFixed(1)}`,
            `${xR.toFixed(1)},${y1.toFixed(1)}`,
            `${(cx + neckHalf).toFixed(1)},${ym.toFixed(1)}`,
            `${xR.toFixed(1)},${y0.toFixed(1)}`
          ].join(' ');
          parts.push(`<polygon points="${pts}" fill="${strokeAccent}" fill-opacity="0.22" stroke="${strokeAccent}" stroke-width="1.4"/>`);
          parts.push(`<text x="${cx}" y="${(ym + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" text-anchor="middle">${label}</text>`);
        };

        const drawDbToe = (y0, y1, isInc) => {
          const pts = isInc
            ? [
              `${(cx - neckHalf).toFixed(1)},${y0.toFixed(1)}`,
              `${xL.toFixed(1)},${y1.toFixed(1)}`,
              `${xR.toFixed(1)},${y1.toFixed(1)}`,
              `${(cx + neckHalf).toFixed(1)},${y0.toFixed(1)}`
            ].join(' ')
            : [
              `${xL.toFixed(1)},${y0.toFixed(1)}`,
              `${(cx - neckHalf).toFixed(1)},${y1.toFixed(1)}`,
              `${(cx + neckHalf).toFixed(1)},${y1.toFixed(1)}`,
              `${xR.toFixed(1)},${y0.toFixed(1)}`
            ].join(' ');
          parts.push(`<polygon points="${pts}" fill="${strokeAccent}" fill-opacity="0.22" stroke="${strokeAccent}" stroke-width="1.4"/>`);
          parts.push(`<text x="${cx}" y="${((y0 + y1) / 2 + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" text-anchor="middle">${isInc ? 'TOE (INC)' : 'TOE (DEC)'}</text>`);
        };

        if (p.startFrom === 'tube') {
          const yLife = (yHeel0 + yHeel1) / 2;
          parts.push(`<line x1="${xL.toFixed(1)}" y1="${yLife.toFixed(1)}" x2="${xR.toFixed(1)}" y2="${yLife.toFixed(1)}" stroke="${strokeAccent}" stroke-dasharray="5 3" stroke-width="2"/>`);
          parts.push(`<text x="${(xR + 8).toFixed(1)}" y="${(yLife + 3).toFixed(1)}" fill="${strokeAccent}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">← AFTERTHOUGHT HEEL (KH)</text>`);
          drawDbToe(yToe0, yToe1, false);
        } else {
          drawDbCup(yHeel0, yHeel1, 'HEEL (KH)');
          drawDbToe(yToe0, yToe1, p.startFrom === 'toe');
        }

        parts.push(`<text x="${cx}" y="${topY - 8}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">KH+KR ${p.bed} (${p.n} sts tubular) · ${p.totalRows} RC passes</text>`);
      } else {
        const halfW = Math.min(bedHalfW, p.half * scale);
        const xL = cx - halfW;
        const xR = cx + halfW;
        const heelX0 = p.heelSide === 'left' ? xL : cx;
        const heelX1 = p.heelSide === 'left' ? cx : xR;
        const toeX0 = p.heelSide === 'left' ? cx : xL;
        const toeX1 = p.heelSide === 'left' ? xR : cx;
        const heelMid = (heelX0 + heelX1) / 2;
        const toeMid = (toeX0 + toeX1) / 2;
        const cFrac = p.centre / p.half;
        const neckHalf = (halfW * cFrac) / 2;

        // Highlight active needles on the bed ruler
        parts.push(`<rect x="${xL.toFixed(1)}" y="${bedY + 2}" width="${(halfW * 2).toFixed(1)}" height="8" rx="2" fill="${strokeAccent}" opacity="0.45"/>`);

        // Carriage start & direction indicator on the right of the bed
        const carX = Math.min(W - 88, xR + 14);
        parts.push(`<text x="${carX.toFixed(1)}" y="${bedY - 4}" fill="${strokeAccent}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">← CARRIAGE</text>`);

        // Full flat sock body (cuff + leg + foot)
        parts.push(`<rect x="${xL.toFixed(1)}" y="${topY}" width="${(halfW * 2).toFixed(1)}" height="${botY - topY}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);

        // Horizontal bands (bottom -> top)
        const tot = Math.max(1, p.totalRows);
        const scaleY = (rows) => (rows / tot) * (botY - topY);
        let yHeel0, yHeel1, yToe0, yToe1, yCuff, yCuffStart, yLegMid;
        if (p.startFrom === 'toe') {
          yToe0 = botY;
          yToe1 = yToe0 - scaleY(p.toeRows);
          yHeel0 = yToe1 - scaleY(p.footRows);
          yHeel1 = yHeel0 - scaleY(p.heelRows);
          yCuff = topY + scaleY(p.cuffRows);
          yCuffStart = yCuff;
          yLegMid = (yHeel1 + yCuff) / 2;
        } else {
          yCuff = botY - scaleY(p.cuffRows);
          yCuffStart = botY;
          yHeel0 = yCuff - scaleY(p.legRows);
          yHeel1 = yHeel0 - scaleY(p.heelRows);
          yToe0 = yHeel1 - scaleY(p.footRows);
          yToe1 = topY;
          yLegMid = (yCuff + yHeel0) / 2;
        }
        parts.push(`<line x1="${xL.toFixed(1)}" y1="${yCuff.toFixed(1)}" x2="${xR.toFixed(1)}" y2="${yCuff.toFixed(1)}" stroke="${strokeAccent}" stroke-dasharray="4 2" stroke-width="1.2"/>`);

        // Cuff start/end marker callout
        parts.push(`<circle cx="${xR.toFixed(1)}" cy="${yCuffStart.toFixed(1)}" r="3.2" fill="${strokeAccent}"/>`);
        parts.push(`<circle cx="${xR.toFixed(1)}" cy="${yCuff.toFixed(1)}" r="3.2" fill="${strokeAccent}"/>`);
        parts.push(`<text x="${(xR + 8).toFixed(1)}" y="${((yCuffStart + yCuff) / 2 + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9">◆ CUFF (${res.cuffT || 'T4'}) MARKERS</text>`);

        // Heel (on heelSide) & Toe (on opposite half, so toe graft is under foot)
        const drawCup = (x0, x1, y0, y1, label) => {
          const mid = (x0 + x1) / 2;
          const ym = (y0 + y1) / 2;
          const pts = [
            `${x0.toFixed(1)},${y0.toFixed(1)}`,
            `${(mid - neckHalf).toFixed(1)},${ym.toFixed(1)}`,
            `${x0.toFixed(1)},${y1.toFixed(1)}`,
            `${x1.toFixed(1)},${y1.toFixed(1)}`,
            `${(mid + neckHalf).toFixed(1)},${ym.toFixed(1)}`,
            `${x1.toFixed(1)},${y0.toFixed(1)}`
          ].join(' ');
          parts.push(`<polygon points="${pts}" fill="${strokeAccent}" fill-opacity="0.22" stroke="${strokeAccent}" stroke-width="1.4"/>`);
          parts.push(`<text x="${mid.toFixed(1)}" y="${(ym + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" text-anchor="middle">${label}</text>`);
        };
        drawCup(heelX0, heelX1, yHeel0, yHeel1, 'HEEL');
        drawCup(toeX0, toeX1, yToe0, yToe1, 'TOE');

        parts.push(`<text x="${cx}" y="${topY - 8}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">${p.n} sts (${p.bed}) · ${p.totalRows} rows total</text>`);
        parts.push(`<text x="${heelMid.toFixed(1)}" y="${(yLegMid + 3).toFixed(1)}" fill="${dimCol}" font-family="JetBrains Mono, monospace" font-size="9" text-anchor="middle">SOLE</text>`);
        parts.push(`<text x="${toeMid.toFixed(1)}" y="${(yLegMid + 3).toFixed(1)}" fill="${dimCol}" font-family="JetBrains Mono, monospace" font-size="9" text-anchor="middle">INSTEP</text>`);
      }
    } else if (res.mode === 'hood') {
      const p = res.plan;
      const totH = botY - topY;
      if (p.method === 'face-to-back') {
        const w = 230;
        const xL = cx - w / 2;
        const xR = cx + w / 2;
        const hemH = totH * 0.14;
        const backH = totH * 0.28;
        const crownH = totH * 0.34;
        const yHemTop = botY - hemH;
        const yCrown0 = yHemTop - backH;
        const yCrown1 = yCrown0 - crownH;
        const neckHalf = (w * (p.centre / Math.max(1, p.n))) / 2;
        parts.push(`<rect x="${xL}" y="${topY}" width="${w}" height="${totH}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2" rx="4"/>`);
        parts.push(`<line x1="${xL}" y1="${yHemTop.toFixed(1)}" x2="${xR}" y2="${yHemTop.toFixed(1)}" stroke="${strokeAccent}" stroke-width="1" stroke-dasharray="3 2"/>`);
        const cupPts = `${xL},${yCrown0.toFixed(1)} ${(cx - neckHalf).toFixed(1)},${((yCrown0 + yCrown1) / 2).toFixed(1)} ${xL},${yCrown1.toFixed(1)} ${xR},${yCrown1.toFixed(1)} ${(cx + neckHalf).toFixed(1)},${((yCrown0 + yCrown1) / 2).toFixed(1)} ${xR},${yCrown0.toFixed(1)}`;
        parts.push(`<polygon points="${cupPts}" fill="${strokeAccent}" fill-opacity="0.22" stroke="${strokeAccent}" stroke-width="1.4"/>`);
        parts.push(`<text x="${cx}" y="${((yCrown0 + yCrown1) / 2 + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" text-anchor="middle">CROWN TURN (${p.kCrown}/side)</text>`);
        parts.push(`<text x="${cx}" y="${(botY - hemH / 2 + 3).toFixed(1)}" fill="${dimCol}" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle">FACE HEM (T4 · ${p.hemRows} r)</text>`);
        parts.push(`<text x="${cx}" y="${topY - 6}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">${p.n} sts (${p.bed}) · heel-turn crown · ${p.totalRows} rows</text>`);
      } else if (p.method === 'hinged') {
        const w = 130;
        const gap = 28;
        const x1L = cx - gap / 2 - w;
        const x2L = cx + gap / 2;
        const gH = totH * 0.48;
        parts.push(`<rect x="${x1L}" y="${(botY - gH).toFixed(1)}" width="${w}" height="${gH.toFixed(1)}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2" rx="3"/>`);
        parts.push(`<text x="${(x1L + w / 2).toFixed(1)}" y="${(botY - gH / 2 + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" text-anchor="middle">1. GAITER (${p.nGaiter} sts)</text>`);
        const yCrown = topY + 10;
        const yNeck = botY - totH * 0.25;
        const capPoly = `${x2L},${botY} ${x2L},${yNeck.toFixed(1)} ${(x2L + w * 0.25).toFixed(1)},${yCrown} ${(x2L + w * 0.75).toFixed(1)},${yCrown} ${x2L + w},${yNeck.toFixed(1)} ${x2L + w},${botY}`;
        parts.push(`<polygon points="${capPoly}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);
        parts.push(`<text x="${(x2L + w / 2).toFixed(1)}" y="${(botY - 12).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" text-anchor="middle">2. HOOD (${p.n} sts)</text>`);
        parts.push(`<text x="${cx}" y="${topY - 6}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">Gaiter ${p.gaiterBed} + Hood ${p.bed} · ${p.totalRows} rows</text>`);
      } else if (p.method === 'three-panel') {
        const stripW = 72;
        const sideW = 86;
        const gap = 16;
        const xSL = cx - stripW / 2 - gap - sideW;
        const xMid = cx - stripW / 2;
        const xSR = cx + stripW / 2 + gap;
        parts.push(`<rect x="${xSL}" y="${(topY + 18).toFixed(1)}" width="${sideW}" height="${(totH - 18).toFixed(1)}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2" rx="3"/>`);
        parts.push(`<rect x="${xMid}" y="${topY}" width="${stripW}" height="${totH}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2" rx="3"/>`);
        parts.push(`<rect x="${xSR}" y="${(topY + 18).toFixed(1)}" width="${sideW}" height="${(totH - 18).toFixed(1)}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2" rx="3"/>`);
        parts.push(`<text x="${(xSL + sideW / 2).toFixed(1)}" y="${((topY + botY) / 2 + 10).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle">CHEEK L</text>`);
        parts.push(`<text x="${cx}" y="${((topY + botY) / 2 + 3).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" text-anchor="middle">STRIP (${p.stripW})</text>`);
        parts.push(`<text x="${(xSR + sideW / 2).toFixed(1)}" y="${((topY + botY) / 2 + 10).toFixed(1)}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle">CHEEK R</text>`);
        parts.push(`<text x="${cx}" y="${topY - 6}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">Strip ${p.stripBed} + 2× Cheek ${p.sideBed} · ${p.totalRows} rows</text>`);
      } else {
        const w = 230;
        const xL = cx - w / 2;
        const xR = cx + w / 2;
        const yNeck = botY - totH * 0.30;
        const yCrown = topY + 12;
        const poly = `${xL},${botY} ${xL},${yNeck.toFixed(1)} ${(cx - w * 0.25).toFixed(1)},${yCrown} ${(cx + w * 0.25).toFixed(1)},${yCrown} ${xR},${yNeck.toFixed(1)} ${xR},${botY}`;
        parts.push(`<polygon points="${poly}" fill="${fillSoft}" stroke="${strokeAccent}" stroke-width="2"/>`);
        parts.push(`<line x1="${cx}" y1="${yCrown}" x2="${cx}" y2="${botY}" stroke="${strokeAccent}" stroke-width="1" stroke-dasharray="4 3"/>`);
        parts.push(`<line x1="${(cx - w * 0.25).toFixed(1)}" y1="${yCrown}" x2="${cx}" y2="${(yNeck - 16).toFixed(1)}" stroke="${strokeAccent}" stroke-width="1" stroke-dasharray="2 2"/>`);
        parts.push(`<line x1="${(cx + w * 0.25).toFixed(1)}" y1="${yCrown}" x2="${cx}" y2="${(yNeck - 16).toFixed(1)}" stroke="${strokeAccent}" stroke-width="1" stroke-dasharray="2 2"/>`);
        parts.push(`<text x="${cx}" y="${topY - 6}" fill="${textCol}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" text-anchor="middle">${p.n} sts (${p.bed}) · H-cam crown (${p.kCrown} turns ×2)</text>`);
        parts.push(`<text x="${cx}" y="${(yNeck + 18).toFixed(1)}" fill="${dimCol}" font-family="JetBrains Mono, monospace" font-size="9" text-anchor="middle">FACE EDGE (${p.frontRows} r) · BACK SEAM</text>`);
      }
    } else {
      const boxW = 240;
      const x0 = cx - boxW / 2;
      const x1 = cx + boxW / 2;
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
    return parts.join('');
  }

  function renderDiagramSvg(res) {
    const stage = document.getElementById('svg-stage');
    if (stage) stage.innerHTML = buildDiagramSvgString(res, false);
  }

  function formatDirArrow(dir) {
    if (dir === 'L') return '←';
    if (dir === 'R') return '→';
    if (dir === 'RL') return '←→';
    return '';
  }

  function renderScheduleTable(res) {
    const tbody = document.getElementById('rc-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    for (const row of res.rows) {
      const isDone = Boolean(checkedMap[row.key]);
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
      if (row.sectionLabel) {
        const pill = document.createElement('span');
        pill.className = 'section-pill';
        pill.textContent = row.sectionLabel;
        tdAct.appendChild(pill);
      }
      if (row.dir) {
        const dirPill = document.createElement('span');
        dirPill.className = 'dir-pill';
        dirPill.textContent = formatDirArrow(row.dir);
        dirPill.title = row.dir === 'L' ? 'Carriage: Right → Left' : (row.dir === 'R' ? 'Carriage: Left → Right' : 'Carriage: back & forth (ends Right)');
        tdAct.appendChild(dirPill);
      }
      tdAct.appendChild(document.createTextNode(row.action));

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
    const tensionEl = document.getElementById('metric-tension');
    if (tensionEl) {
      if (g.yarnWeight === 'custom' || !YARN_WEIGHTS[g.yarnWeight]) {
        tensionEl.textContent = t('metricTensionCustom');
      } else {
        tensionEl.textContent = t(g.eon ? 'metricTensionEon' : 'metricTension', { mainT: g.mainT, cuffT: g.cuffT });
      }
    }

    let res;
    if (activeMode === 'shoulder') res = computeShoulder(g);
    else if (activeMode === 'curve') res = computeCurve(g);
    else if (activeMode === 'sock') res = computeSock(g);
    else if (activeMode === 'hood') res = computeHood(g);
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

  function isLocalDevHost() {
    return window.location.protocol === 'file:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
  }

  function isTrustedSoftwearOrigin(origin) {
    if (origin === 'https://softwear-lab.github.io') return true;
    if (window.location.origin && window.location.origin !== 'null' && origin === window.location.origin) return true;
    if (window.location.protocol === 'file:' && origin === 'null') return true;
    if (isLocalDevHost() && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return true;
    return false;
  }

  function getSoftwearParentTargetOrigin() {
    if (window.location.origin && window.location.origin !== 'null') {
      return window.location.origin;
    }
    return window.location.protocol === 'file:' ? '*' : 'https://softwear-lab.github.io';
  }

  function applyLanguage(lang, broadcast = false) {
    currentLang = lang === 'pl' ? 'pl' : 'en';
    document.documentElement.lang = currentLang;
    try { localStorage.setItem('softwear-lang', currentLang); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const k = el.getAttribute('data-i18n-html');
      if (k) el.innerHTML = t(k);
    });
    document.querySelectorAll('[data-tip-i18n]').forEach(el => {
      const k = el.getAttribute('data-tip-i18n');
      if (k) el.setAttribute('data-tip', t(k));
    });
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) langBtn.textContent = currentLang.toUpperCase();
    updateUnitLabels();
    renderGlossary();
    recalculate();
    if (broadcast) {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'lang-change', lang: currentLang }, getSoftwearParentTargetOrigin());
        }
      } catch (e) {}
    }
  }

  window.addEventListener('message', (e) => {
    if (!isTrustedSoftwearOrigin(e.origin)) return;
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

  function buildMarkdownSchedule() {
    if (!lastResult) return '';
    const g = getGauge();
    const lines = [
      `# Brother KH-930 / KR-850 Garment Shaping Schedule (${lastResult.mode.toUpperCase()})`,
      '',
      `- **Swatch Gauge:** ${g.sts10} sts × ${g.rows10} rows / 10 cm (Aspect ${g.aspect.toFixed(2)})`,
      `- **Summary:** ${lastResult.subtitle}`,
      `- **Needle Bed:** ${lastResult.bedRange}`,
      '',
      '## Row Counter (RC) Checklist',
      ''
    ];
    for (const r of lastResult.rows) {
      const mark = checkedMap[r.key] ? 'x' : ' ';
      const sec = r.sectionLabel ? `[${r.sectionLabel}] ` : '';
      const dir = r.dir ? `${formatDirArrow(r.dir)} ` : '';
      lines.push(`- [${mark}] **RC ${String(r.rc).padStart(3, '0')}** — ${sec}${dir}${r.action} · \`${r.needles}\` (${r.totalSts} sts)`);
    }
    return lines.join('\n') + '\n';
  }

  function buildCsvSchedule() {
    if (!lastResult) return '';
    const esc = (v) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = [['RC', 'Action', 'Needles', 'TotalSts', 'Done'].map(esc).join(',')];
    for (const r of lastResult.rows) {
      rows.push([
        `RC ${String(r.rc).padStart(3, '0')}`,
        r.action,
        r.needles,
        r.totalSts,
        checkedMap[r.key] ? 'true' : 'false'
      ].map(esc).join(','));
    }
    return rows.join('\n') + '\n';
  }

  function downloadBlob(content, mime, filename) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = filename;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('toastDownloaded') + filename);
  }

  function setupHelpModal() {
    const modal = document.getElementById('help-modal');
    if (!modal) return null;
    const openModal = () => modal.classList.remove('hidden');
    const closeModal = () => modal.classList.add('hidden');
    const toggleModal = () => modal.classList.toggle('hidden');

    ['btn-help', 'btn-help-header'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', openModal);
    });
    const closeBtn = document.getElementById('btn-close-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    modal.querySelectorAll('.help-tab-btn').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const target = tabBtn.getAttribute('data-help-tab');
        modal.querySelectorAll('.help-tab-btn').forEach(b => {
          const on = b === tabBtn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        modal.querySelectorAll('.help-panel').forEach(panel => {
          panel.classList.toggle('hidden', panel.id !== `help-panel-${target}`);
        });
      });
    });

    return { openModal, closeModal, toggleModal, isOpen: () => !modal.classList.contains('hidden') };
  }

  const GLOSSARY_DATA = {
    en: [
      {
        group: 'Needle Positions (KH-930 & KR-850)',
        items: [
          ['A — Non-working', 'Needles pushed all the way back; out of work.'],
          ['B — Working', 'Normal knitting position; knits when cam is N.'],
          ['D — Upper working', 'Forward working position; used to return held needles or knit off wraps cleanly.'],
          ['E — Hold', 'Pulled all the way forward; needles wait without knitting when carriage cam is set to H.']
        ]
      },
      {
        group: 'KH-930 Carriage & Dial',
        items: [
          ['N — Normal Cam', 'Standard stockinette cam setting; knits all needles in B and D.'],
          ['H — Hold Cam', 'Holding cam lever; skips needles in E so you can shape short-row heels, toes, and shoulders.'],
          ['PART — Slip Button', 'Main-bed slip button; slips needles in one direction for tubular/circular knitting.'],
          ['T4 / T6 / T10 — Tension', 'Stitch size dial: T4 tight rib/cuff, T6 main sock/garment stockinette, T10 loose row for latch bind-off.'],
          ['RC — Row Counter', 'Counts carriage passes. In double-bed tubular knitting, 2 carriage passes = 1 circular round.']
        ]
      },
      {
        group: 'KR-850 Ribber Controls',
        items: [
          ['H / P — Pitch Lever', 'Half-pitch (H) staggers KH & KR needles for 1×1 rib/tubular; Full-pitch (P) aligns them.'],
          ['PR — Ribber Part', 'Ribber slip lever. Pair with opposite KH PART for tubular rounds, or set both PR to hold all KR stitches.'],
          ['Racking', 'Shifts the ribber bed left/right relative to the main bed.']
        ]
      },
      {
        group: 'Movements & Techniques',
        items: [
          ['← / → / ←→ Arrows', 'Carriage direction: ← Right to Left, → Left to Right, ←→ back & forth ending on the Right.'],
          ['Zigzag + 3 Circular Rows', '1×1 rib cast-on: 1 zigzag pass across KH+KR, hang comb + weights, then 3 tubular passes to lock the edge.', [
            ['Video: Circular Cast-On ↗', 'https://www.youtube.com/watch?v=VQZ_V5a7JLA'],
            ['Guide: Double-Bed Cast-Ons ↗', 'https://alessandrina.com/2019/05/13/casting-on-double-bed/']
          ]],
          ['Tubular Knitting (PART + PR)', 'Seamless circular knitting on KH-930 + KR-850: 1 carriage pass = ½ round (2 passes = 1 full round).', [
            ['Video: Circular Knitting ↗', 'https://www.youtube.com/watch?v=ePB7iezULno'],
            ['KR-850 Manual ↗', 'https://drive.google.com/file/d/1ocy97abNixMJy8IKPenNJcZgK5lKgxY9/view']
          ]],
          ['2 Down, 1 Up (Wrap)', 'Short-row widening: push 2 held needles (needle + partner) to D, knit 1 row, return partner to E to wrap & prevent holes.', [
            ['Video: Short-Row Toe ↗', 'https://www.youtube.com/watch?v=lnPHLI43-W8'],
            ['Video: Sock Heels ↗', 'https://www.youtube.com/watch?v=Y0T6Wm7aEFA']
          ]],
          ['Mock-Rib Hem', 'Single-bed folded cuff: knit 1×1, then hang 1st-row bars onto empty needles to close the hem.', [
            ['Video: 1×1 Mock Rib ↗', 'https://www.youtube.com/watch?v=QGysvcIwsus'],
            ['Video: Diana Sullivan ↗', 'https://www.youtube.com/watch?v=_tiqQePZ9Jc']
          ]],
          ['Kitchener Graft', 'Invisible seam joining sole & instep stitches under the foot.', [
            ['Video: Kitchener Lesson ↗', 'https://www.youtube.com/watch?v=9DxHy6NGek8'],
            ['Video: Machine Graft ↗', 'https://www.youtube.com/watch?v=mmNfrAVrXWI']
          ]],
          ['Afterthought Heel', 'Contrast waste-yarn lifeline knit on KH; pick up loops above/below later to knit the heel cup.', [
            ['Video: Machine Afterthought Heel ↗', 'https://www.youtube.com/watch?v=__FE7tuXtT8'],
            ['Video: Lifelines & Pickup ↗', 'https://www.youtube.com/watch?v=UY20GnIvsk8']
          ]],
          ['Cuff Markers', 'Mark the 1st cuff row (to hang the hem) and cuff end (to align the side seam).', [
            ['KH-930 Manual ↗', 'https://drive.google.com/file/d/1ZNbhDY5lc3iODtzdRT-_stkporKt_0DI/view']
          ]]
        ]
      }
    ],
    pl: [
      {
        group: 'Pozycje Igieł (KH-930 i KR-850)',
        items: [
          ['A — Niepracująca', 'Igły cofnięte do tyłu; wyłączone z pracy.'],
          ['B — Robocza', 'Standardowa pozycja robocza; dzierga przy ustawieniu N.'],
          ['D — Górna robocza', 'Wysunięta pozycja robocza; służy do przywracania igieł z E i czystego przerabiania owinięć.'],
          ['E — Wstrzymana (Hold)', 'Wysunięta maksymalnie do przodu; igły czekają bez dziania, gdy krzywka jest na H.']
        ]
      },
      {
        group: 'Sanki KH-930 i Pokrętło',
        items: [
          ['N — Zwykłe dzianie', 'Standardowy dżersej; przerabia wszystkie igły w pozycjach B i D.'],
          ['H — Wstrzymanie (Hold)', 'Dźwignia H; omija igły w E przy dzianiu pięty, palców i skosów ramion rzędami skróconymi.'],
          ['PART — Omijanie', 'Przycisk na sankach głównych; omija igły w jedną stronę przy dzianiu okrągłym.'],
          ['T4 / T6 / T10 — Gęstość', 'Pokrętło naprężenia: T4 ścisły mankiet/ściągacz, T6 główny ścieg, T10 luźny rząd do zamykania.'],
          ['RC — Licznik Rzędów', 'Liczy przejścia sanek. W dzianiu okrągłym na dwóch łożach 2 przejścia = 1 okrążenie.']
        ]
      },
      {
        group: 'Ściągacz KR-850',
        items: [
          ['H / P — Podział (Pitch)', 'Połowa podziału (H) mija igły KH i KR do ściągacza 1×1 i tuby; pełny podział (P) ustawia je naprzeciw.'],
          ['PR — Omijanie KR', 'Dźwignia omijania na KR. Z przeciwnym PART na KH daje dzianie okrągłe; oba PR wstrzymują całe łoże KR.'],
          ['Przesuw (Racking)', 'Przesuwa łoże ściągacza w lewo/prawo względem łoża głównego.']
        ]
      },
      {
        group: 'Ruchy i Techniki',
        items: [
          ['Strzałki ← / → / ←→', 'Kierunek sanek: ← z prawej na lewo, → z lewej na prawo, ←→ tam i z powrotem (koniec po prawej).'],
          ['Zygzak + 3 rzędy okrągłe', 'Nabieranie 1×1: 1 rząd zygzak po KH+KR, grzebień + obciążniki, potem 3 przejścia okrągłe blokujące brzeg.', [
            ['Wideo: Circular Cast-On ↗', 'https://www.youtube.com/watch?v=VQZ_V5a7JLA'],
            ['Poradnik: Double-Bed Cast-Ons ↗', 'https://alessandrina.com/2019/05/13/casting-on-double-bed/']
          ]],
          ['Dzianie okrągłe (PART + PR)', 'Bezszwowa tuba na KH-930 + KR-850: 1 przejście sanek = ½ okrążenia (2 przejścia = 1 pełne okrążenie).', [
            ['Wideo: Circular Knitting ↗', 'https://www.youtube.com/watch?v=ePB7iezULno'],
            ['Instrukcja KR-850 ↗', 'https://drive.google.com/file/d/1ocy97abNixMJy8IKPenNJcZgK5lKgxY9/view']
          ]],
          ['2 w dół, 1 w górę (Owijanie)', 'Poszerzanie rzędów skróconych: 2 igły do D, 1 rz., zewnętrzną igłę z powrotem do E, by uniknąć dziurek.', [
            ['Wideo: Short-Row Toe ↗', 'https://www.youtube.com/watch?v=lnPHLI43-W8'],
            ['Wideo: Sock Heels ↗', 'https://www.youtube.com/watch?v=Y0T6Wm7aEFA']
          ]],
          ['Lamówka (imitacja ściągacza)', 'Podwinięty mankiet na 1 łożu: dzianie 1×1, zawieszenie poprzeczek 1. rzędu na puste igły.', [
            ['Wideo: 1×1 Mock Rib ↗', 'https://www.youtube.com/watch?v=QGysvcIwsus'],
            ['Wideo: Diana Sullivan ↗', 'https://www.youtube.com/watch?v=_tiqQePZ9Jc']
          ]],
          ['Ścieg Kitchener', 'Niewidoczny szew łączący oczka podeszwy i podbicia pod stopą.', [
            ['Wideo: Kitchener Lesson ↗', 'https://www.youtube.com/watch?v=9DxHy6NGek8'],
            ['Wideo: Machine Graft ↗', 'https://www.youtube.com/watch?v=mmNfrAVrXWI']
          ]],
          ['Pięta Afterthought', 'Kontrastowa nitka pomocnicza na KH; później nabiera się oczka nad i pod nią na piętę.', [
            ['Wideo: Machine Afterthought Heel ↗', 'https://www.youtube.com/watch?v=__FE7tuXtT8'],
            ['Wideo: Lifelines & Pickup ↗', 'https://www.youtube.com/watch?v=UY20GnIvsk8']
          ]],
          ['Znaczniki Mankietu', 'Zaznacz 1. rząd mankietu (do zawieszenia lamówki) i koniec mankietu (do równego zszycia szwu).', [
            ['Instrukcja KH-930 ↗', 'https://drive.google.com/file/d/1ZNbhDY5lc3iODtzdRT-_stkporKt_0DI/view']
          ]]
        ]
      }
    ]
  };

  const CTRL_TIPS = {
    en: {
      prompt: 'Hover or tap any knob, lever, or button above to see what it does.',
      'kh-dial': ['KH-930 Tension Dial (0–10)', 'Sets stitch size. Use T4 for firm cuff/rib, T6 for main sock/garment stockinette, and T10 for loose bind-off rows.'],
      'kh-knob': ['KH-930 Change Knob (NL / KCI / KCII)', 'NL = normal plain knitting. KCI / KCII = electronic needle selection for Stitch World / custom patterns (KCII skips end-needle selection).'],
      'kh-hold': ['KH-930 Holding Cam Lever (N / H)', 'N = normal (knits all B & D needles). H = Hold (skips needles in E so you can shape short-row heels, toes, and shoulders).'],
      'kh-release': ['Cam Button Release Lever', 'Resets all depressed cam buttons (PART, TUCK, MC) back to normal plain knitting (N).'],
      'kh-part': ['PART (Slip) Buttons (L / R)', 'Skips knitting in the pressed direction. Press one PART button (opposite KR P.R.) for seamless tubular/circular knitting.'],
      'kh-tuck': ['TUCK Buttons (L / R)', 'Engages tuck-stitch cams in the left or right direction for needles selected to D.'],
      'kh-mc': ['MC Button (Fair Isle / Motif)', 'Engages 2-color Fair Isle knitting: selected needles knit Feeder B, non-selected knit Feeder A.'],
      'kr-hold': ['KR-850 Holding Cam Levers (L / R)', 'Ribber hold levers (I / II) for partial knitting on the ribber bed; holds E-position ribber needles.'],
      'kr-pr': ['KR-850 Cam Levers (N / P.R.)', 'N = normal ribber knit. P.R. = Part/Slip (ribber needles slip). Pair one P.R. with opposite KH PART for circular knitting, or set both P.R. to hold all KR stitches.'],
      'kr-tuck': ['KR-850 Tucking Levers (L / R)', 'Sets ribber needles to tuck in the left or right direction (fisherman’s / English rib and racked tuck).'],
      'kr-dial': ['KR-850 Tension Dial', 'Controls ribber stitch size (0–10). Set to match or 0.5–1 step tighter than KH for 1×1 rib (T4).'],
      'kr-lili': ['KR Change Knobs (○ / lili)', 'Switches between normal (○) and every-other-needle birdseye backing (lili) for Double-Bed Jacquard.'],
      'kr-slide': ['KR Slide Lever (○ / I / II)', 'Fine-tunes ribber stitch density and cam action between ○, I, and II.'],
      'kr-pitch': ['Half Pitch Lever (P / H)', 'H (Half-pitch) staggers KR needles midway between KH needles for 1×1 rib & tubular knitting. P (Full-pitch) aligns them directly opposite.'],
      'kr-rack': ['Racking Indicator (0–10, 5 = center)', 'Shows horizontal ribber bed shift. Turn the racking handle left/right (L ◄ ► R) for racked patterns or 2×2 rib transitions.']
    },
    pl: {
      prompt: 'Najedź lub kliknij dowolne pokrętło, dźwignię lub przycisk powyżej, aby zobaczyć jego funkcję.',
      'kh-dial': ['Pokrętło Gęstości KH-930 (0–10)', 'Ustawia wielkość oczek: T4 ścisły mankiet/ściągacz, T6 główny ścieg skarpety/ubrania, T10 luźny rząd do zamykania.'],
      'kh-knob': ['Pokrętło Zmiany KH-930 (NL / KCI / KCII)', 'NL = zwykłe dzianie. KCI / KCII = elektroniczny wybór igieł do wzorów (KCII pomija skrajne igły).'],
      'kh-hold': ['Dźwignia Wstrzymania KH-930 (N / H)', 'N = zwykłe dzianie (igły B i D). H = Hold (omija igły w E przy rzędach skróconych pięty, palców i ramion).'],
      'kh-release': ['Dźwignia Resetu Przycisków', 'Cofa wszystkie wciśnięte przyciski krzywek (PART, TUCK, MC) z powrotem do zwykłego dziania (N).'],
      'kh-part': ['Przyciski PART / Omijanie (L / P)', 'Omija dzianie w wybranym kierunku. Wciśnij jeden PART (przeciwnie do KR P.R.) do dziania okrągłego (tuby).'],
      'kh-tuck': ['Przyciski TUCK / Narzut (L / P)', 'Włącza krzywki ściegu narzutowego w lewo lub w prawo dla igieł wysuniętych do D.'],
      'kh-mc': ['Przycisk MC (Żakard / Fair Isle)', 'Włącza dzianie 2-kolorowe: wybrane igły dziergają nitką B, pozostałe nitką A.'],
      'kr-hold': ['Dźwignie Hold KR-850 (L / P)', 'Dźwignie wstrzymania (I / II) na ściągaczu do dziania częściowego na igłach KR w pozycji E.'],
      'kr-pr': ['Dźwignie Krzywek KR-850 (N / P.R.)', 'N = zwykłe dzianie KR. P.R. = omijanie (igły KR nie dziergają). Jedna P.R. + przeciwny PART KH daje dzianie okrągłe; obie P.R. wstrzymują całe łoże KR.'],
      'kr-tuck': ['Dźwignie Narzutu KR-850 (L / P)', 'Ustawia igły ściągacza na narzut w lewo lub w prawo (ścieg angielski / patentowy).'],
      'kr-dial': ['Pokrętło Gęstości KR-850', 'Reguluje wielkość oczek na ściągaczu (0–10); zwykle ustawione tak samo lub o 0.5–1 ciaśniej niż KH przy mankiecie T4.'],
      'kr-lili': ['Pokrętła KR (○ / lili)', 'Przełącza między normalnym trybem (○) a co drugą igłą (lili) do żakardu dwupłytowego (DBJ).'],
      'kr-slide': ['Suwak KR (Slide ○ / I / II)', 'Precyzyjnie reguluje gęstość i pracę krzywek ściągacza (○, I, II).'],
      'kr-pitch': ['Dźwignia Podziału (P / H)', 'H (połowa podziału) ustawia igły KR pomiędzy igłami KH do ściągacza 1×1 i tuby. P (pełny podział) ustawia je naprzeciw.'],
      'kr-rack': ['Wskaźnik Przesuwu (0–10, 5 = środek)', 'Pokazuje przesunięcie łoża ściągacza w lewo/prawo (L ◄ ► R) przy wzorach przesuwanych i ściągaczu 2×2.']
    }
  };

  function buildGlossaryCarriagesSvg() {
    const isPl = currentLang === 'pl';
    const tips = CTRL_TIPS[currentLang] || CTRL_TIPS.en;
    const tipTitle = (id) => (tips[id] ? `${tips[id][0]} — ${tips[id][1]}` : '');
    const khTitle = isPl ? 'Sanki KH-930 (łoże główne)' : 'KH-930 Main Carriage';
    const krTitle = isPl ? 'Sanki KR-850 (ściągacz) + łoże' : 'KR-850 Ribber Carriage + Bed';
    const holdLbl = isPl ? 'Hold N/H' : 'Hold N/H';
    const relLbl = isPl ? 'Reset (N)' : 'Release';
    const knobLbl = isPl ? 'NL / KCI / KCII' : 'NL / KCI / KCII';
    const camLbl = isPl ? 'Przyciski (PART / TUCK / MC)' : 'Cam Buttons (PART / TUCK / MC)';
    const krHoldLbl = isPl ? 'Hold L / R' : 'Hold L / R';
    const prLbl = isPl ? 'N / P.R.' : 'N / P.R.';
    const tuckLbl = isPl ? 'Tuck' : 'Tuck';
    const liliLbl = isPl ? 'KR Pokrętło' : 'KR Knob';
    const slideLbl = isPl ? 'Suwak (Slide)' : 'Slide Lever';
    const pitchLbl = isPl ? 'Podział (Pitch)' : 'Half Pitch Lever';
    const rackLbl = isPl ? 'Przesuw (Racking)' : 'Racking Indicator';

    return `<svg viewBox="0 0 330 318" width="330" height="318" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Brother KH-930 and KR-850 carriage control diagrams">
      <!-- KH-930 Main Carriage (per User Guide p.2 & KR-850 manual p.5) -->
      <text x="165" y="13" fill="var(--sl-text-dim)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" text-anchor="middle">${khTitle}</text>
      <rect x="18" y="20" width="294" height="96" rx="8" fill="var(--sl-surface)" stroke="var(--sl-border)" stroke-width="1.4"/>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-dial"><title>${tipTitle('kh-dial')}</title>
        <circle cx="165" cy="46" r="17" fill="var(--sl-bg-inset)" stroke="var(--sl-accent)" stroke-width="1.6"/>
        <text x="165" y="49" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" text-anchor="middle">T4–10</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-knob"><title>${tipTitle('kh-knob')}</title>
        <circle cx="276" cy="42" r="13" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.2"/>
        <line x1="276" y1="31" x2="276" y2="53" stroke="var(--sl-text-muted)" stroke-width="1.3"/>
        <text x="276" y="65" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${knobLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-hold"><title>${tipTitle('kh-hold')}</title>
        <rect x="28" y="54" width="52" height="16" rx="4" fill="var(--sl-accent-soft)" stroke="var(--sl-accent)" stroke-width="1.2"/>
        <text x="54" y="65" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" text-anchor="middle">${holdLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-release"><title>${tipTitle('kh-release')}</title>
        <rect x="86" y="54" width="44" height="16" rx="4" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.1"/>
        <text x="108" y="65" fill="var(--sl-text)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${relLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-part"><title>${tipTitle('kh-part')}</title>
        <rect x="84" y="81" width="36" height="15" rx="2.5" fill="var(--sl-accent-soft)" stroke="var(--sl-accent)" stroke-width="1.1"/>
        <text x="102" y="91" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700" text-anchor="middle">PART</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-tuck"><title>${tipTitle('kh-tuck')}</title>
        <rect x="124" y="81" width="36" height="15" rx="2.5" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1"/>
        <text x="142" y="91" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">TUCK</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-mc"><title>${tipTitle('kh-mc')}</title>
        <rect x="164" y="81" width="42" height="15" rx="2.5" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1"/>
        <text x="185" y="91" fill="var(--sl-text)" font-family="JetBrains Mono, monospace" font-size="7" font-weight="600" text-anchor="middle">MC</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kh-part"><title>${tipTitle('kh-part')}</title>
        <rect x="210" y="81" width="36" height="15" rx="2.5" fill="var(--sl-accent-soft)" stroke="var(--sl-accent)" stroke-width="1.1"/>
        <text x="228" y="91" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="7" font-weight="700" text-anchor="middle">PART</text>
      </g>
      <text x="165" y="109" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${camLbl}</text>

      <!-- KR-850 Ribber Carriage (per KR-850 manual p.5) -->
      <text x="165" y="134" fill="var(--sl-text-dim)" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" text-anchor="middle">${krTitle}</text>
      <rect x="18" y="141" width="294" height="108" rx="8" fill="var(--sl-surface)" stroke="var(--sl-border)" stroke-width="1.4"/>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-hold"><title>${tipTitle('kr-hold')}</title>
        <rect x="28" y="149" width="60" height="14" rx="3" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.1"/>
        <text x="58" y="159" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${krHoldLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-hold"><title>${tipTitle('kr-hold')}</title>
        <rect x="242" y="149" width="60" height="14" rx="3" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.1"/>
        <text x="272" y="159" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${krHoldLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-pr"><title>${tipTitle('kr-pr')}</title>
        <rect x="44" y="168" width="44" height="18" rx="3" fill="var(--sl-accent-soft)" stroke="var(--sl-accent)" stroke-width="1.2"/>
        <text x="66" y="180" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" text-anchor="middle">${prLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-pr"><title>${tipTitle('kr-pr')}</title>
        <rect x="242" y="168" width="44" height="18" rx="3" fill="var(--sl-accent-soft)" stroke="var(--sl-accent)" stroke-width="1.2"/>
        <text x="264" y="180" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" text-anchor="middle">${prLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-tuck"><title>${tipTitle('kr-tuck')}</title>
        <rect x="102" y="166" width="32" height="15" rx="3" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1"/>
        <text x="118" y="176" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${tuckLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-tuck"><title>${tipTitle('kr-tuck')}</title>
        <rect x="196" y="166" width="32" height="15" rx="3" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1"/>
        <text x="212" y="176" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${tuckLbl}</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-dial"><title>${tipTitle('kr-dial')}</title>
        <circle cx="165" cy="186" r="17" fill="var(--sl-bg-inset)" stroke="var(--sl-accent)" stroke-width="1.5"/>
        <text x="165" y="189" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" text-anchor="middle">KR T</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-lili"><title>${tipTitle('kr-lili')}</title>
        <circle cx="48" cy="212" r="11" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.1"/>
        <text x="48" y="215" fill="var(--sl-text)" font-family="JetBrains Mono, monospace" font-size="6.5" text-anchor="middle">lili</text>
        <text x="48" y="232" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="6.5" text-anchor="middle">${liliLbl} L</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-lili"><title>${tipTitle('kr-lili')}</title>
        <circle cx="282" cy="212" r="11" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.1"/>
        <text x="282" y="215" fill="var(--sl-text)" font-family="JetBrains Mono, monospace" font-size="6.5" text-anchor="middle">lili</text>
        <text x="282" y="232" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="6.5" text-anchor="middle">${liliLbl} R</text>
      </g>
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-slide"><title>${tipTitle('kr-slide')}</title>
        <rect x="120" y="223" width="90" height="16" rx="3" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1"/>
        <text x="165" y="234" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7" text-anchor="middle">${slideLbl}</text>
      </g>

      <!-- Ribber Bed Controls: Half Pitch Lever (left) & Racking Indicator (right) -->
      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-pitch"><title>${tipTitle('kr-pitch')}</title>
        <rect x="18" y="256" width="136" height="52" rx="5" fill="var(--sl-accent-soft)" stroke="var(--sl-accent)" stroke-width="1.1"/>
        <text x="86" y="269" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" text-anchor="middle">${pitchLbl}</text>
        <text x="42" y="290" fill="var(--sl-text)" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" text-anchor="middle">P</text>
        <path d="M 54 294 Q 86 302 118 294" fill="none" stroke="var(--sl-accent)" stroke-width="1.6"/>
        <text x="130" y="290" fill="var(--sl-accent)" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" text-anchor="middle">H</text>
      </g>

      <g class="ctrl-hotspot" tabindex="0" data-ctrl="kr-rack"><title>${tipTitle('kr-rack')}</title>
        <rect x="164" y="256" width="148" height="52" rx="5" fill="var(--sl-bg-inset)" stroke="var(--sl-border)" stroke-width="1.1"/>
        <text x="238" y="269" fill="var(--sl-text)" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="600" text-anchor="middle">${rackLbl}</text>
        <text x="238" y="286" fill="var(--sl-text-muted)" font-family="JetBrains Mono, monospace" font-size="7.5" text-anchor="middle">0 1 2 3 4 [5] 6 7 8 9 10</text>
        <text x="238" y="299" fill="var(--sl-text-dim)" font-family="JetBrains Mono, monospace" font-size="7.5" text-anchor="middle">L ◄ ► R</text>
      </g>
    </svg>`;
  }

  function renderGlossary() {
    const body = document.getElementById('glossary-body');
    if (!body) return;
    const groups = GLOSSARY_DATA[currentLang] || GLOSSARY_DATA.en;
    const tips = CTRL_TIPS[currentLang] || CTRL_TIPS.en;
    const diagramsHtml = `<div class="glossary-diagrams">${buildGlossaryCarriagesSvg()}<div class="glossary-ctrl-tip" id="glossary-ctrl-tip">${tips.prompt}</div></div>`;
    const groupsHtml = groups.map(g => {
      const itemsHtml = g.items.map(([term, desc, links]) => {
        const linksHtml = Array.isArray(links) && links.length
          ? `<div class="glossary-links">${links.map(([lbl, url]) => `<a class="glossary-link" href="${url}" target="_blank" rel="noopener noreferrer">${lbl}</a>`).join('')}</div>`
          : '';
        return `<div class="glossary-item"><div class="glossary-term">${term}</div><div class="glossary-desc">${desc}</div>${linksHtml}</div>`;
      }).join('');
      return `<section class="glossary-group"><div class="glossary-group-title">${g.group}</div><div class="glossary-list">${itemsHtml}</div></section>`;
    }).join('');
    body.innerHTML = diagramsHtml + groupsHtml;

    const tipBox = document.getElementById('glossary-ctrl-tip');
    if (tipBox) {
      const showCtrlTip = (el) => {
        const id = el.getAttribute('data-ctrl');
        const entry = tips[id];
        if (!entry) return;
        body.querySelectorAll('.ctrl-hotspot.active').forEach(n => n.classList.remove('active'));
        el.classList.add('active');
        tipBox.innerHTML = `<strong>${entry[0]}</strong>${entry[1]}`;
      };
      body.querySelectorAll('.ctrl-hotspot').forEach(el => {
        el.addEventListener('mouseenter', () => showCtrlTip(el));
        el.addEventListener('focus', () => showCtrlTip(el));
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          showCtrlTip(el);
        });
      });
    }
  }

  function setupGlossaryDock() {
    const dock = document.getElementById('glossary-dock');
    const trigger = document.getElementById('glossary-trigger');
    const closeBtn = document.getElementById('glossary-close');
    if (!dock || !trigger) return;

    const setOpen = (on) => {
      dock.classList.toggle('open', on);
      trigger.setAttribute('aria-expanded', on ? 'true' : 'false');
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!dock.classList.contains('open'));
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(false);
      });
    }

    document.addEventListener('click', (e) => {
      if (dock.classList.contains('open') && !dock.contains(e.target)) {
        setOpen(false);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && dock.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const helpCtrl = setupHelpModal();
    setupGlossaryDock();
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

    const selectMode = (mode) => {
      activeMode = mode;
      document.querySelectorAll('.mode-tab').forEach(b => {
        const on = b.getAttribute('data-mode') === mode;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      document.querySelectorAll('.mode-panel').forEach(panel => {
        panel.classList.toggle('hidden', panel.id !== `panel-${activeMode}`);
      });
      recalculate();
    };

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

    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.addEventListener('click', () => selectMode(btn.getAttribute('data-mode')));
    });

    [
      'gauge-sts', 'gauge-rows',
      'taper-start', 'taper-end', 'taper-length', 'taper-start-rc',
      'shoulder-width', 'shoulder-drop', 'shoulder-start-rc',
      'curve-width', 'curve-height', 'curve-start-rc',
      'sock-foot-len', 'sock-foot-circ', 'sock-leg', 'sock-cuff', 'sock-ease',
      'hood-head-circ', 'hood-head-height', 'hood-neck', 'hood-face', 'hood-ease'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => {
        if (id === 'gauge-sts' || id === 'gauge-rows') {
          const yw = document.getElementById('gauge-yarn-weight');
          if (yw) yw.value = 'custom';
        }
        if (id === 'sock-foot-len' || id === 'sock-foot-circ') {
          const sz = document.getElementById('sock-size');
          if (sz) sz.value = 'custom';
        }
        if (id === 'hood-head-circ' || id === 'hood-head-height' || id === 'hood-neck' || id === 'hood-face') {
          const hz = document.getElementById('hood-size');
          if (hz) hz.value = 'custom';
        }
        recalculate();
      });
    });
    const yarnWeightEl = document.getElementById('gauge-yarn-weight');
    if (yarnWeightEl) {
      yarnWeightEl.addEventListener('change', () => {
        const preset = YARN_WEIGHTS[yarnWeightEl.value];
        if (preset) {
          document.getElementById('gauge-sts').value = String(preset.sts10);
          document.getElementById('gauge-rows').value = String(preset.rows10);
        }
        recalculate();
      });
    }
    document.getElementById('taper-both-sides').addEventListener('change', recalculate);
    const sockSizeEl = document.getElementById('sock-size');
    if (sockSizeEl) {
      sockSizeEl.addEventListener('change', () => {
        const pair = window.SockPlan && window.SockPlan.EU_SOCK_SIZES[sockSizeEl.value];
        if (pair) {
          document.getElementById('sock-foot-len').value = String(pair[0]);
          document.getElementById('sock-foot-circ').value = String(pair[1]);
        }
        recalculate();
      });
    }
    const sockBedEl = document.getElementById('sock-bed');
    if (sockBedEl) sockBedEl.addEventListener('change', recalculate);
    const sockHeelEl = document.getElementById('sock-heel-side');
    if (sockHeelEl) sockHeelEl.addEventListener('change', recalculate);
    const sockStartEl = document.getElementById('sock-start-from');
    if (sockStartEl) sockStartEl.addEventListener('change', recalculate);

    const hoodSizeEl = document.getElementById('hood-size');
    if (hoodSizeEl) {
      hoodSizeEl.addEventListener('change', () => {
        const preset = window.HoodPlan && window.HoodPlan.HEAD_SIZES[hoodSizeEl.value];
        if (preset) {
          document.getElementById('hood-head-circ').value = String(preset[0]);
          document.getElementById('hood-head-height').value = String(preset[1]);
          document.getElementById('hood-neck').value = String(preset[2]);
          document.getElementById('hood-face').value = String(preset[3]);
        }
        recalculate();
      });
    }
    const hoodMethodEl = document.getElementById('hood-method');
    if (hoodMethodEl) hoodMethodEl.addEventListener('change', recalculate);

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (!lastResult) return;
      for (const r of lastResult.rows) delete checkedMap[r.key];
      saveProgress();
      renderScheduleTable(lastResult);
    });

    // Global keyboard shortcuts (?, Esc, 1/2/3/4/5)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && helpCtrl && helpCtrl.isOpen()) {
        helpCtrl.closeModal();
        return;
      }
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '?') {
        e.preventDefault();
        if (helpCtrl) helpCtrl.toggleModal();
      } else if (e.key === '1') {
        selectMode('sock');
      } else if (e.key === '2') {
        selectMode('hood');
      } else if (e.key === '3') {
        selectMode('taper');
      } else if (e.key === '4') {
        selectMode('shoulder');
      } else if (e.key === '5') {
        selectMode('curve');
      }
    });

    // Exports
    document.getElementById('btn-copy-schedule').addEventListener('click', () => {
      const text = buildMarkdownSchedule();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(t('toastCopied'))).catch(() => showToast(t('toastCopied')));
      } else {
        showToast(t('toastCopied'));
      }
    });

    document.getElementById('btn-print-schedule').addEventListener('click', () => window.print());

    document.getElementById('btn-export-md').addEventListener('click', () => {
      if (!lastResult) return;
      downloadBlob(buildMarkdownSchedule(), 'text/markdown;charset=utf-8', `shaping_${lastResult.mode}_schedule.md`);
    });

    document.getElementById('btn-export-csv').addEventListener('click', () => {
      if (!lastResult) return;
      downloadBlob(buildCsvSchedule(), 'text/csv;charset=utf-8', `shaping_${lastResult.mode}_schedule.csv`);
    });

    document.getElementById('btn-export-svg').addEventListener('click', () => {
      if (!lastResult) return;
      const svg = buildDiagramSvgString(lastResult, true);
      downloadBlob(svg, 'image/svg+xml;charset=utf-8', `shaping_${lastResult.mode}_diagram.svg`);
    });

    let initialMode = null;
    try {
      const m = (new URLSearchParams(window.location.search).get('mode') || '').toLowerCase();
      if (['sock', 'hood', 'taper', 'shoulder', 'curve'].includes(m)) initialMode = m;
    } catch (e) {}

    applyLanguage(savedLang, false);
    if (initialMode) selectMode(initialMode);
  });
})();
