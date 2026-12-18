<div align="center">

# PulseFlow — Survey Campaign Builder

**A production-ready SaaS Survey Campaign Builder with instant live device previews, theme presets, undo/redo history, and persistent state.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=flat-square&logo=vercel)](https://survey-campaign-builder-six.vercel.app)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Unit Tests](https://img.shields.io/badge/Tests-9%2F9%20Passing-16A34A?style=flat-square)](#testing)

[Live Demo](https://survey-campaign-builder-six.vercel.app) · [GitHub Repository](https://github.com/Jiasingh156/survey-campaign-builder) · [Setup Instructions](#setup-instructions) · [Folder Structure](#folder-structure)

</div>

---

## Overview

Built for the **AppVersal — Simplified Survey Campaign Builder** assignment, **PulseFlow** provides a 3-pane SaaS workspace (navigation rail, dynamic **Content** and **Styling** inspectors, and an interactive **Live Device Preview**) where every content, logic, and visual change reflects instantaneously with zero page reloads and automatic `localStorage` persistence.

### Links

- **Live Deployment URL:** https://survey-campaign-builder-six.vercel.app
- **GitHub Repository:** https://github.com/Jiasingh156/survey-campaign-builder

---

## Screenshots

### 1. Styling Inspector & Live Mobile Preview (Question + Additional Comments)
![Styling Inspector & Live Mobile Preview](./docs/screenshots/styling-inspector-overview.jpg)

### 2. CTA Button Styling & Interactive Option Selection
![CTA Button Styling & Option Selection](./docs/screenshots/styling-cta-preview.jpg)

### 3. Content Editor — Thank You Page & Lottie Animation Preview
![Thank You Page & Lottie Animation Preview](./docs/screenshots/content-thankyou-lottie.jpg)

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **UI Framework** | React 18 (Hooks, Context API, `useReducer`) | Component architecture & centralized predictable state |
| **Language** | JavaScript (ES6+) | Application logic, schema normalization & tests |
| **Build Tool** | Vite 6 | Fast HMR & manual vendor chunk splitting |
| **Styling** | Tailwind CSS 3 + Custom CSS | Design system, responsive 3-pane layout & range sliders |
| **Icons** | Lucide React | Crisp SaaS toolbar & inspector iconography |
| **Animations** | Lottie React (`lottie-react`) | Real-time `.json` Lottie playback on Thank You pages |
| **Persistence** | Browser `localStorage` | Automatic state persistence across page reloads |
| **Testing** | Node.js Test Runner (`node --test`) | Unit tests for reducer, history, presets & validation |
| **Deployment** | Vercel | Continuous deployment from `main` via [vercel.json](./vercel.json) |

---

## Architecture & Engineering Highlights

- **Centralized State & History (`useReducer` + Context API):** [`campaignReducer.js`](./src/context/campaignReducer.js) and [`CampaignContext.jsx`](./src/context/CampaignContext.jsx) manage all Content, Styling, and 50-step **Undo/Redo** history (`campaignHistoryReducer`) with deep-equality deduplication and 700ms coalescing for continuous text/slider edits.
- **Non-Destructive Theme Presets:** Four curated themes (**Minimal**, **Modern**, **Elegant**, **Bold**) in [`stylingPresets.js`](./src/constants/stylingPresets.js) update visual tokens immediately without overwriting survey questions, options, or copy.
- **Responsive Multi-Device Preview:** [`LiveMobilePreview.jsx`](./src/components/preview/LiveMobilePreview.jsx) defaults to **Mobile (`332×650`)** and supports **Tablet (`740×580`)** and **Desktop (`1120×680`)** viewports using `ResizeObserver`-driven proportional scaling.
- **Strict Import/Export Validation & Security:** [`campaignSerialization.js`](./src/utils/campaignSerialization.js) validates JSON imports, normalizes legacy schemas, clamps numeric style bounds, validates image/Lottie payloads, and strips unsafe `javascript:`/`data:`/`vbscript:` URLs alongside [`normalizeExternalUrl`](./src/utils/styleHelpers.js).
- **Safe Lottie Rendering & Code Splitting:** [`LottieRenderer.jsx`](./src/components/ui/LottieRenderer.jsx) clones Lottie JSON payloads before rendering (preventing in-place `lottie-web` mutations) inside a React Error Boundary; [`vite.config.js`](./vite.config.js) splits `react-vendor` and `lottie-vendor` chunks.

---

## Key Features

### 1. Content Editor
- **Introduction Page:** Dynamic `Number of Survey Pages` stepper (`1–20` pages) that creates or removes Question pages while preserving existing edits, plus direct add/remove controls.
- **Question Pages:**
  - Question Title & Description (Subtitle)
  - Dynamic Answer Options (minimum 2 options enforced, unlimited additions, delete support)
  - Additional Comments toggle with customizable placeholder text
  - Conditional Logic rules (route selected options to Thank You Page, a specific Question, Next Question, or an External Redirect URL)
  - Customizable Submit / Navigation button text
- **Thank You Page:**
  - Optional Enable / Disable toggle
  - Media upload supporting **PNG, JPG, JPEG, GIF, and Lottie (`.json`)** + built-in sample Lottie animation
  - Title, Subtitle, CTA button text, and Redirect action (`URL Redirect`, `Restart Survey`, `Close Survey`)

### 2. Styling Editor
- **Theme Presets:** Selectable **Minimal**, **Modern**, **Elegant**, and **Bold** theme cards with live mini card previews and customizable post-preset overrides.
- **Appearance:** Background color, 4-corner radii (`TL`, `TR`, `BL`, `BR`), display delay (`0–15s`), backdrop color, and backdrop opacity.
- **Question Title & Subtitle Styling:** Color, font family, font size, font weight, font style toggles (`Bold`, `Italic`, `Underline`), alignment (`Left`, `Center`, `Right`), and 4-side margins.
- **Option List & State Styling:**
  - 4 layouts: **Radio Style**, **Checkbox Style**, **Filled Option**, and **Alternative Layout** (2-column grid)
  - Option height, bullet spacing, option spacing, and 4-corner radius
  - Independent **Selected** and **Unselected** state styling (border color, text color, background color, border width, font, size, weight, style, alignment)
- **Additional Comment Styling:** Border/text/background colors, border width, typography, and alignment.
- **CTA Button Styling:** Full-width toggle, border/text/background colors, font, size, style, height, width, border width, 4-corner radius, alignment, and 4-side margins.
- **Cross Button Styling:** Enable/disable toggle, 5 predefined styles, custom icon upload (`SVG/PNG/JPG/GIF`), cross/fill/stroke colors, size, and 4-side margins.
- **Thank You Page Styling:** Title & Subtitle typography/margins, media width/height/margins, and full Thank You CTA button styling.

### 3. Live Preview & Workspace Utilities
- **Device Modes:** **Mobile** (default), **Tablet**, and **Desktop** previews with real-time zero-refresh updates.
- **Interactive Simulation:** Single/multi-select options, live comments, Previous/Next step navigation, progress bar, conditional logic evaluation, cross-button dismiss & reopen, display delay countdown, and CTA redirect notice.
- **Undo / Redo:** Toolbar buttons and keyboard shortcuts (`Ctrl+Z` / `Cmd+Z` and `Ctrl+Shift+Z` / `Cmd+Shift+Z`).
- **Campaign Utilities:** Validated JSON Export/Import, inline campaign renaming, `Auto-saved` / quota warning indicators, and Reset to Defaults.

---

## Folder Structure

```text
survey-campaign-builder/
├── docs/
│   └── screenshots/                 # README preview screenshots
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json                      # Vercel SPA routing configuration
├── vite.config.js                   # Vite config & manual vendor chunks
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── constants/
    │   ├── defaultCampaign.js       # Default campaign schema, fonts, option layouts, sample Lottie
    │   └── stylingPresets.js        # Minimal, Modern, Elegant & Bold theme presets
    ├── context/
    │   ├── campaignReducer.js       # Reducer, undo/redo history, normalizer & logic sanitizer
    │   └── CampaignContext.jsx      # Context provider & localStorage sync
    ├── tests/
    │   └── campaign.test.js         # Automated unit tests
    ├── utils/
    │   ├── campaignSerialization.js # Strict JSON import validation, normalization & export builder
    │   ├── fileHelpers.js           # Image DataURL & Lottie JSON validation readers
    │   ├── storage.js               # Safe localStorage persistence helpers
    │   └── styleHelpers.js          # Style builders for typography, buttons, radii & URLs
    └── components/
        ├── content/
        │   ├── ConditionalLogicEditor.jsx
        │   ├── ContentEditor.jsx
        │   ├── IntroductionSection.jsx
        │   ├── QuestionEditor.jsx
        │   └── ThankYouEditor.jsx
        ├── layout/
        │   ├── BuilderWorkspace.jsx
        │   ├── SidebarNav.jsx
        │   └── TopHeader.jsx
        ├── preview/
        │   ├── CrossButtonView.jsx
        │   ├── LiveMobilePreview.jsx
        │   ├── SurveyQuestionView.jsx
        │   └── SurveyThankYouView.jsx
        ├── styling/
        │   ├── AppearanceControls.jsx
        │   ├── ButtonStyleGroup.jsx
        │   ├── CommentStyleControls.jsx
        │   ├── CrossButtonControls.jsx
        │   ├── OptionStyleControls.jsx
        │   ├── StylingEditor.jsx
        │   ├── ThankYouStyleControls.jsx
        │   ├── ThemePresetCards.jsx
        │   └── TypographyStyleGroup.jsx
        └── ui/
            ├── Accordion.jsx
            ├── ColorInput.jsx
            ├── FontStyleToggleGroup.jsx
            ├── LottieRenderer.jsx
            ├── NumberStepper.jsx
            ├── SegmentedControl.jsx
            ├── SpacingBox.jsx
            └── ToggleSwitch.jsx
```

---

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Jiasingh156/survey-campaign-builder.git
   cd survey-campaign-builder
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start the development server:**
   ```bash
   npm run dev
   ```
4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Testing

Run the unit test suite (`node --test`) covering dynamic page creation, option constraints, conditional logic sanitization, Undo/Redo history coalescing, theme presets, and JSON import/export validation:

```bash
npm test
```

---

## Deployment

Deployed on **Vercel** (`Vite` framework preset, build command `npm run build`, output directory `dist`) with [vercel.json](./vercel.json) configured for SPA routing.

- **Live Deployment Link:** https://survey-campaign-builder-six.vercel.app
