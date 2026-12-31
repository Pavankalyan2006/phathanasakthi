// Andhra Pradesh Platform Routes:
// - State & Academic-Year Configuration Engine + Source Verification Governance
// - School Local Calendar Events & AP Calendar Merge
// - Teacher Training Completion Tracker (internal practice record only)
// - Role-Restricted Classroom Observation Records (Supplementary AP Framework)
// - SuperAdmin Telangana -> AP Migration Dry-Run / Apply / Rollback Runner
import { Router } from "express";
import { randomUUID } from "crypto";
import { getFirebaseAdmin } from "./firebaseAdmin";
import { AuthenticatedRequest, requireFirebaseUser, requireRole } from "./firebaseRoutes";
import { rateLimit } from "./security";
import { schoolScope } from "./supportRoutes";
import {
  addAcademicYearConfig,
  getActiveAcademicYearConfig,
  getActiveStateProfile,
  getPlatformStateConfig,
  setPlatformStateConfig,
  type AcademicYearConfig,
} from "../src/data/stateConfig";
import {
  AP_OFFICIAL_PORTALS,
  AP_SOURCE_REGISTRY,
  type VerificationStatus,
} from "../src/data/apSourceRegistry";
import { AP_DISTRICTS } from "../src/data/apDistricts";
import {
  AP_ACADEMIC_YEAR_SUMMARIES,
  AP_STATE_CALENDAR_EVENTS,
  mergeCalendarEvents,
  type ApCalendarEvent,
} from "../src/data/apAcademicCalendar";
import { AP_ASSESSMENT_TEMPLATES, BSE_AP_SSC_BLUEPRINTS } from "../src/data/apAssessments";
import { AP_TRAINING_DISCLAIMER, AP_TRAINING_MODULES } from "../src/data/apTeacherTraining";
import {
  AP_OBSERVATION_FRAMEWORK_META,
  AP_OBSERVATION_INDICATORS,
  canAccessObservation,
  type ClassroomObservationRecord,
  type ObservationRating,
} from "../src/data/apObservations";
import {
  planTelanganaToApMigration,
  type MigrationInputSnapshot,
  type RollbackEntry,
} from "../src/data/migrationPlanner";
import { LEGACY_ARCHIVED_SCHOOLS, REAL_SCHOOLS } from "../src/data/schoolsData";

const router = Router();

// In-memory state mirrors + Firestore best-effort persistence so Starter-Tier IAM
// environments remain 100% functional while writing through to Firestore when enabled.
const docStatusOverrides = new Map<string, VerificationStatus>();
const memorySchoolEvents: ApCalendarEvent[] = [];
const memoryTrainingCompletions = new Map<
  string,
  { moduleId: string; uid: string; teacherName: string; schoolId: string; completedAt: string }
>();
const memoryObservations: ClassroomObservationRecord[] = [];
let lastRollbackManifest: RollbackEntry[] = [];

const clip = (v: unknown, max = 300) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

function getEffectiveSourceRegistry() {
  return AP_SOURCE_REGISTRY.map((doc) => ({
    ...doc,
    verificationStatus: docStatusOverrides.get(doc.id) || doc.verificationStatus,
  }));
}

// 1. Public Read-Only AP Platform Bootstrap (no PII, no student records, no private diary)
router.get("/ap/bootstrap", (_req, res) => {
  const stateConfig = getPlatformStateConfig();
  const stateProfile = getActiveStateProfile();
  const activeAcademicYear = getActiveAcademicYearConfig();
  return res.json({
    stateConfig,
    stateProfile,
    activeAcademicYear,
    officialPortals: AP_OFFICIAL_PORTALS,
    sourceRegistry: getEffectiveSourceRegistry(),
    districts: AP_DISTRICTS,
    calendarSummary: AP_ACADEMIC_YEAR_SUMMARIES[activeAcademicYear.id] || AP_ACADEMIC_YEAR_SUMMARIES["2026-27"],
    calendarEvents: AP_STATE_CALENDAR_EVENTS.filter((e) => e.academicYear === activeAcademicYear.id),
    assessments: AP_ASSESSMENT_TEMPLATES,
    sscBlueprints: BSE_AP_SSC_BLUEPRINTS,
    trainingModules: AP_TRAINING_MODULES,
    trainingDisclaimer: AP_TRAINING_DISCLAIMER,
    observationFramework: AP_OBSERVATION_FRAMEWORK_META,
    observationIndicators: AP_OBSERVATION_INDICATORS,
  });
});

// 2. SuperAdmin State, Academic Year & Document Verification Controls
router.post(
  "/superadmin/state-config",
  requireFirebaseUser,
  requireRole(["superadmin"]),
  rateLimit("ap-state-config", 30, 60_000),
  async (req: AuthenticatedRequest, res) => {
    const body = req.body || {};
    let nextConfig = getPlatformStateConfig();

    if (body.newAcademicYear && typeof body.newAcademicYear === "object") {
      const y = body.newAcademicYear;
      const id = clip(y.id, 16);
      if (!/^\d{4}-\d{2}$/.test(id)) {
        return res.status(400).json({ error: "Academic year id must use YYYY-YY format (e.g. 2027-28)." });
      }
      const yearObj: AcademicYearConfig = {
        id,
        label: clip(y.label, 80) || `Academic Year ${id}`,
        startDate: clip(y.startDate, 10) || "2027-06-12",
        endDate: clip(y.endDate, 10) || "2028-04-23",
        status: y.status === "archived" ? "archived" : y.status === "upcoming" ? "upcoming" : "active",
        workingDays: Number(y.workingDays) || 229,
        holidays: Number(y.holidays) || 87,
      };
      nextConfig = addAcademicYearConfig(yearObj);
    } else if (body.activeState || body.activeAcademicYear) {
      nextConfig = setPlatformStateConfig({
        activeState: body.activeState === "tg" ? "tg" : body.activeState === "ap" ? "ap" : undefined,
        activeAcademicYear: body.activeAcademicYear ? clip(body.activeAcademicYear, 16) : undefined,
      });
    }

    if (body.sourceDocUpdate && typeof body.sourceDocUpdate === "object") {
      const docId = clip(body.sourceDocUpdate.id, 64);
      const status = clip(body.sourceDocUpdate.verificationStatus, 32) as VerificationStatus;
      if (!AP_SOURCE_REGISTRY.some((d) => d.id === docId)) {
        return res.status(404).json({ error: `Unknown AP source document "${docId}".` });
      }
      if (!["verified_official", "pending_verification", "supplementary"].includes(status)) {
        return res.status(400).json({ error: "Invalid verificationStatus." });
      }
      docStatusOverrides.set(docId, status);
      try {
        const { db } = getFirebaseAdmin();
        await db.collection("documentRegistry").doc(docId).set(
          {
            id: docId,
            verificationStatus: status,
            updatedAt: new Date().toISOString(),
            updatedBy: req.appUser?.id || req.firebaseUser?.uid || "superadmin",
          },
          { merge: true }
        );
      } catch {
        // Fallback already stored in memory
      }
    }

    try {
      const { db } = getFirebaseAdmin();
      await db.collection("platformConfig").doc("ap_runtime").set(
        {
          ...nextConfig,
          updatedBy: req.appUser?.id || req.firebaseUser?.uid || "superadmin",
        },
        { merge: true }
      );
    } catch {
      // Fallback already updated in memory
    }

    return res.json({
      ok: true,
      stateConfig: nextConfig,
      stateProfile: getActiveStateProfile(),
      activeAcademicYear: getActiveAcademicYearConfig(),
      sourceRegistry: getEffectiveSourceRegistry(),
    });
  }
);

// 3. School Calendar Events (AP Official + Local School Custom Events)
router.get(
  "/school/ap-events",
  requireFirebaseUser,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req: AuthenticatedRequest, res) => {
    const year = clip(req.query?.academicYear, 16) || getActiveAcademicYearConfig().id;
    const schoolId = schoolScope(req) || getActiveStateProfile().defaultSchoolId;
    let localEvents = memorySchoolEvents.filter((e) => e.notes !== undefined || e.scope === "school_local");

    try {
      const { db } = getFirebaseAdmin();
      const snap = await db.collection("schoolEvents").where("schoolId", "==", schoolId).limit(200).get();
      if (!snap.empty) {
        const fromDb = snap.docs.map((d) => d.data() as ApCalendarEvent);
        const ids = new Set(fromDb.map((e) => e.id));
        localEvents = [...fromDb, ...localEvents.filter((e) => !ids.has(e.id))];
      }
    } catch {
      // Use memory events when Firestore Admin IAM is unavailable
    }

    return res.json({
      academicYear: year,
      schoolId,
      summary: AP_ACADEMIC_YEAR_SUMMARIES[year] || AP_ACADEMIC_YEAR_SUMMARIES["2026-27"],
      events: mergeCalendarEvents(year, localEvents),
    });
  }
);

router.post(
  "/school/ap-events",
  requireFirebaseUser,
  requireRole(["admin", "superadmin"]),
  rateLimit("ap-school-events", 30, 60_000),
  async (req: AuthenticatedRequest, res) => {
    const body = req.body || {};
    const title = clip(body.title, 120);
    const startDate = clip(body.startDate, 10);
    const endDate = clip(body.endDate, 10) || startDate;
    const academicYear = clip(body.academicYear, 16) || getActiveAcademicYearConfig().id;
    const schoolId = schoolScope(req) || getActiveStateProfile().defaultSchoolId;
    if (title.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      return res.status(400).json({ error: "Provide an event title and valid YYYY-MM-DD startDate." });
    }
    const event: ApCalendarEvent & { schoolId: string; createdBy: string } = {
      id: `local_${randomUUID().slice(0, 8)}`,
      academicYear,
      title,
      nativeTitle: clip(body.nativeTitle, 120) || undefined,
      startDate,
      endDate: /^\d{4}-\d{2}-\d{2}$/.test(endDate) && endDate >= startDate ? endDate : startDate,
      category: "school_custom",
      scope: "school_local",
      readOnly: false,
      verificationStatus: "supplementary",
      provenance: "pathana_shakthi_supplementary",
      sourceDocId: "school-custom",
      notes: clip(body.notes, 240) || undefined,
      schoolId,
      createdBy: String(req.appUser?.id || req.firebaseUser?.uid || "admin"),
    };
    memorySchoolEvents.push(event);
    try {
      const { db } = getFirebaseAdmin();
      await db.collection("schoolEvents").doc(event.id).set(event);
    } catch {
      // Stored in memory fallback
    }
    return res.json({ ok: true, event });
  }
);

// 4. AP Teacher Training Progress (Platform-internal practice record ONLY)
router.get(
  "/school/training-progress",
  requireFirebaseUser,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req: AuthenticatedRequest, res) => {
    const uid = String(req.appUser?.id || req.firebaseUser?.uid || "");
    const schoolId = schoolScope(req) || getActiveStateProfile().defaultSchoolId;
    const completed = new Map<string, string>();
    for (const [, row] of memoryTrainingCompletions) {
      if (row.uid === uid) completed.set(row.moduleId, row.completedAt);
    }
    try {
      const { db } = getFirebaseAdmin();
      const snap = await db.collection("teacherTraining").where("uid", "==", uid).limit(100).get();
      for (const doc of snap.docs) {
        const d = doc.data();
        if (d.moduleId && d.completedAt) completed.set(String(d.moduleId), String(d.completedAt));
      }
    } catch {
      // Memory fallback already populated
    }
    return res.json({
      schoolId,
      disclaimer: AP_TRAINING_DISCLAIMER,
      modules: AP_TRAINING_MODULES.map((m) => ({
        ...m,
        completedAt: completed.get(m.id) || null,
      })),
    });
  }
);

router.post(
  "/school/training-progress",
  requireFirebaseUser,
  requireRole(["faculty", "admin", "superadmin"]),
  rateLimit("ap-training", 40, 60_000),
  async (req: AuthenticatedRequest, res) => {
    const moduleId = clip(req.body?.moduleId, 64);
    const completed = req.body?.completed !== false;
    if (!AP_TRAINING_MODULES.some((m) => m.id === moduleId)) {
      return res.status(404).json({ error: "Unknown AP training module." });
    }
    const uid = String(req.appUser?.id || req.firebaseUser?.uid || "");
    const schoolId = schoolScope(req) || getActiveStateProfile().defaultSchoolId;
    const docId = `${uid}_${moduleId}`;
    const completedAt = new Date().toISOString();

    if (completed) {
      memoryTrainingCompletions.set(docId, {
        moduleId,
        uid,
        teacherName: String(req.appUser?.name || "Teacher"),
        schoolId,
        completedAt,
      });
    } else {
      memoryTrainingCompletions.delete(docId);
    }

    try {
      const { db } = getFirebaseAdmin();
      if (completed) {
        await db.collection("teacherTraining").doc(docId).set({
          moduleId,
          uid,
          teacherName: String(req.appUser?.name || "Teacher"),
          schoolId,
          completedAt,
          officialCertificate: false,
        });
      } else {
        await db.collection("teacherTraining").doc(docId).delete();
      }
    } catch {
      // Memory fallback updated
    }

    return res.json({
      ok: true,
      moduleId,
      completedAt: completed ? completedAt : null,
      disclaimer: AP_TRAINING_DISCLAIMER,
    });
  }
);

// 5. Role-Restricted Classroom Observations (Supplementary AP Framework; never public / never ranked)
router.get(
  "/school/observations",
  requireFirebaseUser,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req: AuthenticatedRequest, res) => {
    const role = req.appUser?.role;
    const userSchoolId = schoolScope(req) || undefined;
    if (!canAccessObservation(role, userSchoolId)) {
      return res.status(403).json({ error: "Classroom observations are restricted to authorized school staff." });
    }

    const records: ClassroomObservationRecord[] = [...memoryObservations];
    try {
      const { db } = getFirebaseAdmin();
      let q = db.collection("schoolObservations").limit(200);
      if (role !== "superadmin" && userSchoolId) {
        q = db.collection("schoolObservations").where("schoolId", "==", userSchoolId).limit(200);
      }
      const snap = await q.get();
      const ids = new Set(records.map((r) => r.id));
      for (const d of snap.docs) {
        const rec = d.data() as ClassroomObservationRecord;
        if (!ids.has(rec.id)) records.push(rec);
      }
    } catch {
      // Memory fallback already included
    }

    const filtered = records
      .filter((r) => canAccessObservation(role, userSchoolId, r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return res.json({
      framework: AP_OBSERVATION_FRAMEWORK_META,
      indicators: AP_OBSERVATION_INDICATORS,
      records: filtered,
    });
  }
);

router.post(
  "/school/observations",
  requireFirebaseUser,
  requireRole(["faculty", "admin", "superadmin"]),
  rateLimit("ap-observations", 30, 60_000),
  async (req: AuthenticatedRequest, res) => {
    const role = req.appUser?.role;
    const schoolId = schoolScope(req) || getActiveStateProfile().defaultSchoolId;
    if (!canAccessObservation(role, schoolId)) {
      return res.status(403).json({ error: "Access denied for classroom observation." });
    }
    const body = req.body || {};
    const grade = clip(body.grade, 20) || "Class 1";
    const subject = clip(body.subject, 40) || "Telugu";
    const observedTeacherName = clip(body.observedTeacherName, 80);
    if (observedTeacherName.length < 2) {
      return res.status(400).json({ error: "Provide the observed teacher name." });
    }
    const date = /^\d{4}-\d{2}-\d{2}$/.test(clip(body.date, 10)) ? clip(body.date, 10) : new Date().toISOString().slice(0, 10);
    const rawRatings = (body.ratings && typeof body.ratings === "object" ? body.ratings : {}) as Record<string, unknown>;
    const ratings: Record<string, ObservationRating> = {};
    for (const ind of AP_OBSERVATION_INDICATORS) {
      const val = String(rawRatings[ind.id] || "not_observed");
      ratings[ind.id] = (["not_observed", "emerging", "practicing", "strong"].includes(val) ? val : "not_observed") as ObservationRating;
    }

    const record: ClassroomObservationRecord = {
      id: `obs_${randomUUID().slice(0, 10)}`,
      schoolId,
      academicYear: getActiveAcademicYearConfig().id,
      grade,
      subject,
      observedTeacherName,
      observerUid: String(req.appUser?.id || req.firebaseUser?.uid || ""),
      observerName: String(req.appUser?.name || "School Admin"),
      observerRole: (role === "superadmin" ? "superadmin" : role === "faculty" ? "faculty" : "admin"),
      date,
      ratings,
      strengths: clip(body.strengths, 400),
      supportActions: clip(body.supportActions, 400),
      frameworkId: AP_OBSERVATION_FRAMEWORK_META.id,
      verificationStatus: AP_OBSERVATION_FRAMEWORK_META.verificationStatus,
      createdAt: new Date().toISOString(),
    };

    memoryObservations.unshift(record);
    try {
      const { db } = getFirebaseAdmin();
      await db.collection("schoolObservations").doc(record.id).set(record);
    } catch {
      // Stored in memory fallback
    }
    return res.json({ ok: true, record });
  }
);

// 6. SuperAdmin Telangana -> AP Migration Console (Dry-Run / Apply / Rollback)
router.post(
  "/superadmin/migration/run",
  requireFirebaseUser,
  requireRole(["superadmin"]),
  rateLimit("ap-migration", 10, 60_000),
  async (req: AuthenticatedRequest, res) => {
    const mode = clip(req.body?.mode, 20) || "dry_run";
    if (!["dry_run", "apply", "rollback"].includes(mode)) {
      return res.status(400).json({ error: "mode must be dry_run, apply, or rollback." });
    }

    // Build snapshot from Firestore when available, otherwise deterministic Schools/Sample snapshot.
    // Strictly NEVER reads personal diary collections!
    const snapshot: MigrationInputSnapshot = {
      schools: [...REAL_SCHOOLS, ...LEGACY_ARCHIVED_SCHOOLS].map((s) => ({ ...s })),
      students: [],
      readings: [],
      personalDiaryCount: 0,
    };

    let firestoreAvailable = false;
    try {
      const { db } = getFirebaseAdmin();
      const [studentSnap, readingSnap] = await Promise.all([
        db.collection("students").limit(500).get(),
        db.collection("publishedReadings").select("schoolId", "stateCode", "academicYear", "sourceRegistryId", "verificationStatus").limit(500).get(),
      ]);
      firestoreAvailable = true;
      snapshot.students = studentSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
      snapshot.readings = readingSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));

      if (mode === "apply") {
        const plan = planTelanganaToApMigration(snapshot);
        lastRollbackManifest = plan.rollbackManifest;
        for (const item of plan.items) {
          if (item.kind === "student_profile") {
            await db.collection("students").doc(item.id).set(
              {
                schoolId: item.afterSummary.schoolId,
                stateCode: "ap",
                academicYear: plan.targetAcademicYear,
                updatedAt: new Date().toISOString(),
              },
              { merge: true }
            );
          } else if (item.kind === "textbook_reading") {
            await db.collection("publishedReadings").doc(item.id).set(
              {
                stateCode: item.afterSummary.stateCode,
                academicYear: item.afterSummary.academicYear,
                verificationStatus: "pending_verification",
              },
              { merge: true }
            );
          }
        }
        return res.json({
          ok: true,
          mode,
          firestoreAvailable,
          plan,
        });
      }

      if (mode === "rollback") {
        let restored = 0;
        for (const entry of lastRollbackManifest) {
          await db.collection(entry.collection).doc(entry.docId).set(entry.previousFields, { merge: true });
          restored++;
        }
        return res.json({
          ok: true,
          mode,
          firestoreAvailable,
          restored,
        });
      }
    } catch {
      // Fall back to pure snapshot dry-run if Admin SDK IAM is unavailable
    }

    const plan = planTelanganaToApMigration(snapshot);
    if (mode === "apply") lastRollbackManifest = plan.rollbackManifest;
    return res.json({
      ok: true,
      mode,
      firestoreAvailable,
      plan,
    });
  }
);

export default router;
