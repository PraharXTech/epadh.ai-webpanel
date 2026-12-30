# Web App — Delivery Phases

Companion to [plan.md](plan.md). Port of the mobile app in `C:\rn\EpadhAI` to a student web app (React 19, Vite, Tailwind v4, Redux Toolkit, React Router v7, react-hot-toast, JS/JSX).

How to read this file:

- Phases are named **W0 – W14** so they are not confused with the mobile Phase 0 – 11. Each says which mobile phase it ports.
- Every phase lists the **exact mobile files** to bring over, in three kinds (see plan.md §1):
  - **Copy as is**: pure `.js`, no native imports. Copy the file, fix nothing.
  - **Adapt**: `.js` that touches a native module. Keep the exports, change the inside.
  - **Rewrite markup**: `.jsx`. Keep the hooks and logic, swap `View / Text / Pressable / FlatList` for DOM + Tailwind. `XxxScreen.jsx` becomes `XxxPage.jsx` under `pages/`.
- Paths are relative to `src/` in both repos. Mobile `src/navigation/*` is handled in W1 (routes, layouts) and is not listed per phase.
- Backend is built in parallel by PraharX, so every phase works on the **mock services** first (`USE_MOCK_API`) and flips to the real API when the endpoint exists. Same as mobile.
- Legend: `[x]` done, `[ ]` to do.

Order of value if time is short: **W1 → W2 → W3 → W4 → W5 → W6 → W7 → W8 → W9**, then W10–W12, OMR (W11) last. Same advice as mobile.

---

## Scale of the port

Counts exclude `navigation/` (9 files, rebuilt as routes and layouts in W1).

| Phase | Copy | Adapt | Rewrite markup | Total files |
|---|---|---|---|---|
| W1 | 10 | 4 | 1 | 15 |
| W2 | 1 | 0 | 13 | 14 |
| W3 | 17 | 0 | 9 | 26 |
| W4 | 9 | 1 | 23 | 33 |
| W5 | 5 | 0 | 6 | 11 |
| W6 | 13 | 1 | 14 | 28 |
| W7 | 8 | 3 | 13 | 24 |
| W8 | 12 | 0 | 15 | 27 |
| W9 | 4 | 0 | 8 | 12 |
| W10 | 6 | 0 | 7 | 13 |
| W11 | 8 | 1 | 9 | 18 |
| W12 | 15 | 3 | 19 | 37 |
| **Total** | **108** | **13** | **137** | **258** |

Mobile tests to bring across: 25 unit (`__tests__/unit`) + 29 integration (`__tests__/integration`) + `App.test.jsx`, plus `test-utils/` (`render.jsx`, `practice.js`) and `__mocks__/`. Unit tests are almost pure copies. Integration tests need the React Native Testing Library calls swapped for React Testing Library.

---

## W0 — Foundation (done)

Goal: a web project that builds and has the right shape.

- [x] Vite + React 19, JS/JSX, ESLint
- [x] `react-router-dom`, `react-redux`, `@reduxjs/toolkit`, `react-hot-toast` installed
- [x] Tailwind CSS v4 via `@tailwindcss/vite`, `src/index.css` = `@import "tailwindcss"`
- [x] `@/…` alias in `vite.config.js` + `jsconfig.json`
- [x] Folder structure mirroring mobile `src/` (empty, `.gitkeep` only), `screens` → `pages`, `navigation` → `routes` + `layouts`
- [x] `plan.md` and `phases.md`
- [ ] Remove `.gitkeep` files as folders fill up

**Done when:** `npm run dev`, `npm run build` and `npm run lint` pass. (Met.)

---

## W1 — Platform layer (3–4 days) — **done**, see notes at the end of this section

Ports mobile Phase 0 and the infrastructure half of Phase 1 (1A, 1B). Nothing visible to the student yet except the splash and the placeholder shell. Packages are installed (axios, redux-persist, lucide-react, dompurify, react-markdown, vitest, testing-library, prettier).

Install: `axios redux-persist lucide-react dompurify react-markdown` and dev `vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom prettier prettier-plugin-tailwindcss`.

Work items:

- [x] Env: `.env.development`, `.env.production`, `.env.example` with `VITE_API_BASE_URL`, `VITE_USE_MOCK_API`, `VITE_APP_VERSION`
- [x] `config/env.js` (adapt), `config/brand.js` (copy, keep `BRAND`, `SUPPORT`, `LEGAL_LAST_UPDATED`)
- [x] Decide token storage (plan.md §3 / §10 q2) and write `services/storage/secureStorage.js` with the same three exports
- [x] `api/client.js`: axios instance, bearer interceptor, single-flight refresh queue, `getErrorMessage`, `setSessionExpiredHandler`. Copy the logic, swap storage
- [x] `store/index.js` with `redux-persist` on localStorage (through our own `persistStorage` adapter, see the W3 notes), all slices registered as their phase lands, `serializableCheck` ignored actions kept, **cross-tab logout** via the `storage` event
- [x] `services/network/network.js` on `navigator.onLine` (same exports); `OfflineBanner` comes in W2
- [x] Localization: copy `localization/` (`index.js`, `locales/en.js`, `locales/hi.js`), keep the "both files have the same keys" test
- [x] Toast service: `services/alerts/alertStore.js` kept as a thin wrapper over `react-hot-toast` (`showAlert(title, message, actions, opts)` → toast for info, `ConfirmDialog` for choices). `<Toaster />` mounted once in `app/`
- [x] Router: `routes/router.jsx` (`createBrowserRouter`), `routes/routePaths.js` (single table of paths from plan.md §4), guards `RequireAuth`, `RequireExam`, `RequireSession` (redirect when a guarded in-flow page is opened directly), exported `router` for `navigate()` outside React (replaces `navigationRef`, `goHome()`)
- [x] Layouts: `PublicLayout`, `AppLayout` (sidebar + top bar + mobile bottom bar), `FocusLayout`
- [x] Sidebar: rebuild `navigation/sidebar/sidebarItems.js` as `components/layout/sidebarItems.js` with `path` instead of `tab`/`screen`; `SidebarContent`, `SidebarProvider` (drawer state for < 1024 px)
- [x] `app/BootGate.jsx` (splash, min 0.9 s, runs `bootstrapSession`) and `app/Providers.jsx` (Redux Provider, PersistGate, RouterProvider, Toaster, ErrorBoundary)
- [x] `components/feedback/ErrorBoundary.jsx` (missing on mobile too) and `pages/public/NotFoundPage.jsx`
- [x] Theme tokens in `src/styles/tokens.css` using Tailwind v4 `@theme` (brand blue `#2563eb`, semantic colours used in `sidebarItems`, radii, shadows) and **Noto Sans Devanagari** loaded
- [x] Vitest config, `tests/utils/render.jsx` (port of `test-utils/render.jsx`: store + router + providers), jest-dom setup
- [x] Prettier + Tailwind class sorting, `npm run test`, `npm run format`, a CI script (`lint`, `test`, `build`)
- [x] Decide shared-package vs copy for `utils/store/services` (plan.md §1) and record the decision here

Mobile files for this phase:

**Copy as is (pure JS)** (10)

*api*

- [x] `api/client.js`
- [x] `api/endpoints/auth.js`

*config*

- [x] `config/brand.js`

*localization*

- [x] `localization/index.js`
- [x] `localization/locales/en.js`
- [x] `localization/locales/hi.js`

*services*

- [x] `services/alerts/alertStore.js`
- [x] `services/network/ensureOnline.js`

*utils*

- [x] `utils/date.js`
- [x] `utils/greeting.js`

**Adapt (native module → web API, same exports)** (4)

*config*

- [x] `config/env.js`

*services*

- [x] `services/network/network.js` — replace `@react-native-community/netinfo`
- [x] `services/storage/secureStorage.js` — replace `react-native-keychain`

*store*

- [x] `store/index.js` — replace `@react-native-async-storage/async-storage`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (1)

- [x] `screens/SplashScreen.jsx` → `pages/SplashPage.jsx`


**Done when:** the app boots to a splash, then the public shell, hits a mock API through the real client, a logout in one tab logs out the other, lint + test + build pass in CI. (Met locally: 234 tests pass, lint has 0 errors, build passes. Not done: a hosted CI pipeline file, since there is no repo or host yet; `npm run ci` runs the same three steps.)

**W1 notes and deliberate differences**

- **Copied ahead of schedule:** all 108 pure-JS files were copied in W1 (not only the ones listed above), because copying is free and it let the whole store boot. The per-phase lists still show them under their feature phase, ticked. Their *logic* is untouched; Prettier 3 reflowed 26 of them (formatting only, spot-checked).
- **Unit tests:** all 25 mobile unit-test files were ported to `src/tests/unit` (212 tests, all pass). Changes: `jest` is aliased to `vi` in `tests/setup.js`; Jest-style `require('@/…')` calls became ES imports; `session.test.js` checks `localStorage` instead of the Keychain mock. New web tests (22): route guards, app boot, token storage, network, cross-tab logout.
- **No `SidebarProvider`:** the drawer state lives in `AppLayout`, because on the web the hamburger is in the same layout (mobile needed a context to reach the Home header).
- **`SplashScreen` became `pages/SplashPage.jsx`** and is rendered by `BootGate`, not by a route.
- **Every route exists** in `routes/router.jsx` and renders `PlaceholderPage` until its phase lands (the `phase` is shown on each placeholder).
- **Token storage** is the temporary fallback described in plan.md section 3 (access token in memory, refresh token in `localStorage`). Revisit before production (open question 2).
- **Shared package vs copy:** decided **copy** for now (plan.md section 1).
- **ESLint:** `react-hooks/purity`, `react-hooks/refs` and `react-hooks/set-state-in-effect` are warnings, not errors, because three copied hooks (`plan/hooks.js`, `omr/hooks/useOmrResult.js`, `aiTutor/hooks/useVoiceInput.js`) were written for looser mobile lint rules. Fix them when W10, W11 and W7 port those features. The 3 warnings are the only lint output.
- **Bundle:** the main chunk is about 520 kB (170 kB gzip) because every slice and the icon set load up front. Route-level code splitting is W13.
- **Prettier** uses the mobile config (single quotes, trailing commas, `arrowParens: avoid`) plus the Tailwind class-sorting plugin, so copied and new code look the same.

---

## W2 — Shared UI kit and common components (3–4 days) — **done**, see notes at the end of this section

Ports the mobile `components/` tree and the unfinished mobile Phase 0 "shared UI kit".

- [x] Build the kit once, then reuse: `Button, Card, Chip, Badge, Avatar, Tabs (+ TabPanel), Modal, ConfirmDialog, Skeleton, EmptyState, ErrorState, ProgressBar, ScreenHeader` (the text field is `forms/TextField`, see notes)
- [x] `AlertHost` + `CustomAlert` collapse into `app/AlertHost` + `components/feedback/ConfirmDialog` + toasts (mobile `customAlert.test.jsx` ported to the new behaviour as `tests/integration/alertHost.test.jsx`)
- [x] `FeatureGate` and `usePaywall()` (navigates to `/membership?feature=…`)
- [x] `OfflineBanner` wired to `useNetwork` (done in W1)
- [x] Icon helper: `AppIcon` maps the mobile string ids to `lucide-react` components (all 75 icons verified to exist)
- [x] `components/charts/`: `BarChart` and `Ring` (DOM and SVG, no chart library). A line chart is not built; add it in W10 if the Performance page needs one
- [x] Storybook is **not** planned; the dev-only `/dev/ui` route shows every component instead
- [x] Eyeball the `/dev/ui` gallery at 360 / 768 / 1280 px in a real browser (done with Edge: no horizontal scroll at any width, no console errors, the modal keeps Tab inside and returns focus to its button on Escape)

Mobile files for this phase:

**Adapt (not a pure copy after all)** (1)

- [x] `hooks/usePaywall.js` — the mobile hook took a `navigation` argument, so it was rewritten around `useNavigate()`; it is listed as "copy" in the W1 count only because it has no native import

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (13)

*components*

- [x] `components/common/AlertHost.jsx` → `app/AlertHost.jsx`
- [x] `components/common/AppIcon.jsx`
- [x] `components/common/BrandLogo.jsx`
- [x] `components/common/CustomAlert.jsx` → `components/feedback/ConfirmDialog.jsx`
- [x] `components/common/NoticeBanner.jsx`
- [x] `components/common/OfflineBanner.jsx`
- [x] `components/common/ProgressBar.jsx`
- [x] `components/common/ScreenHeader.jsx`
- [x] `components/common/ScreenLoader.jsx`
- [x] `components/common/SectionHeader.jsx`
- [x] `components/forms/TextField.jsx`
- [x] `components/gating/FeatureGate.jsx` (no React Native in it, copied unchanged)

*screens*

- [x] `screens/PlaceholderScreen.jsx` → `pages/PlaceholderPage.jsx` (done in W1)

**New on the web (no mobile equivalent):** `components/ui/{Button, Card, Chip, Badge, Avatar, Tabs, Modal}.jsx`, `components/feedback/{EmptyState, ErrorState, Skeleton}.jsx`, `components/charts/{BarChart, Ring}.jsx`, `pages/dev/UiGalleryPage.jsx`.

**Done when:** a dev-only UI gallery page shows every component in light layout at 360 / 768 / 1280 px, with keyboard focus visible and dialogs trapping focus. (Met: checked in a real browser, plus 48 automated tests.)

**W2 notes and deliberate differences**

- **One text input, `forms/TextField`:** the plan listed both `ui/Input` and `TextField`. They are the same thing, so there is only `TextField`. It requires a `label` (visible, or `hideLabel` for screen readers only), wires `aria-invalid` / `aria-describedby` to the error text, and takes `type="password"` for the show/hide toggle (mobile used `secureTextEntry`).
- **`PageHeader` is `ScreenHeader`:** same name as mobile. Back goes one step in history, or Home when the page was opened directly (no history).
- **`BottomSheet` / `Drawer` are `Modal` with a `placement`** (`center`, `bottom`, `right`). `bottom` is a sheet on phones and a centered dialog from 640 px up. The W4 material sheets reuse it.
- **Alerts:** a plain notice (one OK button, nothing to run) is now a **toast**; only a real choice opens a `ConfirmDialog`. `showAlert()` callers do not change.
- **`Modal` is hand-rolled** (portal, focus trap, Escape, scroll lock, focus restore) instead of the native `<dialog>`, because jsdom does not implement `showModal()` and the tests need to run.
- **`usePaywall()` has no `navigation` argument** any more.
- **Test setup** now stubs `matchMedia` (jsdom lacks it; `react-hot-toast` calls it).
- **Bundle size** is unchanged (about 521 kB / 171 kB gzip): the gallery is behind `import.meta.env.DEV` and is not in the production build.

---

## W3 — Auth, session and exam selection (3–4 days) — **done**, see notes at the end of this section

Ports mobile Phase 1. Mobile status was "done except FCM"; web does the same and **adds the real Google sign-in wiring** (plan.md §10 q5).

- [x] Login page (mobile + OTP), OTP page (6 boxes over one real input: paste, `autocomplete="one-time-code"`, 30 s resend, change number), shared `AuthLayout` (banner on top on phones, split screen from 1024 px)
- [x] `/login/otp` without `location.state.mobile` redirects to `/login`
- [x] Session bootstrap: `bootstrapSession` thunk copied (tested by the ported `session.test.js`). The refresh-once-on-401 logic is the copied API client; no web test exercises it yet
- [x] Route flow: no token → `/login`; no exam → `/onboarding/exam`; else the app. The page the student wanted is remembered (`location.state.from`) and used after login. Tested: guards, the remembered link, and the whole login → OTP → exam → Home journey
- [x] Exam selection: searchable list, multi-exam as on mobile, first-run page with a **Log out** link (new, for a wrong account), "change exams" page at `/exams/select`
- [x] Change exams **from Profile** (the "Manage exams" link on the Profile exam card, added in W12)
- [x] Logout: best-effort `POST /auth/logout` to revoke the session (new on web, mobile never did this), then tokens cleared, every slice reset on `auth/logout`, other tabs follow
- [x] Google sign-in: three modes (mock button in mock mode; Google's own button when `VITE_GOOGLE_CLIENT_ID` is set; disabled with a note when it is not). **Not tested against real Google**: the real mode is unit-tested with a stubbed `window.google`, and the backend endpoint `POST /auth/google { idToken }` is a new contract to agree with PraharX
- [x] Port: `session.test.js`, `validation.test.js`, `multiExam.test.js` (all in W1) and `examSelection*.test.jsx` → `tests/integration/examSelection.test.jsx` + `authFlow.test.jsx`

Mobile files for this phase:

**Copy as is (pure JS)** (17)

*auth*

- [x] `features/auth/hooks/useCountdown.js`
- [x] `features/auth/services/authService.js` — two web additions: `loginWithGoogle({ idToken })` real branch, `revokeSession()`
- [x] `features/auth/store/authSlice.js` — `logoutUser` now calls `revokeSession()` first
- [x] `features/auth/store/sessionThunks.js`
- [x] `features/auth/utils/confirmLogout.js`

*exams*

- [x] `features/exams/hooks/useExamFilter.js`
- [x] `features/exams/services/examService.js`
- [x] `features/exams/services/mockExamContent.js`
- [x] `features/exams/store/examSlice.js`
- [x] `features/exams/utils/examContent.js`

*hooks*

- [x] `hooks/useExamLoader.js`

*store*

- [x] `store/selectors/authSelectors.js`
- [x] `store/selectors/examSelectors.js`
- [x] `store/selectors/userSelectors.js`

*user*

- [x] `features/user/services/userService.js`
- [x] `features/user/store/userSlice.js`

*validation*

- [x] `validation/authValidation.js`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (9)

*auth*

- [x] `features/auth/components/AuthLayout.jsx`
- [x] `features/auth/components/CountryCode.jsx`
- [x] `features/auth/components/GoogleButton.jsx`
- [x] `features/auth/components/OtpInput.jsx`
- [x] `features/auth/screens/LoginScreen.jsx` → `features/auth/pages/LoginPage.jsx`
- [x] `features/auth/screens/OtpScreen.jsx` → `features/auth/pages/OtpPage.jsx`

*exams*

- [x] `features/exams/components/ExamCard.jsx`
- [x] `features/exams/components/ExamFilterChips.jsx`
- [x] `features/exams/screens/ExamSelectionScreen.jsx` → `features/exams/pages/ExamSelectionPage.jsx`

**New on the web:** `features/auth/hooks/useGoogleIdentity.js` (loads Google Identity Services), `tests/utils/renderWithRealStore.jsx`.

**Done when:** a new user can sign in with OTP, choose an exam, reload the tab and land on Home; logout wipes everything in all tabs; an expired token refreshes silently. (Met in a real browser at 393 px and 1280 px: login → OTP → exam → Home, then a reload keeps the session, with no console errors; also checked on the production build. Cross-tab logout and the logout revoke call are covered by automated tests, not by a two-window browser test. The silent token refresh against a real API is still untested.)

**W3 notes and deliberate differences**

- **Bug found by opening it in a browser (and fixed):** the first build showed a blank page in the browser dev server (`storage.getItem is not a function`). `redux-persist/lib/storage` is CommonJS and its default import arrives as a module wrapper under Vite's browser dev server, while Vitest resolves it fine, so all tests had passed. The store now uses our own `services/storage/persistStorage.js` (an async `localStorage` wrapper with an in-memory fallback). A unit test fails the build if anything imports `redux-persist/lib/storage` again.
- **Real-browser smoke test added:** `npm run e2e` (`e2e/smoke.mjs`, Playwright driving the Edge or Chrome already installed, no browser download) runs the journey at phone and desktop width and fails on any console error. Start `npm run dev` first. For the production bundle: `VITE_USE_MOCK_API=true npx vite build`, `npx vite preview --port 4173`, then `BASE_URL=http://localhost:4173 npm run e2e` (the normal production env has the mock API off, so the journey cannot log in without that override). This is the seed of the W14 Playwright suite.
- **Auth layout, checked in the browser:** on phones the whole banner sits behind the content and the form starts where its white wave begins (as on mobile); on desktop the banner fills the left half, scaled so the picture fills the panel. The first version overlapped the logo with the illustration; found by screenshot and fixed.
- **OTP input is one real `<input>`** with six decorative boxes drawn over it, not six inputs. Paste, SMS autofill and screen readers just work. It has **no `maxLength`** on purpose: a browser would cut a pasted `482 915` to 6 characters before the space is stripped, losing a digit (a test found this).
- **Direct visit to `/login/otp`** (no number in router state) goes to `/login`. Back and "Change" go one step in history, or to `/login` when there is none.
- **`/exams/select` is a full page** (no sidebar or tabs), not a modal route as plan.md §4 first said: it has its own sticky Save bar, which would clash with the bottom tab bar.
- **Login and OTP skip `PublicLayout`** (they bring their own full-bleed layout), so the router lists them separately from Terms and Privacy.
- **Login banner** was a 1.6 MB PNG in the mobile app. It is a 53 KB WebP here (`src/assets/images/authbanner.webp`, converted with `sharp`). Convert the other mobile banners the same way when their pages arrive (HeroBanner, Membership).
- **Mock mode OTP rules** are unchanged from mobile: any 6 digits work, `000000` is rejected.
- **Env:** new optional `VITE_GOOGLE_CLIENT_ID` (see `.env.example`).
- **Test isolation:** the token cache is in memory, so the full-flow tests call `clearTokens()` in `beforeEach` as the real logout does.

---

## W4 — Syllabus and study material (4–5 days) — **done**, see notes at the end of this section

Ports mobile Phase 2. Same mock syllabus tree and material, progress computed in the app.

- [x] Routes `/syllabus`, `/syllabus/:examId/:subjectId`, `…/:chapterId`, `/topics/:topicId`, `/material/:itemId`, `/study-material`. When no single exam is selected the URL says `all` where mobile passed `undefined`
- [x] Desktop: a **chapter outline rail** on the topic page (the other topics of the chapter, this one highlighted). The full "syllabus tree on the left" split view from the plan was **not** built: the pages are separate drill-down pages with two-column lists on tablet and desktop
- [x] Topic detail tabs (Study Material, Practice Test, Ask) with the tab kept in `?tab=`; Mark complete
- [x] Material viewer: **PDF** (pdf.js through `react-pdf`, lazy-loaded, pages drawn on demand, zoom, page counter, resume), **HTML** (DOMPurify, text-size control, scroll progress, resume), **video** (native `<video>`, resume, progress)
- [x] Locked chapters / topics → `/membership?feature=fullSyllabus`
- [x] Syllabus progress numbers (completed, pending, per subject, overall): the copied selectors, shown on the Syllabus page
- [ ] Home progress ring and subject count wiring (the Home page is W6)
- [ ] Not done on mobile either: auto-complete a topic when its material is finished, real offline download (the Download button only marks it saved)
- [x] Port: `syllabus.test.js`, `material.test.js` (W1), `syllabusFlow`, `materialScreen` → `materialPage`, `materialViewer`, and the mobile `studySessionHook` test

Mobile files for this phase:

**Copy as is (pure JS)** (9) — all done in W1

- [x] `features/material/hooks/useMaterial.js`, `services/materialService.js`, `store/materialSlice.js`, `utils/format.js`
- [x] `store/selectors/materialSelectors.js`, `store/selectors/syllabusSelectors.js`
- [x] `features/syllabus/hooks/useSyllabus.js`, `services/syllabusService.js`, `store/syllabusSlice.js`

**Adapt (native module → web API, same exports)** (1)

- [x] `hooks/useTimeOnScreen.js` — `AppState` → Page Visibility (`services/page/visibility.js`)

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (23)

*material*

- [x] `components/BottomSheet.jsx` (on `ui/Modal` placement `bottom`), `HtmlViewer.jsx`, `ItemActionSheet.jsx`, `MaterialBanner.jsx`, `MaterialRow.jsx`, `MaterialTypeIcon.jsx`, `PdfViewer.jsx`, `SelectorPill.jsx`, `SmallProgressRing.jsx`, `SubjectPickerSheet.jsx`, `SubjectSection.jsx`, `TypeFilterBar.jsx`, `VideoPlayer.jsx`, `ViewerMessage.jsx`
- [x] `screens/MaterialScreen.jsx` → `pages/MaterialPage.jsx`
- [x] `screens/MaterialViewerScreen.jsx` → `pages/MaterialViewerPage.jsx`

*syllabus*

- [x] `components/Badges.jsx`, `SubjectBadge.jsx`, `SyllabusRow.jsx`
- [x] `screens/ChapterListScreen.jsx` → `pages/ChapterListPage.jsx`
- [x] `screens/SubjectListScreen.jsx` → `pages/SubjectListPage.jsx`
- [x] `screens/TopicDetailScreen.jsx` → `pages/TopicDetailPage.jsx`
- [x] `screens/TopicListScreen.jsx` → `pages/TopicListPage.jsx`

**Pulled forward from later phases (needed by these pages):** `features/study/hooks/useStudySession.js` (W6, adapted: `AppState` → Page Visibility, touch → pointer / key / wheel / scroll handlers, no `navigation` argument) and `features/practice/components/PracticeCard.jsx` (W5). Their W5 / W6 checklists are ticked accordingly.

**Done when:** a student can drill Exam → Subject → Chapter → Topic, read PDF/HTML/video, mark complete and see overall and subject progress update; refresh keeps the place. (Met. Checked in a real browser at 393 px and 1280 px, on the dev server and on the production bundle: syllabus → topic → article (text size changes) → PDF (a page is painted) → video loads → a topic link opened cold after a reload. 363 automated tests pass. Progress shown on **Home** waits for W6.)

**W4 notes and deliberate differences**

- **Deep links work.** Mobile pages assume the syllabus and material are already loaded (the student got there from a tab). On the web anyone can open `/topics/t-number-types` or `/material/m1` cold, so every page loads the data it needs and shows a spinner meanwhile (a test covers it, and so does the browser smoke test).
- **PDF host needs CORS.** pdf.js fetches the file itself, so the server (S3 / CDN) that hosts study PDFs must send `Access-Control-Allow-Origin` for the web app's origin. Without it the viewer shows "Couldn't open this PDF". **Add this to the list for PraharX.** The sample PDF used by the mock (Mozilla's, 14 pages) allows it; the mock says "45 pages", which is just mock text.
- **pdf.js is loaded only when a PDF is opened** (a separate chunk plus a 1.27 MB worker file). Pages are drawn when they come near the screen, so a 200-page paper does not paint 200 canvases. Reading progress is "the page in the middle of the view / page count", as on mobile.
- **Article HTML goes through DOMPurify** before it is shown (scripts, `onerror=`, `javascript:` links are removed, links open in a new tab with `noopener`). The mobile renderer had no scripting engine; a browser does. A test attacks it.
- **Video** uses the browser's own controls (speed, fullscreen, picture-in-picture). HLS streams (`.m3u8`) are **not** supported by Chrome / Edge / Firefox without `hls.js`; add it if the backend serves HLS. The mock videos are public MP4 files.
- **`FocusLayout` is now a fixed-height shell** (`h-dvh`, the page scrolls inside `<main>`), which is what lets the viewers keep their own scroll area for progress and resume.
- **Main bundle** grew to about 607 kB (200 kB gzip) with DOMPurify and the new pages. Code splitting of the pages is W13.
- **Inherited quirk (not fixed):** a load that is still running when the student logs out (the mock takes 500 ms) fills the store again just after the reset. Mobile has the same logic. It only repopulates public exam content, not personal data, but it is worth fixing in the slices when the real API lands (ignore a result whose request started before the logout).
- **Test helpers added:** `renderWithRealStore({ routes })` for multi-page flows, `tests/utils/examData.js`, and `ResizeObserver` / `IntersectionObserver` stand-ins in the test setup. `react-pdf` is replaced by a stand-in in tests because jsdom cannot draw canvases; the real pdf.js is exercised by `npm run e2e`.
- **Ids are not guessable in tests:** the PDF / row buttons are named by prefix (`/^Number System – Complete Notes/`) because the download and "more options" buttons contain the same title.

---

## W5 — Practice tests (4–5 days) — **done**, see notes at the end of this section

Ports mobile Phase 3. Two modes: **Practice** (instant answer + explanation) and **Timed test** (1 min/question).

- [x] Routes `/practice/:topicId` (setup), `/practice/session`, `/practice/result`. No separate guard component: a session page with no session sends the visitor to `/tests`; a result page with no result says so (as mobile did)
- [x] Setup: mode, 5 or 10 questions, question source (bank / AI-generated), free-questions-left line, resume banner, recent attempts
- [x] Session: question card, options, progress, previous / next / skip, bookmark; timed test adds the countdown, mark for review, clear answer, auto-submit at zero and the palette (a side panel from 1024 px, a sheet on phones)
- [x] **Web additions:** keyboard shortcuts (`1–5` / `A–E` choose, `←` `→` / `P` `N` move, `M` marks in a timed test), leave guard (header arrow, browser Back, sidebar links all ask first), tab-close guard for **timed** tests, the session survives a reload
- [x] Result: score, accuracy, correct / wrong / skipped, time, review with explanations, filters, retry missed, new test, Done
- [x] Daily question limit from entitlements: the set is cut to what is left; at zero the Start button becomes "Daily limit reached · See Pro" and opens the paywall
- [x] AI-generated source + "AI" badge + "Report wrong question": shown, not hidden. The mock `fetchAiQuestions` already exists in the copied service, so there was nothing to wait for
- [x] Port: `practice.test.js` (W1), `practiceFlow` → `tests/integration/practicePages.test.jsx` (32 tests), `test-utils/practice.js` → `tests/utils/practice.js`

Mobile files for this phase:

**Copy as is (pure JS)** (5) — all done in W1

- [x] `features/practice/services/practiceService.js`, `store/practiceSlice.js`, `utils/scoring.js`
- [x] `store/selectors/attemptStatsSelectors.js`, `store/selectors/practiceSelectors.js`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (6)

- [x] `features/practice/components/AiBadge.jsx`
- [x] `features/practice/components/PracticeCard.jsx` (done in W4)
- [x] `features/practice/components/ReportQuestionButton.jsx`
- [x] `features/practice/screens/PracticeResultScreen.jsx` → `pages/PracticeResultPage.jsx`
- [x] `features/practice/screens/PracticeSessionScreen.jsx` → `pages/PracticeSessionPage.jsx`
- [x] `features/practice/screens/PracticeSetupScreen.jsx` → `pages/PracticeSetupPage.jsx`

**New on the web:** `features/practice/components/QuestionPalette.jsx` (also reusable for W8), `hooks/useGoBack.js`.
**Pulled forward from W7:** `features/aiTutor/components/AskAiQuestionButton.jsx` (the result page needs it; it opens `/ask` with the question in router state).

**Done when:** a student can run a practice test and a timed test, see explanations and results, reload mid-test and resume, and hit the daily limit. (Met. Checked in a real browser at 393 px and 1280 px, on the dev server and the production bundle: a keyboard answer shows its explanation, leaving asks first, a reload mid-test resumes it, finishing shows the result, a timed test shows its countdown. 401 automated tests pass.)

**W5 notes and deliberate differences**

- **Bug found in the browser and fixed, affecting every page:** "can I go back?" was decided with `location.key === 'default'`, which is only true for the first page of the document. After the setup page was replaced by the session page the key was no longer `default`, so on a directly opened session the back arrow called `navigate(-1)` into nothing and **no leave prompt appeared**. All pages now use one hook, `hooks/useGoBack.js`, which reads React Router's own history index (and falls back to the key rule only under the in-memory test router). Applied to `ScreenHeader`, the auth pages, the exam picker, the material viewer and the practice pages; it has its own tests, including the exact "first page was replaced" case.
- **Palette accessibility:** the current question keeps `aria-current` even after it is answered (a test caught that it was lost).
- **Accuracy** on the result page is correct answers over **answered** questions (so 1 right out of 1 answered is 100%, with 4 skipped), the same as mobile.
- **Enter is not a shortcut.** The plan listed "Enter next", but Enter already activates whichever button has focus, so using it for Next would fight the browser. `→` / `N` move forward instead.
- **Tab-close warning only for timed tests.** An untimed session is saved and resumes after a reload, so a warning would only be friction. A timed test's clock keeps running, so it gets one.
- **Practice timing is the browser's clock**, as on mobile (`Date.now()`). Mock tests (W8) use the server clock.
- **Sticky action bars** on the setup and result pages sit above the phone tab bar (they used to slide under it).
- **Ask epadh.ai prompts travel in router state**, not the URL (they are long). After a reload the state is gone and the chat opens empty; W7 reads `location.state.initialPrompt`.
- **Test notes:** the daily-limit test is last in its file because it uses up the day's allowance for the shared store. Option buttons are found by their text (`option()` helper) because their accessible name also starts with the letter A–E.

---

## W6 — Home, activity, study tracker and streak (4–5 days) — **done**, see notes at the end of this section

Ports mobile Phase 4 (4A–4E). **Several Phase 4 items are marked done in mobile `phase.md` but are not in the mobile code** (plan.md §9). They were built here from that text, not copied: the streak rules, the Streak page, and the Today's Plan / Study Time / Streak cards on Home.

Present on mobile (ported):

- [x] Home page: greeting, hero banner ("Start Learning" resumes the last activity, or opens the syllabus), OMR card, quick actions, preparation progress + ring, Continue Learning, Weak Topics (Pro teaser for Free), Popular exams, motivation banner, first-load skeleton, a Refresh button, a quiet re-fetch on arrival when the data is over 2 minutes old
- [x] `activity` slice + debounced write; Continue Learning deep-links to the topic / the material file / the practice test in progress (or its setup)
- [x] `studySessions` slice, `useStudySession` (done in W4), `sessionClock`, tab-close recovery, sync queue
- [x] `useReconnectSync`, now mounted in the app shell (queued study sessions and a mock's pending rank are sent when the browser comes back online)

New on the web (built from the `phase.md` text):

- [x] `features/study/utils/streak.js`: a day counts at ≥ 10 minutes studied or ≥ 1 finished practice set; current, longest, at-risk; calendar, 7-day and 4-week numbers; 14-day history. 24 unit tests: the 10-minute edge (599 s no, 600 s yes), a practice set alone, several sessions in a day, a missed day, the same day twice, the at-risk day, midnight rollover, longest vs current, month / year boundaries, leap day
- [x] `/streak` page: flame, current and longest run, today's progress toward 10 minutes, month calendar (previous / next month), 7-day and 4-week bars, days studied / sessions / total time, 14 days of sessions grouped by day with the topic or material name
- [x] Home **Today's Study Plan** card: reuses the Plan feature's `usePlan()` (study 25 / practice 15 / mock 30 minutes today), each task ticks itself off from real activity and opens its page; empty state links to the syllabus
- [x] Home **Study Time** card (minutes today against the daily goal, default 60) and **Streak** card (days, and a hint: "Study 6 more min today to keep it" when the run is at risk)
- [ ] Streak-at-risk reminder at 8 pm: nothing yet. Browsers cannot schedule reminders for a closed page, so it arrives with Web Push in W12 (the in-tab version was judged not worth building alone)

Mobile files for this phase:

**Copy as is (pure JS)** (13) — all done in W1; two web changes: `useHome` and `useContinueLearning` take no `navigation` argument any more (see notes)

*activity* `hooks/useContinueLearning.js` (web version), `services/activityService.js`, `store/activitySlice.js` · *home* `hooks/useHome.js` (web version), `services/homeService.js`, `store/homeSlice.js` · *hooks* `hooks/useReconnectSync.js` · *store* `selectors/activitySelectors.js`, `homeSelectors.js`, `studySelectors.js` · *study* `services/studyService.js`, `store/studySlice.js`, `utils/sessionClock.js`

- [x] all 13

**Adapt (native module → web API, same exports)** (1)

- [x] `features/study/hooks/useStudySession.js` (done in W4)

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (14)

- [x] `features/home/components/` `AskAiButton`, `ContinueLearning`, `GreetingSection`, `HeroBanner`, `HomeSkeleton`, `MotivationBanner`, `OmrScannerCard`, `PopularExams`, `PreparationProgress`, `QuickActions`, `WeakTopicsCard`
- [x] `features/home/components/ProgressRing.jsx` → the shared `components/charts/Ring` (built in W2), no separate file
- [x] `features/home/components/HomeHeader.jsx` → not ported: the logo, menu and bell live in the app's `TopBar` (W1), which now shows the unread count
- [x] `features/home/screens/HomeScreen.jsx` → `features/home/pages/HomePage.jsx`

**New on the web:** `features/home/components/{StudyPlanCard, StudyTimeCard, StreakCard}.jsx`, `features/study/{utils/streak.js, hooks/useStreak.js, hooks/useStudyHistory.js, components/StreakHeatmap.jsx, pages/StreakPage.jsx}`, `features/plan/utils/taskLinks.js`, `hooks/useToday.js`, `store/selectors/streakSelectors.js`, `tests/utils/study.js`.

**Done when:** Home matches the proposal's dashboard list in the plan's order, works offline from cache, updates after study or practice, Continue resumes to the exact place, and the streak is right across a week of mixed use. (Met in tests and in a real browser at 393 px and 1280 px, dev server and production bundle: Home shows its cards in order without sideways scrolling, today's practice set starts a streak, the Streak page shows the calendar. Seeded data gave the expected numbers: 4-day run with a gap, 25 of 60 minutes, 6 history rows with the 20-day-old session left out. 472 automated tests pass. Not checked: a real week of use, and the streak across a real midnight in a browser; the midnight rollover is covered by fake-timer tests.)

**W6 notes and deliberate differences**

- **Three bugs found while building, all fixed:**
  1. **`useHome` sent its first request twice.** Two effects each decided to load before either could see the other's result. Found by the ported loading tests. There is now one place that decides.
  2. **Home was wider than a phone screen**, clipping the banner and the OMR card. A CSS grid's single column grows to fit its widest child unless it is `minmax(0, 1fr)` (`grid-cols-1`). Found by a screenshot; the browser smoke test now checks for sideways scrolling on Home and Streak.
  3. **A silent background refresh marked the page busy** and spun the Refresh icon. Only a user-triggered refresh does that now, as on mobile.
- **Date rolls over by itself.** `hooks/useToday.js` changes "today" at midnight while the page is open, and when a hidden tab is shown again after a night. Mobile only moved on at the next study activity or refresh (its documented limit).
- **Home layout:** one column on phones in the plan's order; from 1024 px the cards pair up two to a row (progress / plan, time and streak / continue, weak topics / popular exams).
- **The plan card uses `usePlan()`**, not a second rule set, so Home and the Plan page (W10) can never disagree. The 25 / 15 / 10 minute split in `phase.md` is not what the existing planner produces (it gives study 25, practice 15, mock 30 and revise when a topic is done); the existing planner wins.
- **Streak counts practice sets, not mock tests, as a "set".** Time in a timed test or mock still counts as study minutes, because those sessions are tracked. Thresholds (10 minutes, 1 set) are the `phase.md` suggestion, still to confirm with PraharX.
- **Local time, not IST.** Days follow the browser's clock until the server computes the streak (a visitor can change their clock, so the server must own it).
- **Floating Ask button is not draggable.** Mobile let you move it so it never covers content; on the web it is a small fixed link, and dragging would break keyboard use.
- **Popular exams:** "View All" opens the exam picker (it did nothing on mobile); the tiles are not links, as on mobile.
- **Bell badge** moved to the `TopBar` and the unread count is fetched once when the logged-in shell loads, instead of in Home.
- **Images:** the hero banner (1.9 MB) and the Ask icon (1.5 MB) are now WebP (30 kB and 12 kB).
- **Bundle:** main chunk about 667 kB (217 kB gzip). The PDF viewer is a separate lazy chunk. Page-level splitting is W13.
- **Test notes:** `tests/utils/study.js` records a finished session at any day and time through the real actions; the shared store means Home tests reset it with `logout()` where a counted day would leak.

---

## W7 — Ask AI tutor (6–7 days) — **done**, see notes at the end of this section

Ports mobile Phase 5. Mock services; the AI key never in the bundle.

- [x] Route `/ask` with `?topicId=` `&topicName=` `&q=` deep links, and router state `{ topicId, topicName, initialPrompt }` for long prompts. The question is removed from the address once it is sent, so a reload never asks it twice
- [x] Chat: bubbles, typing indicator, **markdown** (`react-markdown`, no raw HTML, links open in a new tab), copy, thumbs up / down, conversation history (sheet, 20 chats, persisted), retry row for a failed reply, quick-prompt chips, empty state, delete chat (with confirmation), Enter sends / Shift+Enter adds a line
- [x] Quota chip ("8/10 left today"); at 0 → an upgrade dialog (Not now / See Pro → `/membership?feature=ai`); a server 429 shows the same dialog; `ensureOnline` guard on text, photo and voice
- [x] **Photo doubt:** file chooser (a phone is offered Camera or Gallery, a laptop goes straight to files), paste a screenshot into the box, crop dialog (`react-easy-crop`), preview sheet with an optional note, compressed to 1600 px / JPEG 0.8
- [x] **Voice:** Web Speech API with a live transcript, Hindi / English toggle, editable text before sending, "Send"; the mic is disabled with an explanation in a browser without speech recognition. **Spoken replies:** speaker toggle with stop, long answers read in pieces
- [x] "Ask epadh.ai" entry from the topic page's Ask tab and from each reviewed question on the result page
- [x] The open mobile item: the same button on the **live** practice explanation (after answering, with the question, the student's choice and the right answer)
- [x] Port: `aiTutor.test.js` (W1), `askAiChat` → `tests/integration/askAiChat.test.jsx` (46 tests)

Mobile files for this phase:

**Copy as is (pure JS)** (8) — done in W1; web changes below

- [x] `features/aiTutor/hooks/usePhotoDoubt.js` (adds `addFile` for pasted photos, stores the small thumbnail in the message)
- [x] `features/aiTutor/hooks/useVoiceInput.js` (adds `supported`, `onEnd`, browser wording; removes a ref write during render)
- [x] `features/aiTutor/services/aiTutorService.js` (429 → quota message), `services/doubtService.js` (browser `FormData` with a Blob, 429 → quota message)
- [x] `features/aiTutor/store/aiTutorSlice.js` (a reply goes to the chat it was asked in), `utils/questionPrompt.js`, `utils/quickPrompts.js`
- [x] `store/selectors/aiTutorSelectors.js` (the chat list is memoized)

**Adapt (native module → web API, same exports)** (3)

- [x] `features/aiTutor/services/ttsService.js` — `react-native-tts` → `speechSynthesis`
- [x] `features/aiTutor/services/voiceService.js` — `@react-native-voice/voice` → Web Speech API
- [x] `services/media/photoPicker.js` — `react-native-image-crop-picker` → file chooser + crop dialog + canvas (also serves OMR and the profile photo)

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (13)

- [x] `components/` `AskAiQuestionButton` (W5), `ChatBubble`, `ChatComposer`, `ConversationHistorySheet`, `EmptyChatState`, `MessageText`, `PhotoPreviewSheet`, `QuickPromptChips`, `QuotaChip`, `RetryRow`, `TypingBubble`, `VoiceOverlay`
- [x] `screens/AskAiChatScreen.jsx` → `pages/AskAiChatPage.jsx`

**New on the web:** `services/media/{imageTools, filePicker, cropRequests, imageRegistry}.js`, `components/feedback/CropDialog.jsx`, `app/CropHost.jsx`.

**Done when:** a Free user can chat, send a photo, use voice (where supported), hit the daily limit and see the upgrade dialog; the same page works on a phone-sized browser. (Met in tests and in a real browser at 393 px and 1280 px, dev server and production bundle: a quick prompt gets a formatted answer, a typed question is sent, a photo goes through file chooser → crop → preview → reply, a reload keeps the chat and its photo, the voice overlay opens, running out of questions offers Pro. 592 automated tests pass. **Not checked with real sound:** the browser smoke test uses a fake microphone, so actual recognition (Hindi / English accuracy) and actual speech output (voice quality, whether the PC has a Hindi voice) have not been heard.)

**W7 notes and deliberate differences**

- **Bugs found and fixed (three were inherited from mobile):**
  1. **A reload dropped the chat.** The saved chats survive but "which one is open" does not, so `/ask` opened an empty chat. A cold load now reopens the latest chat for the topic.
  2. **An AI reply was written to whichever chat was open when it arrived**, not the chat it was asked in: switching chats while waiting put the answer in the wrong chat, and a reply landing after a logout was counted against the next person's daily allowance. Replies now carry their chat id and are dropped if that chat is gone. (Regression tests in `aiTutorReplies.test.js`.)
  3. **`selectConversationList` built a new array on every call**, re-rendering the page on every store update (React Redux warned about it). It is memoized.
  4. **First open of a PDF failed once on a fresh `npm run dev`** ("504 Outdated Optimize Dep"): Vite discovered `react-pdf` late and invalidated the rest. `optimizeDeps.include` in `vite.config.js` now lists the lazily loaded packages.
- **The chat page uses the immersive layout** (no sidebar or tab bar), so the composer sits at the bottom of a full-height page; the header back arrow returns.
- **Quota prompt is a dialog** (as the plan says). Mobile navigated straight to Membership.
- **Photos in messages:** a message stores a small thumbnail (about 16 kB data URL) so it survives a reload inside localStorage's size limit. The **full** photo is kept in memory for the upload and for Retry (`services/media/imageRegistry.js`, last 8 photos). After a reload only the thumbnail exists, and that is what a Retry would send.
- **Camera:** a phone is offered Camera or Gallery (the `capture` attribute opens the camera directly); on a laptop there is only the file chooser. **A live webcam capture with an alignment frame is not built**; it belongs to the OMR scanner (W11).
- **Cropping** is zoom and move over the picture's own proportions (profile photos are square with a round guide). Dragging free-form edges is not offered.
- **Voice limits:** Chrome and Edge send the audio to the browser maker's speech service, so listening needs internet (the error says so); Firefox has no speech recognition, so the mic is disabled with a note. The recognizer stops by itself when the speaker pauses, so the overlay flips back to "Start listening".
- **Spoken replies** read long answers in sentence-sized pieces because Chrome cuts a single utterance after about 15 seconds. Whether a **Hindi voice** exists depends on the operating system; without one the browser's default voice reads the text.
- **Upload contract (new, to agree with PraharX):** `POST /ai/doubt/photo` is multipart with the field `image` (a JPEG Blob), plus `note`, `examId`, `topicId`; a 429 on `/ai/chat` or `/ai/doubt/photo` means "out of questions".
- **Bundle:** the chat page is a lazy chunk (144 kB) and the crop dialog another (26 kB), so the main chunk stays about 635 kB (206 kB gzip). Page-level splitting for everything else is W13.
- **Tests:** the file chooser, microphone, speaker and AI service are replaced by controllable stand-ins in the chat tests; the browser APIs are faked in `aiSpeech.test.js` (35 tests) and `photoPipeline.test.jsx` / `aiRealApi.test.js` (35 tests).

---

## W8 — Mock tests, PYQ papers and Tests hub (6–7 days) — **done**, see notes at the end of this section

Ports mobile Phase 6 and the "Previous Year Papers" extra.

- [x] `/tests` hub, `/mocks` list (type filter, recommended, Free/Pro badges, Pro-gated PYQ), `/mocks/:testId` instructions (with the **platform-only rank disclaimer**)
- [x] `/mocks/session`: countdown from the server-anchored `endsAt` (`GET /time` offset), palette side panel, section tabs, mark for review, clear, summary dialog before submit, autosave every 5 s with "Offline, will sync", auto-submit at zero, `beforeunload` + router-blocker guard, persisted attempt survives reload
- [x] `/mocks/result`: score, negative marking, accuracy, section stats, rank and percentile, "Not enough participants yet" under 30, `pendingRank` queue; solutions with All / Wrong / Unattempted / Marked filters; Ask per solution
- [x] `/pyq` and `/pyq/:paperId`: newest first, search, year chips, Saved chip, Viewed tick, Pro lock, PDF viewer with Question paper / Answer key switch, "Attempt as a test" shortcut
- [x] **Web additions:** keyboard navigation, optional fullscreen for the session, a warning when the tab loses focus (logged, not punished)
- [x] Port: `mockQuestions`, `mockSlice`, `pyq`, `testCatalog` unit tests; `mockTestFlow`, `pyqPapers`, `testsScreen` integration tests

Mobile files for this phase:

**Copy as is (pure JS)** (12)

*mock*

- [x] `features/mock/services/mockService.js`
- [x] `features/mock/store/mockSlice.js`
- [x] `features/mock/utils/mockTests.js`
- [x] `features/mock/utils/questionGenerator.js`
- [x] `features/mock/utils/scoring.js`

*pyq*

- [x] `features/pyq/hooks/usePyqPapers.js`
- [x] `features/pyq/services/pyqService.js`
- [x] `features/pyq/store/pyqSlice.js`
- [x] `features/pyq/utils/pyq.js`

*store*

- [x] `store/selectors/mockSelectors.js`
- [x] `store/selectors/pyqSelectors.js`

*tests*

- [x] `features/tests/utils/catalog.js`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (15)

*mock*

- [x] `features/mock/components/MetaRow.jsx`
- [x] `features/mock/components/MockTestRow.jsx`
- [x] `features/mock/components/RecommendedCard.jsx`
- [x] `features/mock/screens/MockInstructionsScreen.jsx` → `features/mock/pages/MockInstructionsPage.jsx`
- [x] `features/mock/screens/MockResultScreen.jsx` → `features/mock/pages/MockResultPage.jsx`
- [x] `features/mock/screens/MockSessionScreen.jsx` → `features/mock/pages/MockSessionPage.jsx`
- [x] `features/mock/screens/MockTestsScreen.jsx` → `features/mock/pages/MockTestsPage.jsx`

*pyq*

- [x] `features/pyq/components/PaperRow.jsx`
- [x] `features/pyq/screens/PyqPapersScreen.jsx` → `features/pyq/pages/PyqPapersPage.jsx`
- [x] `features/pyq/screens/PyqViewerScreen.jsx` → `features/pyq/pages/PyqViewerPage.jsx`

*tests*

- [x] `features/tests/components/CategoryChips.jsx`
- [x] `features/tests/components/TestRow.jsx`
- [x] `features/tests/components/TestsHero.jsx`
- [x] `features/tests/components/TestsStatsRow.jsx`
- [x] `features/tests/screens/TestsScreen.jsx` → `features/tests/pages/TestsPage.jsx`

**Done when:** a student can attempt a full timed mock (including a PYQ paper), reload mid-test without losing time or answers, submit, and review solutions with rank and percentile. (Met in tests and in a real browser at 393 px and 1280 px, dev server and production bundle: Tests hub, Mock Tests list, a mock started from the list, answered from the keyboard, reloaded in the middle (attempt, answer and mark kept), submitted through the summary, result with score and rank, Pro paper sent to Membership, a paper opened in the PDF viewer. 663 automated tests pass.)

**W8 notes and deliberate differences**

- **Bugs found and fixed:**
  1. **`selectLastMockAttemptByTest` built a new `Map` on every call** (inherited from mobile), so the list page re-rendered on every store update and React Redux warned. It is memoized with `createSelector`.
  2. **Mobile navigates to the result before the grading finishes** (`dispatch(submitMock())` is async, so the result screen could open empty for a moment). The session page now waits for the grading, shows a spinner, then opens the result; a second submit (the timer firing while a click is in flight) is ignored.
  3. **A grid list on a phone grew wider than the screen** (`grid` + `md:grid-cols-2` leaves a content-sized column below 768 px). The list grids now say `grid-cols-1`.
  4. **The question palette had no way to scroll on a 90-question paper**; only the grid scrolls now, the legend and "Submit test" stay in view (`QuestionPalette` is shared with practice).
- **Starting a different test while one is in progress** now asks first ("Replace the test in progress?"); mobile replaced it silently.
- **Session page:** palette beside the question from 1024 px, a sheet on phones; the leave guard, `beforeunload` guard and keyboard (`1`–`5` / `A`–`E`, `←` `→`, `M`) follow the practice session; the countdown reads the server-anchored `endsAt` through `serverNow`, so changing the computer's clock does not move the deadline. **Full screen** is optional (hidden where the browser has none). **Leaving the tab is counted** ("Left tab 2×" in the header and in the submit summary), never penalised.
- **Result page:** one page for score, section stats, rank and solutions (as on mobile). Done goes back one step, or to Tests when the page was opened directly.
- **Rank:** the mock leaderboard still has no server; under 30 participants shows "Not enough participants yet", an offline submit shows "Rank on its way" and fills in once a request goes through (`pendingRank`).
- **PYQ viewer** is in the immersive layout; the PDF viewer loads lazily (pdf.js chunk), so the main chunk grew only about 50 kB (to 694 kB, 220 kB gzip). Papers are public sample PDFs for now, so opening one needs internet access (and, for the real host, CORS).
- **Tests hub:** `TestsHero` is ported but not shown (mobile has it commented out). The list is two columns from 768 px. The info and rank-tile explanations are toasts (a single OK is a toast on the web).
- **Tests:** `mockTests.test.jsx` (37: list, instructions, session incl. timer / autosave / guards / keyboard / tab leaves, result incl. rank states), `pyqPapers.test.jsx` (18), `testsPage.test.jsx` (16); the PDF library is replaced by a stand-in in the paper tests, the paper service by a switchable failing one for the retry. Real-browser checks are the W8 block of `e2e/smoke.mjs`.

---

## W9 — Membership, payments and gating (4–5 days)

Ports mobile Phase 7. Mobile is on a mock payment layer; so is web until the backend exists.

- [ ] `/membership`: plans, Free vs Pro comparison table, current plan + expiry countdown, upgrade CTA, "why you're here" banner from `?feature=`
- [ ] Checkout flow `/membership/checkout/:planId` → `/membership/processing` → `/membership/success`; confetti
- [ ] State machine copied from `membershipSlice` (cancelled, failed, pending polled up to 5 times, killed-mid-payment resume via persisted `pendingOrder`, idempotency key reuse, double-click guard)
- [ ] **Real Razorpay Checkout.js**: load the script lazily only on the checkout page, open with prefill, verify on the server (needs backend order endpoint; keep the mock switch)
- [ ] Payment history `/membership/payments`, merged local + server, de-duplicated
- [ ] Entitlements refreshed after payment, and (open item on mobile) on tab focus via `visibilitychange` → `fetchMe()`
- [ ] Gating audit: every locked feature goes through `FeatureGate` / `usePaywall`
- [ ] Port: `membership.test.js`, `entitlements.test.js`, `membershipFlow` integration test

Mobile files for this phase:

**Copy as is (pure JS)** (4)

*membership*

- [x] `features/membership/services/membershipService.js`
- [x] `features/membership/store/membershipSlice.js`
- [x] `features/membership/utils/entitlements.js`

*store*

- [x] `store/selectors/membershipSelectors.js`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (8)

- [ ] `features/membership/components/ComparisonTable.jsx`
- [ ] `features/membership/components/PlanCard.jsx`
- [ ] `features/membership/components/SuccessConfetti.jsx`
- [ ] `features/membership/screens/CheckoutScreen.jsx` → `features/membership/pages/CheckoutPage.jsx`
- [ ] `features/membership/screens/MembershipScreen.jsx` → `features/membership/pages/MembershipPage.jsx`
- [ ] `features/membership/screens/PaymentHistoryScreen.jsx` → `features/membership/pages/PaymentHistoryPage.jsx`
- [ ] `features/membership/screens/PaymentProcessingScreen.jsx` → `features/membership/pages/PaymentProcessingPage.jsx`
- [ ] `features/membership/screens/PaymentSuccessScreen.jsx` → `features/membership/pages/PaymentSuccessPage.jsx`


**Done when:** a Free user can buy Pro (test keys once the backend exists) and Pro features unlock at once; an expired Pro locks them again; closing the tab mid-payment resumes cleanly.

---

## W10 — Analytics, weak topics, study plan and history (5–6 days) — **done**, see notes at the end of this section

Ports mobile Phase 8. Numbers are computed on the device from saved histories (`analytics/utils/performance.js`) until the server provides them.

- [x] `/performance`: tests taken, answered, accuracy, average score, syllabus %, study time, 7-day bars, 7 / 30 / all filter; Free = summary, Pro = subject accuracy + strong topics (teaser)
- [x] `/weak-topics` (Pro): ≥ 5 answered and < 60 % accuracy, lowest first, trend arrow, Revise / Practice / Ask actions, empty state; Home card shows top 3
- [x] `/plan`: Free basic rule-based day; Pro planner (weak topics first, two study topics, Today / This week, Regenerate); the plan is kept so it does not reshuffle; tasks tick off from real activity and link to their page
- [x] `/history`: MCQ Practice, Mock Tests and OMR tabs, date filter, subject filter on practice, paging 15 at a time, reopen stored results (kept for latest 20 practice / 10 mock)
- [x] Charts use `components/charts` (SVG), responsive widths; wider layouts than mobile
- [ ] Carried-over gaps: real chart library, subject filter on Weak Topics, per-subject drill-down (still open, as on mobile). Plan reminders arrived with W12 (in-tab)
- [x] Port: `performance`, `studyPlan`, `history` unit tests; `analyticsScreens`, `studyPlanScreen`, `historyScreen` integration tests

Mobile files for this phase:

**Copy as is (pure JS)** (6)

*analytics*

- [x] `features/analytics/hooks.js`
- [x] `features/analytics/utils/performance.js`

*history*

- [x] `features/history/utils/history.js`

*plan*

- [x] `features/plan/hooks.js`
- [x] `features/plan/store/planSlice.js`
- [x] `features/plan/utils/planBuilder.js`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (7)

*analytics*

- [x] `features/analytics/components/AccuracyRow.jsx`
- [x] `features/analytics/components/ProTeaser.jsx`
- [x] `features/analytics/components/StatTile.jsx`
- [x] `features/analytics/screens/PerformanceScreen.jsx` → `features/analytics/pages/PerformancePage.jsx`
- [x] `features/analytics/screens/WeakTopicsScreen.jsx` → `features/analytics/pages/WeakTopicsPage.jsx`

*history*

- [x] `features/history/screens/HistoryScreen.jsx` → `features/history/pages/HistoryPage.jsx`

*plan*

- [x] `features/plan/screens/StudyPlanScreen.jsx` → `features/plan/pages/StudyPlanPage.jsx`


**Done when:** after using practice and mocks, the student sees accurate weak topics, a plan that reacts to them, and complete history. (Met in tests and in a real browser at 393 px and 1280 px.)

**W10 notes and deliberate differences**

- **Wider layouts:** stat tiles are 2 columns, 3 from 1024 px; subjects and strong topics sit side by side from 1024 px; the week plan is a 2-column grid from 1024 px.
- **History paging:** a "Show more (N left)" button replaces mobile's load-on-scroll. A row whose review was not kept shows the toast "Details not kept".
- **Study plan:** tasks are links to their page; future days are shown but not clickable. `plan/hooks.js` reads the day from `useToday()` instead of `dayKey()`/`Date.now()` during render (React compiler lint), so the plan also rolls over at midnight in an open tab.
- **Tests:** `analyticsPages.test.jsx` (6), `studyPlanPage.test.jsx` (3), `historyPage.test.jsx` (5).

---

## W11 — AI OMR scanner (Pro) (5–6 days) — **mobile parity done**, see notes at the end of this section

Ports mobile Phase 9. **Mobile is only partly done** (scan screen with mock upload); the rest is built for both apps together.

- [x] Pro gate with teaser for Free
- [ ] Setup: choose test / answer key and marking scheme
- [ ] Capture: drag-and-drop + file picker + PDF upload (as mobile) **done**; still open: **webcam capture** with alignment frame where `getUserMedia` exists, tips, orientation fix and compress client-side
- [ ] Upload → mock `POST /omr/scan`, processing status with polling, timeout and retry, `ensureOnline` (upload, scanning overlay and `ensureOnline` done as mobile; polling waits for the real server)
- [ ] Detected-answers review grid with manual correction, flagged rows (blank / multi-mark)
- [x] Result page `/omr/result/:scanId` (feeding OMR results into weak topics and analytics is still open): total, correct, wrong, unattempted, negative marking, accuracy, weak topics, feedback; `OmrHistory` page; entries feed weak topics and analytics
- [ ] Field test with real OMR photos (phone camera uploads) in varied light and angles
- [x] Port: `omrSheet`, `omrResult`, `omrHistory` unit tests; `omrScan`, `omrResult`, `omrHistory` integration tests

Mobile files for this phase:

**Copy as is (pure JS)** (8)

*omr*

- [x] `features/omr/hooks/useOmrResult.js`
- [x] `features/omr/hooks/useOmrSheet.js`
- [x] `features/omr/services/omrResultService.js`
- [x] `features/omr/services/omrService.js`
- [x] `features/omr/store/omrSlice.js`
- [x] `features/omr/utils/omrResult.js`
- [x] `features/omr/utils/omrSheet.js`

*store*

- [x] `store/selectors/omrSelectors.js`

**Adapt (native module → web API, same exports)** (1)

- [x] `services/media/documentPicker.js` — replace `@react-native-documents/picker`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (9)

- [x] `features/omr/components/AnswerReview.jsx`
- [x] `features/omr/components/LeaderboardList.jsx`
- [x] `features/omr/components/ResultStats.jsx`
- [x] `features/omr/components/ScanHistoryRow.jsx`
- [x] `features/omr/components/ScanOverlay.jsx`
- [x] `features/omr/components/ScoreHero.jsx`
- [x] `features/omr/screens/OmrHistoryScreen.jsx` → `features/omr/pages/OmrHistoryPage.jsx`
- [x] `features/omr/screens/OmrResultScreen.jsx` → `features/omr/pages/OmrResultPage.jsx`
- [x] `features/omr/screens/OmrScanScreen.jsx` → `features/omr/pages/OmrScanPage.jsx`


**Done when:** a Pro student can upload or photograph an OMR sheet and get a correct scored result with weak-topic feedback, with a chance to correct misreads. (Partly met: upload and scored result work against the mock service, in tests and in a real browser. Setup, manual correction, webcam, weak-topic feedback and the field test wait for the server, as on mobile.)

**W11 notes and deliberate differences**

- **Adding a sheet:** "Take photo" shows only where the browser can open the camera directly (phones); desktop gets "Upload photo" and "Upload PDF", and the dashed box accepts a dropped image or PDF (`useOmrSheet` gained `dropFile`).
- **Upload body:** `omrService` sends the PDF `File` or the image `Blob` (mobile sends a file URI).
- **`useOmrResult`** keys its state by scan, student and attempt, so it shows "loading" without calling `setState` at the start of the effect (React compiler lint). Behaviour matches mobile.
- **Answer review** is a real `<table>`; filter chips and "Show more answers" as on mobile. History rows are a link plus a separate remove button.
- **Tests:** `omrPages.test.jsx` (20) covers scan, result and history; the photo and document pickers are replaced by stand-ins.

---

## W12 — Profile, settings, notifications, legal and support (3–4 days) — **done except Web Push**, see notes at the end of this section

Ports mobile Phase 10.

- [x] `/profile`, `/profile/edit` (name, email, exam date, avatar via file picker + square crop, `POST /me/avatar`), membership card, daily goal, profile completeness, `/profile/delete` (type DELETE to confirm)
- [x] `/settings`: daily study reminder (time **input**, replaces the mobile 30-minute stepper), streak reminder, read replies aloud, daily goal, language (English / हिन्दी), version, Terms, Privacy
- [x] `/notifications`: list, unread dot and count, mark read, dismiss, filters, local "payment successful" entry, tap opens linked page
- [ ] **Reminders on web:** `useReminderSync` rebuilt on Notification permission + FCM web push (service worker `firebase-messaging-sw.js`, `POST /devices`) — needs a Firebase project (same blocker as mobile). Until then in-tab only, and Settings says so (**in-tab part done**; push still open)
- [x] `/help` (FAQs, `mailto:` with prefilled body), `/terms`, `/privacy` (also public)
- [ ] Localization: translate Settings, offline banner, profile menu (as mobile) and **start the full string pass** for every page (mobile left this open). Settings and the profile menu are translated; the full pass is still open
- [x] Port: `profile`, `settings`, `support`, `notifications` unit tests; `profileScreen`, `settingsScreen`, `deleteAccount`, `notificationsScreen`, `helpAndLegalScreens` integration tests

Mobile files for this phase:

**Copy as is (pure JS)** (15)

*legal*

- [x] `features/legal/content/privacy.js`
- [x] `features/legal/content/terms.js`

*notifications*

- [x] `features/notifications/services/notificationService.js`
- [x] `features/notifications/store/notificationsSlice.js`
- [x] `features/notifications/utils/notifications.js`

*profile*

- [x] `features/profile/hooks/useAvatarChange.js`
- [x] `features/profile/hooks/useProfileStats.js`
- [x] `features/profile/utils/profile.js`

*settings*

- [x] `features/settings/hooks/useReminderSettings.js`
- [x] `features/settings/store/settingsSlice.js`
- [x] `features/settings/utils/reminders.js`

*store*

- [x] `store/selectors/notificationSelectors.js`
- [x] `store/selectors/settingsSelectors.js`

*support*

- [x] `features/support/content/faqs.js`
- [x] `features/support/utils/support.js`

**Adapt (native module → web API, same exports)** (3)

*services*

- [x] `services/notifications/localNotifications.js` — replace `@notifee/react-native`

*settings*

- [x] `features/settings/hooks/useReminderSync.js` — replace `react-native`

*support*

- [x] `features/support/services/supportMail.js` — replace `react-native`

**Rewrite markup (React Native → DOM + Tailwind, keep the logic)** (19)

*legal*

- [x] `features/legal/components/LegalDocument.jsx`
- [x] `features/legal/screens/PrivacyScreen.jsx` → `features/legal/pages/PrivacyPage.jsx`
- [x] `features/legal/screens/TermsScreen.jsx` → `features/legal/pages/TermsPage.jsx`

*notifications*

- [x] `features/notifications/components/NotificationRow.jsx`
- [x] `features/notifications/screens/NotificationsScreen.jsx` → `features/notifications/pages/NotificationsPage.jsx`

*profile*

- [x] `features/profile/components/CompleteProfileCard.jsx`
- [x] `features/profile/components/DailyGoalCard.jsx`
- [x] `features/profile/components/ExamCard.jsx`
- [x] `features/profile/components/MembershipCard.jsx`
- [x] `features/profile/components/MenuGroup.jsx`
- [x] `features/profile/components/ProfileHero.jsx`
- [x] `features/profile/components/StatsCard.jsx`
- [x] `features/profile/screens/DeleteAccountScreen.jsx` → `features/profile/pages/DeleteAccountPage.jsx`
- [x] `features/profile/screens/EditProfileScreen.jsx` → `features/profile/pages/EditProfilePage.jsx`
- [x] `features/profile/screens/ProfileScreen.jsx` → `features/profile/pages/ProfilePage.jsx`

*settings*

- [x] `features/settings/components/SettingsCard.jsx`
- [x] `features/settings/screens/SettingsScreen.jsx` → `features/settings/pages/SettingsPage.jsx`

*support*

- [x] `features/support/components/FaqItem.jsx`
- [x] `features/support/screens/HelpSupportScreen.jsx` → `features/support/pages/HelpSupportPage.jsx`


**Done when:** a student can edit profile and settings, get a reminder at the chosen time (with push set up), use cached content offline, and is told clearly what needs internet. (Met for an open tab, in tests and in a real browser at 393 px and 1280 px; reminders for a closed tab wait for Web Push.)

**W12 notes and deliberate differences**

- **Reminders:** `localNotifications` keeps the notifee exports but uses in-tab timers and the browser Notifications API (re-armed every 24 h; clicking one opens its page). `useReminderSync` listens to page visibility instead of AppState and runs in `AppLayout`. A blocked permission is a toast that explains the lock icon by the address bar, since a page cannot open browser settings. Settings says reminders need the tab open, or that the browser has none.
- **Reminder time** is an `<input type="time">` (`useReminderSettings` gained `setStudyTime`), replacing the 30-minute stepper. **Exam date** is a date input that cannot go before today.
- **Avatar:** `useAvatarChange` offers "Take a photo" only where the camera opens directly, and "Choose a photo" on desktop. `userService.saveAvatar` uploads the remembered image blob.
- **Support e-mail** opens a `mailto:` through `services/links/openUrl.js` (so tests can stub it) and always shows a toast with the address, in case no mail app is set up.
- **Notification and FAQ links** shared with mobile name mobile screens; `routes/screenPaths.js` maps those names to web paths.
- **Terms and Privacy** are public routes inside `PublicLayout` (now top-aligned) as well as reachable from Settings and Help.
- **Tests:** `profilePages` (14), `settingsPage` (8), `notificationsPage` (6), `helpAndLegalPages` (8) integration tests; `screenPaths` and `localNotifications` unit tests.

---

## W13 — Responsive, accessibility, performance and optional PWA (4–5 days)

Web-only polish that mobile does not have.

- [ ] Responsive audit of every page at 360 / 768 / 1024 / 1280 / 1920
- [ ] Keyboard and screen-reader pass: focus order, dialogs, tabs, palette, skip link, live regions for timers and toasts
- [ ] Contrast AA, 44 px touch targets on touch, reduced-motion support
- [ ] Devanagari rendering check across Chrome, Edge, Firefox, Safari
- [ ] Code splitting per route, lazy `react-pdf` / Razorpay / charts; bundle budget (initial ≤ 250 kB gzip); Lighthouse ≥ 90 on Home
- [ ] Optional: PWA (manifest, service worker, offline shell, install prompt)
- [ ] Optional: `/welcome` landing page with SEO meta, Open Graph, sitemap; app routes `noindex`
- [ ] Sentry + analytics event wrapper (`services/analytics`): page view, test started / submitted, paywall shown, purchase

**Done when:** Lighthouse and axe checks pass on the key pages and the app feels native on a phone-sized browser.

---

## W14 — QA, hardening and release (5–7 days)

- [ ] Playwright e2e of the full loop: Study → Practice → Test → Analyze → Weakness → Improve, plus login, payment (mock) and logout
- [ ] Browser matrix: Chrome, Edge, Firefox, Safari, iOS Safari, Android Chrome; low-end laptop and phone
- [ ] Performance profile: mock + AI chat memory, long history lists, cold load on 4G
- [ ] Security review: token storage, CSP, DOMPurify on all study HTML, no secrets in the bundle, HTTPS + HSTS, payment verification path, dependency audit (`npm audit` currently reports issues)
- [ ] Bug bash with real content from the admin panel
- [ ] Hosting, environments, domain, CORS / cookie settings, CI/CD pipeline, error and uptime monitoring
- [ ] Privacy policy URL live (unblocks the Play Store item on mobile)
- [ ] Handover doc and the diff list between mobile and web (what is intentionally different)

**Done when:** the production build passes the QA checklist and is live behind the real domain.

---

## Summary schedule

| Phase | Focus | Est. days | Depends on |
|---|---|---|---|
| W0 | Foundation | done | none |
| W1 | Platform layer | 3–4 | W0 |
| W2 | UI kit | 3–4 | W1 |
| W3 | Auth + exam selection | 3–4 | W1, W2 |
| W4 | Syllabus + material | 4–5 | W3 |
| W5 | Practice | 4–5 | W4 |
| W6 | Home, streak, study time | 4–5 | W5 |
| W7 | Ask AI | 6–7 | W3 |
| W8 | Mocks + PYQ | 6–7 | W4, W5 |
| W9 | Membership + payments | 4–5 | W3 |
| W10 | Analytics, planner, history | 5–6 | W5, W8 |
| W11 | OMR | 5–6 | W8, W9 |
| W12 | Profile, settings, notifications | 3–4 | most |
| W13 | Responsive, a11y, PWA | 4–5 | all |
| W14 | QA + release | 5–7 | all |

Total ≈ 56–72 working days sequentially. The copy-heavy phases (the 108 pure-JS files) are fast; the time goes into the 144 `.jsx` files, the OMR/AI/payment integrations and the web-only polish. W7 and W9 can run in parallel with W4–W6 with two developers.

## Definition of done (every phase)

1. Pages match the design language (Tailwind, lucide icons, shared UI kit) with loading, empty, error and offline states, at 360 px and 1280 px.
2. State lives in a Redux slice with a service layer; no fetch calls inside components.
3. Free/Pro gating through `FeatureGate` / `usePaywall`; server enforcement verified.
4. The matching mobile unit and integration tests are ported and pass; `npm run lint`, `npm test` and `npm run build` pass.
5. Keyboard-only walkthrough of the new pages works.
6. Mock service replaced by the real endpoint, or clearly marked as still mocked in this file.
7. Any deliberate difference from mobile is noted next to the phase.
