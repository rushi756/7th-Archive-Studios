# 7TH ARCHIVE STUDIOS — Website Source Code

Frontend-only interactive portfolio and booking website for **7TH ARCHIVE STUDIOS**, built with React 19, Vite 8, TypeScript, Tailwind CSS v4, and `page-flip` (StPageFlip).

No backend server, database, authentication, or API keys are required to run this website.

---

## Included Experience

1. **Orbit Hero** — Full-viewport hero featuring the interactive 3D particle-human canvas (`particle-agent.tsx`) and orbit card navigation.
2. **Interactive 3D Portfolio Book** — Burnt-orange leather StPageFlip book on a green cutting mat with botanical canopy foliage shadows (`foliageCanopy.ts`), Our Services spread, 5 creative skill chapters (Video Editing, Reel Editing, Motion Graphics, Typography, Web Design), Social spread, and Contact page.
3. **Our Process** — Editable 4-stage creative workflow timeline.
4. **FAQ** — Expandable frequently asked questions accordion.
5. **Closing Tiles Sphere** — Rotating 3D spherical gallery displaying all 7 studio work categories with interactive tile selection and "Open in Book" navigation.
6. **Final Dark CTA & Minimal Footer** — Clean closing call-to-action with Instagram and Email links only.
7. **Booking Pages** — Single-page flows for **Book a Service** (`/book?type=service`) and **Book a Meet** (`/book?type=meeting`), with client-side validation and confirmation screens.

---

## Quick Start on MacBook (Visual Studio Code)

### Prerequisites
- **Node.js (LTS recommended — v20 or v22+)**  
  Check in Terminal: `node -v` and `npm -v`.  
  If not installed, download the LTS installer from [nodejs.org](https://nodejs.org/).
- **Visual Studio Code** — [code.visualstudio.com](https://code.visualstudio.com/).

### Steps
1. Unzip `7th-Archive-Studios-Full-Website.zip` and move the `7th-Archive-Studios` folder to your preferred location (e.g., `~/Projects/7th-Archive-Studios`).
2. Open **Visual Studio Code**.
3. Go to **File → Open Folder…** and select the `7th-Archive-Studios` folder.
4. Open the integrated Terminal in VS Code (**Terminal → New Terminal**).
5. Install dependencies:
   ```bash
   npm install
   ```
6. Start the local development server:
   ```bash
   npm run dev
   ```
7. Open the local URL shown in Terminal (by default `http://localhost:3000`) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite dev server on port `3000` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run the unit test suite in `src/lib/*.test.ts` |
| `npm run clean` | Remove the `dist/` folder |

---

## Project Structure

```text
7th-Archive-Studios/
├── index.html                  # App entry HTML + Google Fonts links
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite build & dev server configuration
├── public/
│   └── assets/
│       └── images/             # All 6 local portfolio showcase images
└── src/
    ├── main.tsx                # React root mount
    ├── App.tsx                 # Main layout & route handling (/ and /book)
    ├── index.css               # Tailwind CSS v4 import & global styles
    ├── data/
    │   ├── agencyConfig.ts     # Brand name, contact details, availability, process, closing & footer copy
    │   ├── portfolioData.ts    # Portfolio book chapters, showcase media & Closing Tiles Sphere items
    │   ├── serviceData.ts      # Studio services & category definitions
    │   ├── bookingConfig.ts    # Booking schedule/slot configuration
    │   ├── bookingPageContent.ts # Headings, labels & optional external calendar embed URL
    │   └── faqData.ts          # FAQ questions and answers
    ├── components/
    │   ├── portfolio/          # 3D StPageFlip book, covers, pages, controls & canopy shadows
    │   ├── booking/            # Service booking & meeting scheduler views
    │   ├── agency/             # Our Process & FAQ (plus optional standalone AgencyCapabilities, CaseStudiesSection, AvailabilityBadge)
    │   └── ui/                 # Orbit Hero, Particle Human, Closing Tiles Sphere & animated confirmation button
    ├── hooks/                  # Book scroll & particle pointer hooks
    ├── lib/                    # Navigation, canopy baking, particle math, validation & unit tests
    └── types/                  # TypeScript declaration for page-flip
```

---

## Customising Content & Media

- **Contact details & studio copy:** Edit `src/data/agencyConfig.ts`. Replace the placeholder values:
  - `email`: `"hello@7tharchivestudios.example"`
  - `instagramHandle`: `"@7tharchivestudios"`
  - `instagramUrl`: `"https://instagram.com"`
- **Portfolio book & Closing Tiles Sphere items:** Edit `src/data/portfolioData.ts`.
- **Services & categories:** Edit `src/data/serviceData.ts`.
- **Booking copy & optional Google Calendar link:** Edit `src/data/bookingPageContent.ts` (and `src/data/bookingConfig.ts`).
- **FAQ entries:** Edit `src/data/faqData.ts`.
- **Images:** Replace or add image files inside `public/assets/images/` and reference them with root-relative paths like `/assets/images/your-image.jpg`.

---

## Important Notes & External Resources

- **Environment variables:** None required. No `.env` file is needed for frontend-only use.
- **Google Fonts (external CDN):** `index.html` loads `Fraunces`, `JetBrains Mono`, and `Plus Jakarta Sans` from Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`). An internet connection is needed for those exact webfonts; otherwise the browser falls back to system fonts.
- **Prism Comet preloader:** Not included in this export because no `prism-comet-preloader` component file existed in the source workspace.
- **Booking submissions:** Handled purely on the client side with validation and confirmation states (no emails are sent and no backend stores submissions).
- **Optional unused components:** `src/components/agency/AgencyCapabilities.tsx`, `CaseStudiesSection.tsx`, and `AvailabilityBadge.tsx` are retained intact in `src/components/agency/` for future use, though they are not mounted on the simplified homepage.
- **Third-party libraries:** Built with open-source packages including React, Vite, Tailwind CSS, Lucide Icons, and `page-flip` (StPageFlip). Keep third-party attribution notices as applicable.

---

## Deployment

Run `npm run build` to generate a static production site in the `dist/` folder. You can deploy `dist/` to any static hosting provider (Netlify, Vercel, Cloudflare Pages, GitHub Pages, etc.) with SPA fallback routing configured to serve `index.html` for `/book`.
