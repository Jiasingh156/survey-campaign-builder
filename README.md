# PulseFlow — Survey Campaign Builder

A production-quality **Survey Campaign Builder** built with React, Vite, and Tailwind CSS. Designed for the AppVersal Frontend Developer Internship assignment, it provides a 3-pane SaaS workspace (navigation rail, dynamic Content & Styling editors, and an interactive Live Mobile Preview) with instant real-time synchronization and `localStorage` persistence.

## Live Demo

- **Deployment Link:** https://survey-campaign-builder-six.vercel.app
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

## Architecture & Engineering Highlights

- **Centralized Predictable State (`useReducer` + Context API):** All Content and Styling updates are handled through structured reducer actions in [`campaignReducer.js`](./src/context/campaignReducer.js) and [`CampaignContext.jsx`](./src/context/CampaignContext.jsx), enabling predictable state updates and instant Live Mobile Preview synchronization without prop drilling.
- **Defensive Persistence & Schema Normalization:** Saved `localStorage` state and imported JSON campaigns pass through `deepMergeDefaults` and `normalizeLoadedCampaign` to sanitize orphaned conditional logic targets, preserve `lottieData`, and surface quota errors cleanly in the header.
- **Safe Media & Link Handling:** [`LottieRenderer.jsx`](./src/components/ui/LottieRenderer.jsx) clones Lottie JSON payloads before rendering (preventing in-place `lottie-web` mutations) and wraps playback in an Error Boundary; [`normalizeExternalUrl`](./src/utils/styleHelpers.js) blocks unsafe `javascript:`/`data:`/`vbscript:` redirect schemes.
- **Reusable Design Primitives & Code Splitting:** UI controls (`Accordion`, `ColorInput`, `NumberStepper`, `SpacingBox`, `SegmentedControl`, `ToggleSwitch`) live in `src/components/ui/`, and [`vite.config.js`](./vite.config.js) splits `react-vendor` and `lottie-vendor` chunks for faster initial loads.

---

## Tech Stack

- **React 18** (Functional Components, Hooks, `useReducer` + Context API)
- **JavaScript (ES6+)**
- **Vite 6** (Fast HMR & optimized production bundling)
- **Tailwind CSS 3** (Consistent design system & responsive 3-pane layout)
- **Lucide React** (Modern vector iconography)
- **Lottie React** (Real-time `.json` Lottie animation rendering on Thank You pages)
- **Browser `localStorage`** (Automatic state persistence across reloads)

---

## Key Features

### 1. Content Editor
- **Introduction Page:** Dynamic survey page count stepper & presets (`1–20` pages) that automatically creates or removes Question pages while preserving existing edits, plus direct add/remove controls.
- **Question Pages:**
  - Question Title & Description (Subtitle)
  - Dynamic Options with minimum 2 options enforced, unlimited additions, and option deletion
  - Additional Comments toggle with customizable placeholder
  - Simplified Conditional Logic rules (route selected options to Thank You Page, a specific Question, or an external Redirect URL)
  - Customizable Submit / CTA button text
- **Thank You Page:**
  - Optional Enable / Disable toggle
  - Media upload supporting **PNG, JPG, JPEG, GIF, and Lottie (`.json`)** with live preview and built-in sample Lottie animation
  - Title, Subtitle, CTA button text, and Redirect action (`URL Redirect`, `Restart Survey`, `Close Survey`)

### 2. Styling Editor
- **Theme Presets:** Four selectable theme cards (**Minimal**, **Modern**, **Elegant**, **Bold**) with live mini card previews that update styling without overwriting survey content.
- **Appearance:** Card background color, individual 4-corner radii (`TL`, `TR`, `BL`, `BR`), display delay (`0–15s`), backdrop color, and backdrop opacity.
- **Question Title & Subtitle Styling:** Text color, font family, font size, font weight, font style toggles (`Bold`, `Italic`, `Underline`), alignment (`Left`, `Center`, `Right`), and 4-side margins.
- **Option List & State Styling:**
  - 4 layouts: **Radio Style**, **Checkbox Style**, **Filled Option**, and **Alternative Layout** (2-column grid)
  - Option height, bullet spacing, option spacing, and 4-corner radius
  - Independent **Selected** and **Unselected** state styling (border color, text color, background color, border width, font, size, weight, style, alignment)
- **Additional Comment Styling:** Border color, text color, background color, border width, typography, and alignment.
- **CTA Button Styling:** Full-width toggle, border/text/background colors, font, size, style, height, width, border width, 4-corner radius, alignment, and 4-side margins.
- **Cross Button Styling:** Enable/disable toggle, 5 predefined button styles, custom icon upload (`SVG/PNG/JPG/GIF`), cross/fill/stroke colors, size, and 4-side margins.
- **Thank You Page Styling:** Title & Subtitle typography/margins, uploaded image width/height/margins, and full Thank You CTA button styling.

### 3. Live Preview & Productivity Utilities
- **Device Preview Modes:** **Mobile** (default), **Tablet**, and **Desktop** viewports with proportional auto-scaling and device chrome
- Zero-latency real-time updates across all Content and Styling controls
- Interactive single-select (Radio / Filled / Alternative) & multi-select (Checkbox) option selection
- Live editable Additional Comments, Previous/Next step navigation, progress bar, and Conditional Logic evaluation
- Cross button dismiss & reopen flow, Display Delay countdown simulator, and Thank You Page CTA redirect simulation
- **Undo / Redo:** Toolbar buttons and keyboard shortcuts (`Ctrl+Z` / `Cmd+Z` and `Ctrl+Shift+Z` / `Cmd+Shift+Z`) backed by `useReducer` history with edit coalescing
- **Validated JSON Import / Export:** Strict schema validation, normalization, unsafe URL/media sanitization, inline campaign renaming, and Reset to Defaults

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
├── vercel.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── constants/
    │   ├── defaultCampaign.js       # Initial schema, font lists, option layouts, sample Lottie
    │   └── stylingPresets.js        # Minimal, Modern, Elegant & Bold styling preset themes
    ├── context/
    │   ├── campaignReducer.js       # Pure state reducer, undo/redo history, schema normalizer & logic sanitizer
    │   └── CampaignContext.jsx      # Context provider & localStorage synchronization
    ├── tests/
    │   └── campaign.test.js         # Unit tests for reducer, undo/redo, presets, import/export & style helpers
    ├── utils/
    │   ├── campaignSerialization.js # Strict JSON import validation, normalization & export builder
    │   ├── fileHelpers.js           # Image DataURL & Lottie JSON validation readers
    │   ├── storage.js               # Safe localStorage persistence helpers
    │   └── styleHelpers.js          # Style object builders for typography, buttons, radii, margins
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
5. **Run unit tests:**
   ```bash
   npm test
   ```

---

## Deployment

Deployed on **Vercel** (`Vite` preset, build command `npm run build`, output directory `dist`) with [vercel.json](./vercel.json) configured for SPA routing.

- **Live URL:** https://survey-campaign-builder-six.vercel.app
