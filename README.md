# Garment Shaping Calculator

Machine-knitting gauge and Brother KH-930 / KR-850 row-by-row shaping calculator — part of the [Softwear Lab](https://softwear-lab.github.io/) studio.

## Features
- **Shared Swatch Gauge Bar**: Converts `sts/10cm` & `rows/10cm` into stitch aspect ratio and Brother KH-930 200-needle maximum single-piece width, with 1-click `cm` ↔ `sts/rows` unit switching.
- **4 Shaping Modes**:
  - **Taper**: Even Bresenham-distributed increase/decrease schedules for sleeves, waist/hip, raglan, and V-neck slopes.
  - **Sloped Shoulder**: Brother KH-930 Holding (`H`) cam short-row schedules (`Bring N needles to E on side opposite carriage`).
  - **Curved Armhole / Neckline**: Quarter-ellipse stepped bind-off and decrease schedules.
  - **Sock**: Complete single-bed flat sock RC schedule (mock-rib hem cuff, short-row heel & toe on half the needles, EUR 35–46 presets or custom dimensions).
- **Live SVG Silhouette & Brother Needle Bed (`L100 .. 0 .. R100`)** + **Checkable Row Counter (`RC`) Schedule** persisted in `localStorage`.
- **Copy Schedule & Print Sheet**, full **EN / PL** localization, and automatic theme/language sync inside the Softwear Lab Hub.

## Local Testing
```bash
python3 -m http.server 8000
python3 tests/test_shaping.py
python3 tests/test_sock_parity.py
```
