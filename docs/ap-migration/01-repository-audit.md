# Pathana Shakthi — Pre-Migration Repository Audit (Phase 1)

**Audit Date:** 2026-12-16  
**Target Migration:** Telangana -> Andhra Pradesh (State-Level Education Platform, Classes 1–10)  
**Scope:** Complete repository inspection before executing state migration.

## 1. Repository Architecture & Tech Stack
- **Frontend:** React 19, TypeScript, Vite (`vite.config.ts`), Tailwind CSS (`@tailwindcss/vite`), Framer Motion (`motion`), Lucide Icons, Three.js, `d3-geo`, `topojson-client`.
- **Backend:** Express (`server.ts`) with `tsx` in dev, bundled to `dist/server.cjs` via `esbuild` for prod. Modular routes/helpers in `/server/` (`firebaseAdmin.ts`, `firebaseRoutes.ts`, `schoolRegisters.ts`, `curriculumRoutes.ts`, `tutorRoutes.ts`, `teacherAgent.ts`, `textbookOcr.ts`, `unitWorkbook.ts`, etc.).
- **OCR Service:** Python microservice in `/backend/ocr/` (Docling-based textbook structure extraction).
- **Database / Auth:** Firebase Authentication + Cloud Firestore (`phathanasakthi` / `ai-studio-phathanasakthi-b86acbe1-5de4-40c1-bb29-82ebbb081281`) plus localStorage offline cache (`src/services/offlineStorage.ts`).
- **Testing:** Native Node `node:test` + `assert/strict` executed via `npm run test:unit` (`tsx --test`, 411/411 baseline unit tests passing) and Python unittest (`npm run test:ocr`).

## 2. Hardcoded Telangana-Specific Content Inventory
| Location | Hardcoded Content | Migration Action |
| :--- | :--- | :--- |
| `src/data/schoolsData.ts` | `school_telangana_ktr`, `Zilla Parishad Primary School, Kothur`, `ZPPS-TG-RR-104`, `Ranga Reddy`, `Telangana`, `zpps.kothur.rr@tg.gov.in` | Default seeded pilot school becomes Andhra Pradesh school (`school_ap_pilot`, ZPHS/MPPS in AP), with legacy Telangana ID preserved for backward compatibility and migration scripts. |
| `src/data/facultyData.ts` | 4 faculty bound to `school_telangana_ktr` | Update default pilot faculty school bindings to AP pilot school. |
| `scripts/seedFirebase.ts`, `scripts/seedStudents.ts`, `src/components/Pages/LoginPage.tsx` | References `school_telangana_ktr`, `headmaster.kothur@tg.gov.in`, `ZPHS Kothur School` | Migrate defaults to AP pilot school and email hints; keep env var overrides working. |
| `src/data/telanganaSyllabus.ts` | `TELANGANA_SYLLABUS` Classes 6–10 (`SYLLABUS_SOURCE = 'SCERT Telangana textbooks'`) | Mark Telangana data as legacy/archived; create `src/data/apSyllabus.ts` for AP Classes 1–10 (`Telugu Thota`, `Blossoms`, `Maths Magic`, `Our World`, `Poorvi`, `First Flight`, `Telugu Parimalam`, AP Science/Social); make curriculum consumers state-aware via `stateConfig.ts`. |
| `src/data/learnPlay.ts` & `src/data/learnPlayHigh.ts` | `social-festivals` (Bathukamma/Telangana), `social-india` (Hyderabad/Telangana capital quiz), `hs-globe` (Hyderabad coords), `hs-telangana` (Telangana movement lab) | Update active AP cards/labs (`Amaravati`, `Andhra Pradesh`, `Sankranti`/`Ugadi`/`Kuchipudi`, AP regional geography/rivers lab); archive `hs-telangana` for Telangana mode without deleting data models. |
| `src/data/benchmarks.ts` & `src/components/Pages/DetailsPage.tsx` | `Tholimettu (Telangana)`, `SCERT Telangana` | Update active benchmarks to `SCERT AP`, `Samagra Shiksha AP`, `BSE AP SSC`, `NIPUN Bharat`. |
| `src/data/flnCheck.ts` | Lines 43–44 hardcode `Tholimettu (Telangana) Telugu goal`; AI prompt mentions Telangana | Generalize via AP SCERT / Samagra Shiksha AP FLN framework + source caveats (`pending_verification` for state Telugu-only ORF GO). |
| `src/data/competencies.ts`, `src/data/teacherHandbook.ts`, `src/data/registers.ts`, `src/data/tlmLibrary.ts`, `src/data/workbookExercises.ts` | Reference `SCERT Telangana`, `Tholimettu`, and Telangana calendar/record formats | Update active references to `SCERT AP`, `Samagra Shiksha AP`, AP CBA / FA1–FA4 / Vidya Pravesh / NISHTHA 3.0. |
| `src/data/geography/strings.ts` | `myState: L('My state: Telangana', ...)` | Update default `myState` to Andhra Pradesh (`ఆంధ్రప్రదేశ్`, `आंध्र प्रदेश`); add 26 AP districts explorer inside Geography Explorer. |
| `server/tutorRoutes.ts`, `server/teacherAgent.ts`, `server/unitWorkbook.ts`, `src/components/Pages/SubjectStoriesPage.tsx` | Prompts say Telangana syllabus / Tholimettu / Telangana govt school | Inject active State Profile (`Andhra Pradesh`), academic year, textbook metadata, and strict citation/anti-fabrication instructions. |

## 3. Core Existing Features That Must Remain Intact
1. **3D-Only Human Body Explorer** (`src/components/humanBody/`): Interactive Three.js organ/anatomy explorer—strictly 3D-only, no 2D fallback toggle.
2. **3D Space & Universe Explorer** (`src/components/space/`): Three.js solar system/space learning labs.
3. **Interactive World & India Maps** (`src/components/geography/`): 3D Globe + 2D World Map + India Map (28 states, 8 UTs, rivers/mountains/cities/quiz).
4. **Creative Studio** (`src/components/creative/`): Canvas/drawing & story illustration studio.
5. **Private Personal Diary** (`src/components/diary/`): Student-owned private diary with strict privacy isolation—teachers/admins see only non-PII aggregate stats (`AdminDiaryStats`), never private diary content.
6. **Yoga & Karate Exercises + Body Safety** (`src/components/exercises/`, `src/components/bodySafety/`): Video/motion/3D skeletal pose exercises and gender-scoped Body Safety module.
7. **Textbook OCR & Publishing Pipeline** (`TextbookOCRModal.tsx`, `server/textbookOcr.ts`, `backend/ocr/`): Multi-stage PDF/image extraction, image/table extraction, AI chapter analysis, quiz generation, and unit workbooks.
8. **Role-Based Portals & Auth**: Student Library, Subject Hub, Faculty Portal (`ClassDashboard`, `HandbookPanel`, `RegistersPanel`, `TlmPanel`), School Admin Dashboard, SuperAdmin Portal, and Firebase Auth middleware.

## 4. Database, API & Missing Capabilities for AP Migration
- **Missing State/Year Configuration Engine:** No versioned `StateProfile` (`ap` vs `tg`) or SuperAdmin dynamic `AcademicYear` CRUD (`2026-27` default, `2025-26` preserved).
- **Missing Source Document Registry:** No structured verification tracker (`verified_official` vs `pending_verification` vs `supplementary`) in code or UI.
- **Missing AP Classes 1–5 Official Book Mapping:** Classes 1–5 used generic `CURRICULUM_LESSONS`; AP uses *Telugu Thota*, *Blossoms*, *Maths Magic*, and *Our World* (Sem I & II).
- **Missing AP 26 Districts & School Mapping:** `schoolsData.ts` had 1 school; no 26-district registry or mandal-aware metadata.
- **Missing Structured AP Calendar, Assessment Blueprints, Training Tracker & Classroom Observation Framework:** Required by Phases 8–11.
- **Container Note:** Admin SDK Firestore writes require cloud service-account IAM; client SDK + Express routes must gracefully degrade / persist cleanly in both Firestore-connected and offline/localStorage modes without silent data loss.
