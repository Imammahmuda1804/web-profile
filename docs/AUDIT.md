# Phase 0 — Baseline Audit Report

**Date:** 2026-11-26  
**Target:** Local Next.js app (`http://localhost:3000` dev / `http://localhost:3001` production build)  
**Branch:** `feat/portfolio-revamp`

---

## 1. Verified Tech Stack & Project Structure

Verified directly from `package.json`, `next.config.mjs`, and source files:

- **Framework:** Next.js `14.2.3` (App Router) with React `18.2.0`
- **Styling:** Tailwind CSS `^4` (`@tailwindcss/postcss`, configured in `app/globals.css` with `@import "tailwindcss";` and CSS variables `--background`, `--foreground`, `--card`, `--border`, `--accent`, `--muted`)
- **3D & Physics:** `three` (`0.164.1`), `@react-three/fiber` (`8.15.19`), `@react-three/drei` (`9.99.6`), `@react-three/rapier` (`1.3.1`), `meshline` (`2.0.4`), plus `public/card.glb` (2.86 MB) and `public/rapier_wasm3d_bg.wasm` (1.47 MB)
- **Animation:** `framer-motion` (`^12.23.12`), `react-intersection-observer` (`^9.16.0`), `react-scroll` (`^1.9.3`)
- **Unused dependencies in `package.json`:** `gsap` (`^3.13.0`) and `@gsap/react` (`^2.1.2`) — not imported anywhere in `app/`, `components/`, `context/`, `data/`, or `lib/`.
- **Backend / CMS:** `@supabase/supabase-js` (`^2.116.0`) in `lib/supabase.js` and `lib/portfolioStore.js` (row `id = 'main'` in `portfolio_data`, Storage bucket `'Foto Porto'`).
- **Hosting config:** `netlify.toml` is **missing** from the repository (no security headers or asset cache rules configured).
- **Linting mismatch:** `npm run lint` (`next lint`) fails interactively because `eslint.config.mjs` uses ESLint 9 flat config (`eslint-config-next@15.4.5`) while Next.js `14.2.3` expects `.eslintrc*`. Running `npx eslint .` directly exits with code 0.

### Routes
- `/` (`app/page.js`) — Client-rendered (`"use client"`) single-page portfolio with Hero, About, Experience, Projects, Tech Stack, and Connect sections. No `<footer>`, no `/projects/[slug]`, no `sitemap.xml`, no `robots.txt`.
- `/admin` (`app/admin/page.js`, `app/admin/layout.js`) — Client-side CRUD panel (`ProfileEditor`, `ExperienceEditor`, `ProjectEditor`, `TechStackEditor`, `SocialEditor`, `ImageUpload`).

---

## 2. Where Content Lives

1. **Static fallback / seed (`data/portfolio.js`):** Holds `profile`, `education`, `experiences`, `techStack`, `socialLinks`, `projects`.
2. **English translations (`data/translations.js`):** Holds UI copy (`id` & `en`) plus `portfolioFallback` for EN overrides of `profile`, `education`, `experiences`, and `projects`, merged via `getLocalizedData(data, lang)`.
3. **Database (Supabase PostgreSQL):** `lib/portfolioStore.js` fetches `portfolio_data` (`id = 'main'`) client-side on mount (`useEffect` in `app/page.js`, `ProjectsSection.jsx`, `TechStackSection.jsx`, `ConnectSection.jsx`, `app/admin/page.js`).
   - **Audit finding:** During local verification, `https://rnttpgkyvqqbesjhwbgr.supabase.co` failed DNS resolution (`net::ERR_NAME_NOT_RESOLVED`), causing **24 failed network fetch console errors** across the Playwright session and forcing the UI to fall back to `data/portfolio.js`.
   - **Important:** When deployed or connected to an active Supabase instance, any row in `portfolio_data` (`id = 'main'`) overrides `data/portfolio.js`. Therefore, DB schema compatibility must be preserved and updates provided via a seed/migration SQL script rather than silently overwriting live DB rows.

---

## 3. Baseline Performance & Bundle Metrics

### Production Build (`next build`, baseline)
- `/` First Load JS: **216 kB** (`62.7 kB` route + `87.2 kB` shared)
- `/admin` First Load JS: **159 kB** (`5.9 kB` route + `87.2 kB` shared)
- Largest lazy-loaded client chunks in `.next/static/chunks/`:
  - `080de1a6.72312a4cb3ad42f1.js`: **2,002.1 KB** (Rapier WASM physics)
  - `b536a0f1.735739bb10e9c3d3.js`: **655.6 KB** (Three.js)
  - `807.b000d9fc4d0dadbc.js`: **272.4 KB** (R3F / Drei)
  - `688-0c4fb37e907097bd.js`: **183.7 KB**
  *(Note: `@next/bundle-analyzer` is not installed in `package.json`; chunk sizes were measured directly from `.next/static/chunks/`.)*

### Production Lighthouse Baseline (`next start -p 3001`, headless Chromium)

| Metric / Category | Mobile | Desktop | Target |
|---|---:|---:|---:|
| **Performance** | **45** | **64** | >= 90 |
| **Accessibility** | **100** | **99** | >= 95 |
| **Best Practices** | **96** | **96** | >= 95 |
| **SEO** | **91** | **91** | >= 95 |
| **FCP** | 1.2 s | 0.3 s | — |
| **LCP** | **11.9 s** | 2.3 s | < 2.5 s |
| **TBT** | **2,740 ms** | **600 ms** | — |
| **CLS** | 0.001 | 0.001 | < 0.1 |
| **Speed Index** | 3.0 s | 1.3 s | — |
| **Total Byte Weight** | **15,703 KiB** | — | — |

*(INP is a field metric requiring real user interaction and is not reported by headless Lighthouse lab runs; TBT `2,740 ms` on mobile indicates severe main-thread blocking from Three.js + Rapier initialization on initial load.)*

### Key Performance Bottlenecks
1. **`public/foto-profil.png` is 10,021.5 KB (10.26 MB, 3608×4811 px)** — served via unoptimized `<img>` in `SmartImage.jsx`.
2. **Project PNGs are large and unoptimized:** `proyek-2.png` (1.43 MB), `proyek-3.png` (994 KB), `proyek-4.png` (637 KB), `proyek-6.png` (442 KB), `proyek-5.png` (287 KB), `proyek-1.png` (197 KB).
3. **3D Hero loads eagerly on initial render** regardless of device capability, screen width, or `prefers-reduced-motion`, downloading `card.glb` (2.86 MB), `rapier_wasm3d_bg.wasm` (1.47 MB), and >2.9 MB of Three.js/Rapier JS chunks, blocking the main thread for **5.3 s JS bootup / 7.2 s main-thread work** on mobile.
4. **`Lanyard.jsx` uses `<Environment preset="city">`** which attempts external network requests for HDRI assets even though `<Lightformer>` children are provided.
5. **Multiple redundant `getPortfolioData()` calls:** `app/page.js`, `ProjectsSection.jsx`, `TechStackSection.jsx`, and `ConnectSection.jsx` each fire separate Supabase requests on mount instead of sharing one fetch.
6. **`next/image` is not used anywhere** (`SmartImage.jsx`, `TechStackSection.jsx`, and `TiltedCard.jsx` all use raw `<img>`).

---

## 4. Verification of Known Issues (Playwright Screenshots & DOM Audit)

Inspected at `360×800`, `650×800`, `768×1024`, `1024×768`, `1280×800`, and `1920×1080`.

1. **Hero empty space / missing subtitle & CTA — CONFIRMED:** `370px` of empty vertical space exists below the `<h1>` inside the `800px` hero at `1280×800`. There is no static role subtitle ("Web Developer & System Analyst"), no value proposition, no proof chips, and no CTA buttons. Furthermore, when scrolled away, `{isHeroVisible && <LanyardCanvas />}` unmounts the 3D scene completely, and in Light mode the black lanyard strap overlaps the top-left `Imam Mahmuda` navbar logo.
2. **Project cards empty black — PARTIALLY CONFIRMED (Animation/Lazy-load artifact):** All `/proyek-1.png` … `/proyek-6.png` files exist and load (`complete: true`, `naturalWidth > 0`), **but** `ProjectsSection.jsx` wraps cards in `<AnimatedContent delay={0.2 * index}>` (up to `1.0 s` delay) starting at `opacity: 0` and `SmartImage` uses `loading="lazy"`. During fast scrolling / 768px capture, card #4 ("UI/UX Sistem Kasir") remained invisible (`opacity: 0`) in the screenshot.
3. **650px layout & low-contrast body text — PARTIALLY CONFIRMED:** At `650×800`, the project grid has already collapsed to 1 column (`projGridCols: 1`), and `ExperienceTimeline` stacks vertically below `md` (`768px`). However, `text-muted` (`#a1a1aa` on `#09090b` / `#18181b`, and `#64748b` on `#f8fafc` / `#ffffff`) combined with `text-sm` (`14px`) looks muted/low-contrast, and `axe-core` flagged **8 color-contrast violations** in Dark mode (`.tracking-widest`, `.shadow-lg` CTA button `text-background` on `#22d3ee`, `.border-2` button).
4. **About section layout & photo clash — CONFIRMED:** "Tentang Saya" `<h2>` sits **below** the photo inside the left column rather than above both columns, followed by a centered paragraph (`361` chars). The photo (`foto-profil.png`) has a saturated royal blue (`#0000ff`-like) studio background that clashes visually with both dark and light cyan themes.
5. **Education carousel card — CONFIRMED:** Right column renders `Carousel.jsx` showing `"Politeknik Negeri Padang | 2022 - Sekarang | Jurusan Teknologi Informasi, Program Studi Teknologi Rekayasa Perangkat Lunak (IPK 3.23)"` (contradicts CV: GPA **3.40**, **2022 - 2026**) plus SMA Negeri 3 Padang on slide 2. It is a static Framer Motion carousel, not a 3D fallback.
6. **Inconsistent project cards — CONFIRMED:** Cards 1–3 have height `585px` at `1280×800` with no CTA button (only small GitHub/tech icons), whereas cards 4–6 have height `637px` with a full-width `"Kunjungi Web"` button (even though they link to Figma, not live websites).
7. **Tech stack orphan icon — CONFIRMED:** 7 items render in a `flex-wrap` row (`[6, 1]` at `1280px`, `[5, 2]` at `1024px`, `[3, 3, 1]` at `650px`), leaving the Figma card orphaned alone on row 2 at `1280px` and `650px`.
8. **Mtix & book cover thumbnails — CONFIRMED:** `proyek-6.png` displays copyrighted *Avengers: Endgame* and *Spider-Man: No Way Home* posters. `proyek-4.png` displays the **back cover** blurb & ISBN text of *Manajemen Pendidikan* instead of a front book cover. `proyek-5.png` also shows branded Dove / Head & Shoulders images with a visible transparency checkerboard.
9. **Mixed-language headings & minimal footer — CONFIRMED:** `"Let's Connect"` and `"Download CV"` appear in Indonesian mode, and `"Saya Berpengalaman Dengan Techstack"` is mixed ID/EN. There is **no `<footer>`**, no visible email address, no copyright notice, and social links are unlabeled icon tiles (Instagram is prominently included).
10. **Fixed navbar overlap — CONFIRMED:** `Navbar.jsx` is `fixed top-0 z-50` (`67px` tall). There is no `scroll-padding-top` in `globals.css`. In Light mode at `y = 0` (`hero-1280.png`), the navbar sits transparently over the 3D lanyard strap. On `/admin`, the root `Navbar` renders directly on top of `AdminLayout`'s header (`admin-1280.png`), overlapping both titles and buttons.
11. **Duplicated text in DOM / RotatingText wrapping — PARTIALLY CONFIRMED:** `RotatingText.jsx` renders both `<span className="sr-only">` and `<span aria-hidden="true">` (intentional for screen readers, though animated character splits wrap awkwardly mid-word on dark/light hero). `Navbar.jsx` renders two `"ID / EN"` buttons in the DOM (desktop `hidden md:flex` and mobile `md:hidden`), though only one is visible at a time.

---

## 5. Content Contradictions vs. Source of Truth

| Field | Current Site (`data/portfolio.js` / `translations.js`) | Source of Truth (CV) |
|---|---|---|
| **Email** | `imammahmuda11@gmail.com` | `imammahmuda1812@gmail.com` |
| **Role Positioning** | `Fullstack Web Developer & Software Engineer` / `Backend & API Engineer` / `Open Source Contributor` | `Web Developer & System Analyst` |
| **Education Period** | `2022 - Sekarang` / `2022 - Present` | `2022 - 2026` |
| **GPA / IPK** | `3.23` | `3.40` |
| **Internship Period** | `Agustus 2025 - Sekarang` / `August 2025 - Present` | `Aug 2025 - Dec 2025` (5 months) |
| **Internship Description** | Generic Laravel & Tailwind client web modules | Built an LMS (Laravel, Filament, Next.js, MySQL) with Midtrans payment integration; ERD in Lucidchart; weekly mentor evaluations; full feature, payment, Postman API & regression testing; Trello bug tracking; Team Leader of 3 |
| **PMM 4 Exchange** | Listed in Work Experience as `"Februari - Juli 2024"` under `"Kemendikbudristek"` | Student exchange (MBKM) at **Universitas Padjadjaran**, **Feb 2024 - May 2024**; belongs in Education / Achievements, not work experience |
| **Final Project (Tugas Akhir)** | Missing from projects & experience | Multi-platform BI system for tourism destination reviews (Next.js, Flutter, NestJS, Railway/Vercel); Waterfall SDLC, UML/ERD, 48 black-box test scenarios; IndoBERTweet 90.61% accuracy, 0.9071 macro F1; 97.49% of 12,504 reviews in 52 topics; Defense 24 Aug 2026 |
| **LMS Project** | Missing from projects | Built during PT Inovindo internship (generic description, no confidential details) |
| **Certification** | Missing | BNSP AI-Based Digital Marketing (Advertising), LSP Digital Marketing Indonesia, issued 17 Sep 2026, valid 3 years |
| **Skills** | Only 7 icons (HTML, Tailwind, React, PHP, Laravel, Next.js, Figma) | Full categorized set: Analysis & Design, Database, Development, Tools, Testing (marking Tableau & Looker Studio as coursework only) |

---

## 6. Accessibility, SEO & Security Audit

### Accessibility (`axe-core` & Keyboard)
- **Color contrast (Dark mode, 8 nodes):** Cyan `#22d3ee` text/buttons fail WCAG AA when paired with `text-background` (`#09090b` on cyan button `#22d3ee` passes? Wait: Lighthouse/axe flagged `.shadow-lg`, `.border-2`, `.tracking-widest` — `#22d3ee` / `#a1a1aa` on dark card or light surface depending on theme state).
- **`label-content-name-mismatch` (Serious):** The `ID / EN` button has visible text `"ID / EN"` while `aria-label` is `"Ganti bahasa (ID / EN)"` / `"Switch language (ID / EN)"`.
- **`image-redundant-alt` (Minor, 3 nodes):** Social links in `ConnectSection.jsx` use `TiltedCard` with `altText={social.name}` and `captionText={social.name}` inside `<a>` with `aria-label="Hubungi via {name}"`.
- **Missing landmarks & skip link:** No `<main>` landmark wrapping all content cleanly with a skip-to-content link, no `<footer>` landmark, `TechStackSection` and `ProjectsSection` `<section>` lack `aria-labelledby`.
- **Modal focus trap:** `ImageModal` in `ProjectsSection.jsx` focuses the close button on open and closes on `Escape`, but does **not** trap `Tab` focus inside the modal or restore focus to the trigger button on close.
- **`prefers-reduced-motion`:** `RotatingText`, `AnimatedTitle`, `AnimatedContent`, `Carousel`, `TiltedCard`, `PixelCard`, `Magnet`, and `Lanyard` (WebGL shader & physics loop) do **not** respect `prefers-reduced-motion` (except `PixelCard`, which has a bug: line 179 checks `reducedMotion ? 0 : distance` where `reducedMotion` is a ref object, always truthy!).

### SEO
- Lighthouse SEO **91**: failed **`crawlable-anchors`** because `Navbar.jsx` uses `react-scroll` `<Link>` without `href` attributes.
- Missing `metadataBase`, `canonical`, `alternates` (`hreflang` ID/EN), Open Graph image, Twitter Card, `app/sitemap.js`, `app/robots.js`, and JSON-LD `Person` schema.
- `app/layout.js` title/description are outdated (`"Web Developer"` instead of `"Web Developer & System Analyst"`).

### Security
- **CRITICAL — Unprotected `/admin` route:** `app/admin/page.js` and `app/admin/layout.js` have **no authentication** (HTTP 200 publicly accessible to anyone). Anyone visiting `/admin` can view, edit, or reset portfolio data if Supabase RLS allows public writes.
- **CRITICAL — Permissive Supabase RLS (`supabase-setup.sql`):**
  - Lines 13–23 create `Allow public insert`, `Allow public update`, and `Allow public delete` with `using (true)` / `with check (true)` on `public.portfolio_data`!
  - Lines 31–38 create `Allow public upload` and `Allow public delete` on `storage.objects` for bucket `'Foto Porto'`!
  - Because `NEXT_PUBLIC_SUPABASE_ANON_KEY` is public in the client bundle, anyone can mutate or wipe the database and storage bucket directly via the Supabase REST API.
- **Env keys:** `.env.local` contains only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (no service-role key is exposed in client code). `.env*` is in `.gitignore`.
- **Security headers:** No `netlify.toml` exists, so `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` are not configured.
