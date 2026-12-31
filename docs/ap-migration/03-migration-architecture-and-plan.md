# Andhra Pradesh State Migration Architecture & Execution Plan

## 1. Design Principles
1. **Configuration over Hardcoding:** All state labels, board names, active academic years, textbook syllabi, calendars, FLN norms, and districts live in structured TypeScript configuration registries (`src/data/stateConfig.ts`, `src/data/apDistricts.ts`, `src/data/apSourceRegistry.ts`) rather than string literals spread across components.
2. **Preserve Working Modules:** Zero destructive rewrites of 3D Human Body, 3D Space, Geography Maps, Creative Studio, Private Diary, Yoga/Karate, Body Safety, OCR, or Student Gamification.
3. **Clear Provenance Badges:** Every curriculum card, calendar, assessment template, training tracker, observation rubric, and AI response carries an explicit source type (`verified_official_ap`, `pathana_shakthi_supplementary`, or `ai_generated_practice`) and verification status (`verified_official`, `pending_verification`, `supplementary`).
4. **Reversible Data Migration:** Legacy Telangana records (`school_telangana_ktr`, `TELANGANA_SYLLABUS`) are tagged/archived rather than erased. `scripts/migrateTelanganaToAp.ts` supports `--dry-run`, `--apply`, and `--rollback` while preserving 100% of student stars, badges, completed stories, reading logs, and strictly private diary entries.

## 2. Target Architecture Modules
- `src/data/apSourceRegistry.ts` — Official AP portals, document versions, license rules, and pending verification queue.
- `src/data/stateConfig.ts` — Active state engine (`ap` / `tg`), board/department metadata, academic year selector (`2025-26`, `2026-27`, plus dynamic years), feature provenance helpers.
- `src/data/apDistricts.ts` — Verified 26 districts of Andhra Pradesh, regions, headquarters, mandal support, and school roster integration.
- `src/data/apSyllabus.ts` — Classes 1–10 AP SCERT syllabus (*Telugu Thota*, *Blossoms*, *Maths Magic*, *Our World*, *Poorvi*, *First Flight*, *Telugu Parimalam*, Maths, Science/Physical/Biological, Social Studies, Hindi) with chapter verification tags & simulation links.
- `src/data/apAcademicCalendar.ts` — Verified 2025–26 and 2026–27 AP calendars + No Bag Day Saturdays + FA/SA/CBA windows + local school event merging.
- `src/data/apAssessments.ts` — FLN Baseline/Midline/Endline, CBA-1/2/3, FA1–FA4, SA1–SA2, and Class 10 SSC 100-marks blueprints + multi-format rubric support.
- `src/data/apTeacherTraining.ts` — NISHTHA 3.0 FLN, Vidya Pravesh, Gnanaprakash, 75-Day FLN Campaign + supplementary micro-guides.
- `src/data/apObservations.ts` — Supplementary 20-area classroom observation & academic monitoring tool (role-restricted, never public ranking).
- `server/apPlatformRoutes.ts` — REST endpoints for state config, academic year CRUD, source registry review, school events, assessment blueprints, teacher training tracking, and classroom observations.
- `scripts/migrateTelanganaToAp.ts` — Classification matrix, dry-run diff generator, Firestore/localStorage safe migration, and rollback manifest builder.
