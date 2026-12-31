# Andhra Pradesh Migration Verification & Coverage Matrix (2026-12-16)

## 1. Source Verification Status Matrix

| Domain | Official AP Authority | Verification Status | Reference / Location |
|---|---|---|---|
| AP Official Portals (`cse.ap.gov.in`, `scert.ap.gov.in`, `samagrashiksha.ap.gov.in`, `bse.ap.gov.in`) | CSE / SCERT / Samagra Shiksha / BSE AP | `verified_official` | `src/data/apSourceRegistry.ts` |
| AP 26 Districts & 3 Regions (Uttarandhra, Coastal Andhra, Rayalaseema) | Government of Andhra Pradesh (post-2022 reorganization) | `verified_official` | `src/data/apDistricts.ts`, `src/components/geography/GeographyPage.tsx` |
| AP Academic Calendar 2025–26 (233 working days) & 2026–27 (229 working days, No Bag Day Saturdays, FA1–3, Dasara, SA1, Sankranthi) | CSE AP / SCERT AP | `verified_official` (FA-4, March SSC, SA-2 marked `pending_verification`) | `src/data/apAcademicCalendar.ts` |
| BSE AP Class 10 SSC 100-Marks Pattern (incl. 50M Physical Science + 50M Biological Science) | BSE AP | `verified_official` | `src/data/apAssessments.ts` |
| Classes 1–10 AP Textbook Series Titles (`Telugu Thota`, `Blossoms`, `Maths Magic`, `Our World`, `Poorvi`, AP SCERT High School) | SCERT AP / CSE AP | `pending_verification` (unit-level official PDF verification tracked in SuperAdmin Governance Queue) | `src/data/apSyllabus.ts`, `src/data/apSourceRegistry.ts` |
| AP FLN / CBA & Telugu WCPM Targets | Samagra Shiksha AP / SCERT AP | `pending_verification` (English NIPUN Bharat benchmarks preserved; Telugu GO pending) | `src/data/flnCheck.ts`, `src/data/benchmarks.ts` |
| AP Teacher Training Modules (NISHTHA 3.0 FLN, Vidya Pravesh, Gnanaprakash/DIKSHA, 75-Day FLN Campaign) | SCERT AP / Samagra Shiksha AP | `pending_verification` (completion records carry explicit non-government certification disclaimer) | `src/data/apTeacherTraining.ts`, `src/components/TeacherDashboard/HandbookPanel.tsx` |
| Classroom Observation 20-Indicator Rubric | Pathana Shakthi Supplementary | `supplementary` (official SCERT AP inspection GO pending verification; strictly staff-only, never ranked) | `src/data/apObservations.ts`, `src/components/TeacherDashboard/ApObservationsPanel.tsx` |

## 2. Preserved Platform Capabilities & Privacy Guarantees

- **3D-Only Human Body Explorer**: Preserved untouched (no 2D mode/fallback added).
- **3D Space Explorer & Interactive Geography Globe/India Map**: Preserved intact; India Explorer now includes an interactive **26-District Andhra Pradesh Explorer**.
- **Student Personal Diary Privacy**: Strictly isolated — excluded from faculty dashboards, report exports (`ReportPanel`, `SchoolAdminPage`), classroom observation APIs, and `migrationPlanner.ts`.
- **Student Learning Rewards Preservation**: `planTelanganaToApMigration()` preserves all `stars`, `badges`, `completedStoryIds`, and `dailyActivity`.
- **Idempotent Textbook Ingestion**: Duplicate `computeChapterBookHash` uploads within the same school are skipped automatically unless explicit override is requested (`server.ts`, `TextbookOCRModal.tsx`).
