// Run with: npx tsx --test src/data/apPlatform.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AP_OFFICIAL_PORTALS,
  AP_SOURCE_REGISTRY,
  pendingVerificationDocuments,
} from './apSourceRegistry';
import { AP_DISTRICTS, AP_DISTRICT_COUNT, districtByIdOrName, districtsByRegion } from './apDistricts';
import {
  addAcademicYearConfig,
  getActiveAcademicYearConfig,
  getActiveStateProfile,
  getPlatformStateConfig,
  resolveSchoolId,
  setPlatformStateConfig,
} from './stateConfig';
import { AP_SYLLABUS, apSyllabusFor, apSyllabusLabIds } from './apSyllabus';
import { activeSyllabusFor, activeSyllabusLabIds } from './activeSyllabus';
import { labChaptersFor, labChapterById } from './learnPlay';
import {
  AP_ACADEMIC_YEAR_SUMMARIES,
  dayCalendarStatus,
  isCalendarVacationDate,
  isNoBagDaySaturday,
  mergeCalendarEvents,
} from './apAcademicCalendar';
import { AP_ASSESSMENT_TEMPLATES, BSE_AP_SSC_BLUEPRINTS, assessmentsForGrade } from './apAssessments';
import { AP_TRAINING_DISCLAIMER, AP_TRAINING_MODULES } from './apTeacherTraining';
import {
  AP_OBSERVATION_FRAMEWORK_META,
  AP_OBSERVATION_INDICATORS,
  canAccessObservation,
  summarizeObservation,
} from './apObservations';

test('AP source registry captures 4 official portals and separates pending verification items', () => {
  assert.equal(AP_OFFICIAL_PORTALS.length, 4);
  assert.ok(AP_OFFICIAL_PORTALS.some((p) => p.url === 'https://cse.ap.gov.in/'));
  assert.ok(AP_OFFICIAL_PORTALS.some((p) => p.url === 'https://scert.ap.gov.in/'));
  assert.ok(AP_OFFICIAL_PORTALS.some((p) => p.url === 'https://samagrashiksha.ap.gov.in/'));
  assert.ok(AP_OFFICIAL_PORTALS.some((p) => p.url === 'https://bse.ap.gov.in/'));
  assert.ok(pendingVerificationDocuments().length >= 3);
  assert.ok(AP_SOURCE_REGISTRY.filter((d) => d.verificationStatus === 'verified_official').length >= 3);
  assert.ok(AP_SOURCE_REGISTRY.every((d) => d.accessDate === '2026-12-16'));
});

test('Andhra Pradesh 26 reorganized districts and 3 regions are accurately represented', () => {
  assert.equal(AP_DISTRICT_COUNT, 26);
  assert.equal(AP_DISTRICTS.length, 26);
  assert.equal(districtsByRegion('Uttarandhra').length, 6);
  assert.equal(districtsByRegion('Coastal Andhra').length, 12);
  assert.equal(districtsByRegion('Rayalaseema').length, 8);
  const vja = districtByIdOrName('Vijayawada');
  assert.equal(vja?.id, 'ntr');
  assert.equal(districtByIdOrName('Tirupati')?.nativeName, 'తిరుపతి');
});

test('state configuration defaults to AP 2026-27 and supports switching/adding years cleanly', () => {
  const initial = getPlatformStateConfig();
  assert.equal(initial.activeState, 'ap');
  assert.equal(initial.activeAcademicYear, '2026-27');
  assert.equal(getActiveStateProfile().name, 'Andhra Pradesh');
  assert.equal(resolveSchoolId('school_telangana_ktr'), 'school_ap_vijayawada_101');

  try {
    addAcademicYearConfig({
      id: '2027-28',
      label: 'Academic Year 2027-28',
      startDate: '2027-06-12',
      endDate: '2028-04-23',
      status: 'upcoming',
      workingDays: 229,
      holidays: 87,
    });
    assert.ok(getPlatformStateConfig().academicYears.some((y) => y.id === '2027-28'));
    setPlatformStateConfig({ activeAcademicYear: '2025-26' });
    assert.equal(getActiveAcademicYearConfig().workingDays, 233);
  } finally {
    setPlatformStateConfig({
      activeState: 'ap',
      activeAcademicYear: '2026-27',
    });
  }
});

test('AP syllabus covers Classes 1-10 and Learn & Play scopes Andhra Pradesh vs Telangana history labs', () => {
  for (let g = 1; g <= 10; g++) {
    assert.ok(AP_SYLLABUS[g].length >= 4, `Class ${g} AP syllabus missing`);
  }
  assert.ok(apSyllabusFor('Class 1', 'Telugu').some((b) => b.book.includes('Telugu Thota')));
  assert.ok(apSyllabusFor('Class 1', 'English').some((b) => b.book.includes('Blossoms')));
  assert.ok(apSyllabusLabIds('Class 10').has('hs-andhra-pradesh'));

  setPlatformStateConfig({ activeState: 'ap' });
  const apSocial = labChaptersFor('Social', 'Class 10').map((c) => c.id);
  assert.ok(apSocial.includes('hs-andhra-pradesh'));
  assert.ok(!apSocial.includes('hs-telangana'));
  assert.ok(activeSyllabusFor('Class 6', 'Science').length >= 1);
  assert.ok(activeSyllabusLabIds('Class 10').has('hs-andhra-pradesh'));
  assert.ok(labChapterById('hs-andhra-pradesh'));
});

test('AP academic calendar validates No Bag Day Saturdays, vacations, and merged custom school events', () => {
  assert.equal(AP_ACADEMIC_YEAR_SUMMARIES['2026-27'].workingDays, 229);
  assert.equal(AP_ACADEMIC_YEAR_SUMMARIES['2025-26'].workingDays, 233);
  // 2026-08-01 is a Saturday
  assert.equal(isNoBagDaySaturday('2026-08-01'), true);
  assert.equal(isNoBagDaySaturday('2026-08-03'), false);
  // Dasara vacation 2026-10-17 is Saturday -> holiday overrides No Bag Day
  assert.equal(isCalendarVacationDate('2026-10-17', '2026-27'), true);
  assert.equal(dayCalendarStatus('2026-10-17', '2026-27').isNoBagDay, false);
  assert.equal(dayCalendarStatus('2026-08-01', '2026-27').isNoBagDay, true);

  const merged = mergeCalendarEvents('2026-27', [
    {
      id: 'local-1',
      academicYear: '2026-27',
      title: 'School Reading Mela',
      startDate: '2026-08-15',
      endDate: '2026-08-15',
      category: 'school_custom',
      scope: 'school_local',
      readOnly: false,
      verificationStatus: 'supplementary',
      provenance: 'pathana_shakthi_supplementary',
      sourceDocId: 'school-custom',
    },
  ]);
  assert.ok(merged.some((e) => e.id === 'ap-2627-fa1' && e.readOnly === true));
  assert.ok(merged.some((e) => e.id === 'local-1' && e.scope === 'school_local'));
});

test('AP assessments include CBA, FA/SA, and BSE AP Class 10 SSC 50+50 General Science split', () => {
  assert.ok(AP_ASSESSMENT_TEMPLATES.some((a) => a.id === 'cba_1'));
  assert.ok(assessmentsForGrade('Class 10').some((a) => a.id === 'ssc_public'));
  const sci = BSE_AP_SSC_BLUEPRINTS.find((b) => b.subject.includes('General Science'));
  assert.ok(sci);
  assert.equal(sci!.totalMarks, 100);
  assert.equal(sci!.sections[0].marks + sci!.sections[1].marks, 100);
  assert.equal(sci!.sections[0].marks, 50);
  assert.equal(sci!.sections[1].marks, 50);
});

test('AP teacher training disclaimer & observation RBAC enforce safety and role privacy', () => {
  assert.ok(AP_TRAINING_MODULES.length >= 5);
  assert.match(AP_TRAINING_DISCLAIMER, /NOT an official/i);
  assert.equal(AP_OBSERVATION_INDICATORS.length, 20);
  assert.equal(AP_OBSERVATION_FRAMEWORK_META.verificationStatus, 'supplementary');

  assert.equal(canAccessObservation('student', 'school_ap_vijayawada_101'), false);
  assert.equal(canAccessObservation('admin', 'school_ap_vijayawada_101', { schoolId: 'other_school' }), false);
  assert.equal(canAccessObservation('admin', 'school_ap_vijayawada_101', { schoolId: 'school_ap_vijayawada_101' }), true);
  assert.equal(canAccessObservation('superadmin', undefined, { schoolId: 'other_school' }), true);

  const sum = summarizeObservation({ 'obs-01': 'strong', 'obs-02': 'practicing', 'obs-03': 'not_observed' });
  assert.equal(sum.observed, 2);
  assert.equal(sum.strong, 1);
  assert.equal(sum.practicing, 1);
});
