# Garment Shaping Calculator

Machine-knitting gauge and Brother KH-930 / KR-850 row-by-row shaping calculator — part of the [Softwear Lab](https://softwear-lab.github.io/) studio.

## Features
- **Shared Swatch Gauge Bar**: Converts `sts/10cm` & `rows/10cm` into stitch aspect ratio and Brother KH-930 200-needle maximum single-piece width, with 1-click `cm` ↔ `sts/rows` unit switching.
- **5 Shaping Modes**:
  - **Sock**: Single-bed flat or double-bed tubular (`KH-930 + KR-850`) sock RC schedules — cuff-down, toe-up, or tube + afterthought heel, with EUR 35–46 presets or custom dimensions.
  - **Hood / Balaclava**: Single-bed KH-930 hood/balaclava RC schedules supporting 4 construction methods (`side-to-side` H-cam, `face-to-back` heel-turn crown, `2-piece hinged` gaiter + hood, and `3-panel bonnet`), with S / M / L presets or custom dimensions.
  - **Taper**: Even Bresenham-distributed increase/decrease schedules for sleeves, waist/hip, raglan, and V-neck slopes.
  - **Sloped Shoulder**: Brother KH-930 Holding (`H`) cam short-row schedules (`Bring N needles to E on side opposite carriage`).
  - **Curved Armhole / Neckline**: Quarter-ellipse stepped bind-off and decrease schedules.
- **Live SVG Silhouette & Brother Needle Bed (`L100 .. 0 .. R100`)** + **Checkable Row Counter (`RC`) Schedule** persisted in `localStorage`.
- **Copy Schedule & Print Sheet**, full **EN / PL** localization, and automatic theme/language sync inside the Softwear Lab Hub.

## Local Testing
```bash
python3 -m http.server 8000
python3 tests/test_shaping.py
python3 tests/test_sock_parity.py
python3 tests/test_hood_parity.py
```
