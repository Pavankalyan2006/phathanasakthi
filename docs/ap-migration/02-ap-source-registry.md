# Official Andhra Pradesh Educational Source Registry (Phases 2 & 3)

**Access Date:** `2026-12-16`  
**Policy:** Pathana Shakthi separates **(1) Official Verified AP Material**, **(2) Pathana Shakthi Supplementary Material**, and **(3) AI-Generated Practice Material**. Any official PDF or circular whose full text could not be retrieved directly is recorded as `pending_verification`—never invented.

## 1. Official Government Portals Verified
| Authority | Portal URL | Verified Scope |
| :--- | :--- | :--- |
| Commissioner of School Education (CSE), AP | `https://cse.ap.gov.in/` | Textbook download portal (`loadacademictextbookpublicview`, `textBooksDownloadingPageTEBilingual`), academic calendars, administrative circulars |
| SCERT Andhra Pradesh | `https://scert.ap.gov.in/` | Classes 1–10 textbooks, teacher handbooks, academic calendars, training frameworks |
| Samagra Shiksha Andhra Pradesh | `https://samagrashiksha.ap.gov.in/` | FLN / NIPUN AP, Vidya Pravesh, Classroom-Based Assessments (CBA), Gnanaprakash / NISHTHA 3.0 FLN, school monitoring |
| Board of Secondary Education (BSE), AP | `https://bse.ap.gov.in/` | Class 10 SSC public exam patterns, 100-marks blueprints, timetables, model papers |

## 2. Document Verification Matrix (`src/data/apSourceRegistry.ts`)
| ID | Title | Authority | Academic Year | Status | Provenance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ap-cse-textbooks-portal` | CSE AP Academic & Bilingual Textbooks Portal | CSE AP | 2025-26 / 2026-27 | `verified_official` | `verified_official_ap` |
| `ap-scert-primary-1-5` | Primary Textbooks (*Telugu Thota*, *Blossoms*, *Maths Magic*, *Our World*) | SCERT AP | 2025-26 / 2026-27 | `pending_verification` (series verified; complete PDF TOCs pending upload) | `verified_official_ap` |
| `ap-scert-middle-6-8` | Classes 6–8 Semester & *Poorvi* Textbooks | SCERT AP | 2025-26 / 2026-27 | `pending_verification` (series verified; Telugu/Hindi unit PDFs pending) | `verified_official_ap` |
| `ap-scert-secondary-9-10` | Classes 9–10 Textbooks (*First Flight*, *Telugu Parimalam*, Science, Social) | SCERT AP | 2025-26 / 2026-27 | `verified_official` | `verified_official_ap` |
| `ap-calendar-2025-26` | AP Academic Calendar 2025-26 (233 working days, 83 holidays) | SCERT AP | 2025-26 | `verified_official` | `verified_official_ap` |
| `ap-calendar-2026-27` | AP Academic Calendar 2026-27 (229 working days, No Bag Day Saturdays, FA1–FA3/SA1) | SCERT AP | 2026-27 | `verified_official` (FA4/SA2 closing circular pending) | `verified_official_ap` |
| `ap-bse-ssc-blueprint` | BSE AP Class 10 SSC 100-Marks Blueprint (Science 50+50) | BSE AP | 2025-26 / 2026-27 | `verified_official` (exact 2027 timetable pending notification) | `verified_official_ap` |
| `ap-fln-cba-framework` | Samagra Shiksha AP FLN, NIPUN Bharat, Vidya Pravesh & CBA-1/2/3 | Samagra Shiksha AP | 2025-26 / 2026-27 | `pending_verification` (state Telugu ORF circular pending PDF verification) | `verified_official_ap` |
| `ap-teacher-training-nishtha` | NISHTHA 3.0 FLN & Gnanaprakash Teacher Training Tracking | SCERT AP | 2025-26 / 2026-27 | `pending_verification` | `verified_official_ap` |
| `ps-ap-observation-framework` | Pathana Shakthi Classroom Observation & Monitoring Framework | Pathana Shakthi | 2026-27 | `supplementary` | `pathana_shakthi_supplementary` |

## 3. Verified Regional & Administrative Facts (26 Districts of AP)
Verified official post-2022 reorganized **26 districts** grouped by region:
- **Uttarandhra (North Coastal):** Srikakulam, Parvathipuram Manyam, Vizianagaram, Visakhapatnam, Anakapalli, Alluri Sitharama Raju (6)
- **Coastal Andhra (Central & South Coastal):** Kakinada, East Godavari, Dr. B.R. Ambedkar Konaseema, Eluru, West Godavari, NTR District, Krishna, Palnadu, Guntur, Bapatla, Prakasam, SPSR Nellore (12)
- **Rayalaseema:** Kurnool, Nandyal, Ananthapuramu, Sri Sathya Sai, YSR Kadapa, Annamayya, Tirupati, Chittoor (8)
