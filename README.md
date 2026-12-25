# MediLab

An interactive, editorial 3D human anatomy atlas designed for layered dissection, viva preparation, and timed OSPE spotter practice.

**Live Demo:** [medilab-lime.vercel.app](https://medilab-lime.vercel.app/)  
**Repository:** [github.com/azfarx20s/MediLab](https://github.com/azfarx20s/MediLab)

---

## Features

- **Two Interactive 3D Regions**
  - **Skin to Bone** — 7-layer cross-section (`Epidermis` → `Dermis` → `Hypodermis` → `Deep Fascia` → `Skeletal Muscle` → `Neurovascular Bundle` → `Cortical & Trabecular Bone`) with sculpted geometry and tubular neurovascular bundles.
  - **Heart & Thorax** — 7-layer cardiopulmonary model (`Thoracic Cage` → `Pericardium` → `Great Vessels` → `Coronary Vessels` → `Myocardium` → `Four Heart Chambers` → `Fibrous Skeleton & Valves`) with translucent pericardium, surface-hugging coronaries, and a subtle double-beat myocardial pulse.
- **Scroll-Synced Dissection & Peel Controls** — Scrolling through editorial plates automatically adjusts the 3D peel depth. Use quick per-region peel presets, continuous **Peel** slider (`0–92%`), **Isolate** mode, and tactile zoom controls.
- **Smart Search & Syllabus Filtering** — Filter plates by syllabus module or press `Ctrl + K` (Windows/Linux), `Cmd + K` (macOS), or `/` to jump directly to any structure.
- **5-Tab Monograph Study Drawer** — Every anatomical layer includes **Overview**, **Layers**, **Clinical** pearls, revealable **Viva** oral-exam flashcards, and **Recall** MCQs with explanations.
- **Blind Spotter Mode & Timed OSPE Quiz** — Toggle blind mode to hide labels across the UI and 3D specimen, or launch the docked **OSPE Spotter** deck with a toggleable 30s station timer, optional non-spoiler clues, station review links, and per-region best score saved in `localStorage`.
- **Custom `.glb` Model Loader & Mesh Mapper** — Click **Load .GLB** or drag and drop any uncompressed binary `.glb` model straight onto the 3D viewport. MediLab auto-centers and scales the model, maps meshes to layer IDs using `meshNames` aliases, provides a live dropdown **Mesh Name Mapping** popover, and falls back to the procedural model if parsing fails.

---

## Controls & Shortcuts

| Action | Input |
| :--- | :--- |
| Orbit specimen | Drag on the 3D canvas |
| Zoom in / out | `+` / `−` buttons in the bottom-right corner |
| Study a layer | Click any layer in 3D or **Open Notes** on its plate card |
| Isolate a layer | Click **Isolate** on a card or in the bottom control dock |
| Clear selection | Click empty canvas space or press **Reset** |
| Open Smart Search | `Ctrl + K` / `Cmd + K` / `/` |
| Load custom `.glb` | Click **Load .GLB** or drag a `.glb` file onto the canvas |

---

## Tech Stack

- **Framework:** React + Vite
- **3D Rendering:** Three.js, React Three Fiber, Drei
- **Styling & Animation:** Tailwind CSS v4, Framer Motion
- **Icons & Linting:** Lucide React, Oxlint
- **Hosting:** Vercel

---

## Project Structure

```text
MediLab/
├── public/
│   └── models/              # Drop bundled .glb models here (optional)
├── src/
│   ├── components/
│   │   ├── AnatomyModel.jsx       # Procedural Skin-to-Bone 3D scene
│   │   ├── HeartThoraxModel.jsx   # Procedural Heart & Thorax 3D scene
│   │   ├── GLBAnatomyModel.jsx    # Custom .glb renderer + peel/highlight animation
│   │   ├── ModelErrorBoundary.jsx # Fallback boundary for unreadable .glb files
│   │   ├── Scene3D.jsx            # Viewport, camera rig, drag/drop & Mesh Mapper
│   │   ├── ControlDock.jsx        # Peel presets, slider, isolate & spotter bar
│   │   ├── SearchModal.jsx        # Keyboard-driven smart search palette
│   │   ├── StudyDrawer.jsx        # 5-tab monograph drawer (Overview to Recall)
│   │   └── SpotterSession.jsx     # Docked timed OSPE spotter quiz & score tracker
│   ├── data/
│   │   ├── anatomyData.json       # Skin-to-Bone content, viva Qs & meshNames
│   │   ├── heartThoraxData.json   # Heart & Thorax content, viva Qs & meshNames
│   │   └── regions.js             # Region registry, camera framing & presets
│   ├── utils/
│   │   └── matchMeshToPart.js     # Longest-alias-first mesh-to-layer matcher
│   └── App.jsx
├── vercel.json
└── vite.config.js
```

---

## Running Locally

```bash
git clone [https://github.com/azfarx20s/MediLab.git](https://github.com/azfarx20s/MediLab.git)
cd MediLab
npm install
npm run dev
```

*(On Windows PowerShell with script execution restricted, use `npm.cmd install` and `npm.cmd run dev`.)*

### Production Build

```bash
npm run build
npm run preview
```

---

## Bundling Real `.glb` Assets

MediLab ships with procedural 3D models by default (`defaultModelUrl: null`). To bundle static `.glb` models:

1. Place uncompressed binary `.glb` files inside `public/models/` (for example, `public/models/heart-thorax.glb`).
2. Set `defaultModelUrl: '/models/heart-thorax.glb'` for the matching region inside `src/data/regions.js`.
3. See [`public/models/README.md`](public/models/README.md) for the exact mesh naming aliases matched automatically by `src/utils/matchMeshToPart.js`.

---

## Author

**Muhammad Azfar Qadri** — Software Engineer & Full-Stack Developer  
[GitHub](https://github.com/azfarx20s) · [Portfolio](https://my-portfolio-nu-blue-63.vercel.app/)