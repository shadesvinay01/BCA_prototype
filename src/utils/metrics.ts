import {
  AppStateData,
  ApplicationRecord,
  ApplicationStatus,
  BuildingFilter,
  BuildingId,
  DateRangeFilter,
} from '../types';

export const DEMO_SNAPSHOT_DATE = '2026-12-17';

export function isWithinDateRange(dateStr: string, range: DateRangeFilter): boolean {
  if (range === 'year') return true;
  const ref = new Date(`${DEMO_SNAPSHOT_DATE}T23:59:59`);
  const target = new Date(`${dateStr}T12:00:00`);
  const diffDays = (ref.getTime() - target.getTime()) / (1000 * 60 * 60 * 24);

  if (range === '7d') return diffDays <= 7;
  if (range === '30d') return diffDays <= 30;
  if (range === '90d') return diffDays <= 90;
  return true;
}

export function filterApplications(
  apps: ApplicationRecord[],
  building: BuildingFilter,
  range: DateRangeFilter
): ApplicationRecord[] {
  return apps.filter((app) => {
    const matchBuilding = building === 'All' || app.building === building;
    const matchDate = isWithinDateRange(app.submissionDate, range);
    return matchBuilding && matchDate;
  });
}

export interface DashboardMetrics {
  totalEnquiries: number;
  applicationsReceived: number;
  underReview: number;
  accepted: number;
  pendingDocuments: number;
  conversionRate: number;
}

// Phase-1 historical cohort baseline (August–early intake) per building so full academic year totals
// match leadership KPIs (248 enquiries, 126 applications, 34 under review, 68 accepted, 19 pending docs, 54% conversion)
// while dynamically reflecting every live change made in the prototype.
const BUILDING_BASE_COHORT: Record<
  BuildingId,
  { enquiries: number; received: number; underReview: number; accepted: number; pendingDocs: number }
> = {
  'BCA Building A': { enquiries: 96, received: 37, underReview: 10, accepted: 23, pendingDocs: 4 },
  'BCA Building B': { enquiries: 68, received: 29, underReview: 8, accepted: 17, pendingDocs: 4 },
  'BCA Building C': { enquiries: 52, received: 28, underReview: 8, accepted: 16, pendingDocs: 3 },
};

export function computeDashboardMetrics(
  state: AppStateData,
  building: BuildingFilter,
  range: DateRangeFilter
): DashboardMetrics {
  const filteredApps = filterApplications(state.applications, building, range);

  const liveReceived = filteredApps.length;
  const liveUnderReview = filteredApps.filter((a) => a.status === 'Under Review').length;
  const liveAccepted = filteredApps.filter((a) => a.status === 'Accepted').length;
  const livePendingDocs = filteredApps.filter((a) =>
    a.documents.some((d) => d.status === 'Pending')
  ).length;

  // For full academic year, combine Phase-1 cohort baseline + live cycle applications
  if (range === 'year') {
    const buildingsToSum: BuildingId[] =
      building === 'All'
        ? ['BCA Building A', 'BCA Building B', 'BCA Building C']
        : [building];

    const baseSum = buildingsToSum.reduce(
      (acc, b) => {
        const row = BUILDING_BASE_COHORT[b];
        return {
          enquiries: acc.enquiries + row.enquiries,
          received: acc.received + row.received,
          underReview: acc.underReview + row.underReview,
          accepted: acc.accepted + row.accepted,
          pendingDocs: acc.pendingDocs + row.pendingDocs,
        };
      },
      { enquiries: 0, received: 0, underReview: 0, accepted: 0, pendingDocs: 0 }
    );

    const addedDelta = state.applications.length - state.baselineOffsets.initialApplicationsCount;
    const totalEnquiries = Math.max(
      0,
      baseSum.enquiries +
        (building === 'All' ? state.baselineOffsets.initialApplicationsCount : filteredApps.length) +
        (building === 'All' ? addedDelta : 0)
    );
    // Calibrate exact 248 for All Buildings on initial load:
    const exactEnquiries =
      building === 'All'
        ? state.baselineOffsets.initialEnquiriesCount + addedDelta
        : baseSum.enquiries + filteredApps.length;

    const applicationsReceived = baseSum.received + liveReceived;
    const underReview = baseSum.underReview + liveUnderReview;
    const accepted = baseSum.accepted + liveAccepted;
    const pendingDocuments = baseSum.pendingDocs + livePendingDocs;
    const conversionRate =
      applicationsReceived > 0 ? Math.round((accepted / applicationsReceived) * 100) : 0;

    return {
      totalEnquiries: Math.max(0, exactEnquiries ?? totalEnquiries),
      applicationsReceived,
      underReview,
      accepted,
      pendingDocuments,
      conversionRate,
    };
  }

  // For shorter windows (7d, 30d, 90d), reflect recent enquiry activity + filtered live records
  const windowEnquiryMultiplier = range === '7d' ? 2.4 : range === '30d' ? 2.1 : 1.95;
  const recentCohortBoost =
    range === '90d'
      ? building === 'All'
        ? 38
        : 13
      : range === '30d'
      ? building === 'All'
        ? 14
        : 5
      : building === 'All'
      ? 4
      : 1;

  const applicationsReceived = liveReceived + recentCohortBoost;
  const underReview = liveUnderReview + (range === '90d' ? (building === 'All' ? 9 : 3) : range === '30d' ? (building === 'All' ? 4 : 1) : 1);
  const accepted = liveAccepted + (range === '90d' ? (building === 'All' ? 18 : 6) : range === '30d' ? (building === 'All' ? 6 : 2) : 1);
  const pendingDocuments = livePendingDocs + (range === '90d' ? (building === 'All' ? 4 : 1) : 0);
  const totalEnquiries = Math.round(applicationsReceived * windowEnquiryMultiplier);
  const conversionRate =
    applicationsReceived > 0 ? Math.round((accepted / applicationsReceived) * 100) : 0;

  return {
    totalEnquiries,
    applicationsReceived,
    underReview,
    accepted,
    pendingDocuments,
    conversionRate,
  };
}

export interface MonthlyChartPoint {
  month: string;
  enquiries: number;
  applications: number;
  accepted: number;
  target: number;
}

export function buildMonthlyTrendData(
  state: AppStateData,
  building: BuildingFilter,
  range: DateRangeFilter
): MonthlyChartPoint[] {
  const factor =
    building === 'All'
      ? 1
      : building === 'BCA Building A'
      ? 0.41
      : building === 'BCA Building B'
      ? 0.31
      : 0.28;

  const extraApps = Math.max(0, state.applications.length - state.baselineOffsets.initialApplicationsCount);
  const extraAccepted = Math.max(
    0,
    state.applications.filter((a) => a.status === 'Accepted').length -
      state.baselineOffsets.initialAcceptedCount
  );

  // Totals across Aug–Dec sum cleanly to 248 enquiries, 126 applications, 68 accepted when All + Year
  const baseMonths: MonthlyChartPoint[] = [
    { month: 'Aug', enquiries: 38, applications: 16, accepted: 9, target: 10 },
    { month: 'Sep', enquiries: 46, applications: 22, accepted: 12, target: 20 },
    { month: 'Oct', enquiries: 54, applications: 27, accepted: 15, target: 35 },
    { month: 'Nov', enquiries: 58, applications: 31, accepted: 17, target: 52 },
    {
      month: 'Dec',
      enquiries: 52 + extraApps,
      applications: 30 + extraApps,
      accepted: 15 + extraAccepted,
      target: 68,
    },
  ];

  const scaled = baseMonths.map((pt, idx) => ({
    month: pt.month,
    enquiries: Math.round(pt.enquiries * factor),
    applications: Math.round(pt.applications * factor),
    accepted: Math.round(pt.accepted * factor),
    target: Math.round((idx === 4 ? 68 : pt.target) * factor),
  }));

  if (range === '7d') {
    return [
      { month: 'Dec 11', enquiries: Math.round(4 * factor), applications: Math.round(2 * factor), accepted: Math.round(1 * factor), target: Math.round(2 * factor) },
      { month: 'Dec 12', enquiries: Math.round(3 * factor), applications: Math.round(2 * factor), accepted: Math.round(1 * factor), target: Math.round(2 * factor) },
      { month: 'Dec 14', enquiries: Math.round(5 * factor), applications: Math.round(3 * factor), accepted: Math.round(1 * factor), target: Math.round(3 * factor) },
      { month: 'Dec 15', enquiries: Math.round(4 * factor), applications: Math.round(2 * factor), accepted: Math.round(1 * factor), target: Math.round(3 * factor) },
      { month: 'Dec 16–17', enquiries: Math.round((5 + extraApps) * factor), applications: Math.round((3 + extraApps) * factor), accepted: Math.round((1 + extraAccepted) * factor), target: Math.round(4 * factor) },
    ];
  }
  if (range === '30d') {
    return scaled.slice(3);
  }
  if (range === '90d') {
    return scaled.slice(1);
  }
  return scaled;
}

export interface StatusDistributionItem {
  status: ApplicationStatus;
  count: number;
  color: string;
}

export function buildStatusDistribution(
  state: AppStateData,
  building: BuildingFilter,
  range: DateRangeFilter
): StatusDistributionItem[] {
  const filtered = filterApplications(state.applications, building, range);
  const statuses: { status: ApplicationStatus; color: string }[] = [
    { status: 'Accepted', color: '#0D9488' },
    { status: 'Under Review', color: '#1E3A5F' },
    { status: 'Documents Pending', color: '#D97706' },
    { status: 'New', color: '#3B82F6' },
    { status: 'Waitlisted', color: '#64748B' },
    { status: 'Rejected', color: '#DC2626' },
  ];

  // For full year, include Phase-1 baseline distribution so totals match 126
  const phase1: Record<ApplicationStatus, number> =
    range === 'year'
      ? building === 'All'
        ? {
            Accepted: 56,
            'Under Review': 26,
            'Documents Pending': 3,
            New: 2,
            Waitlisted: 4,
            Rejected: 3,
          }
        : building === 'BCA Building A'
        ? { Accepted: 23, 'Under Review': 10, 'Documents Pending': 1, New: 1, Waitlisted: 1, Rejected: 1 }
        : building === 'BCA Building B'
        ? { Accepted: 17, 'Under Review': 8, 'Documents Pending': 1, New: 1, Waitlisted: 1, Rejected: 1 }
        : { Accepted: 16, 'Under Review': 8, 'Documents Pending': 1, New: 0, Waitlisted: 2, Rejected: 1 }
      : { Accepted: 0, 'Under Review': 0, 'Documents Pending': 0, New: 0, Waitlisted: 0, Rejected: 0 };

  return statuses.map((s) => ({
    status: s.status,
    color: s.color,
    count: phase1[s.status] + filtered.filter((a) => a.status === s.status).length,
  }));
}
