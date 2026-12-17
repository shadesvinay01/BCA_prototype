import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { BuildingFilter, DateRangeFilter, GradeLevel } from '../types';
import { useApp } from '../context/AppContext';
import {
  buildMonthlyTrendData,
  buildStatusDistribution,
  computeDashboardMetrics,
  filterApplications,
} from '../utils/metrics';
import { downloadCsv } from '../utils/csv';
import { Badge, statusTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { RoleRestrictedNotice } from '../components/ui/RoleRestrictedNotice';

const GRADES: GradeLevel[] = [
  'Kindergarten',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
];

export const ReportsPage: React.FC = () => {
  const {
    data,
    permissions,
    selectedBuilding,
    setSelectedBuilding,
    selectedDateRange,
    setSelectedDateRange,
    showToast,
  } = useApp();

  const [gradeFilter, setGradeFilter] = useState<'All' | GradeLevel>('All');

  if (!permissions.canViewReports) {
    return (
      <RoleRestrictedNotice
        moduleName="Enrollment & Admissions Reports"
        allowedRoles="Administrator or Admissions Staff"
      />
    );
  }

  const filteredApps = useMemo(() => {
    return filterApplications(data.applications, selectedBuilding, selectedDateRange).filter(
      (a) => gradeFilter === 'All' || a.gradeApplying === gradeFilter
    );
  }, [data.applications, selectedBuilding, selectedDateRange, gradeFilter]);

  const metrics = useMemo(
    () => computeDashboardMetrics(data, selectedBuilding, selectedDateRange),
    [data, selectedBuilding, selectedDateRange]
  );

  const statusDist = useMemo(
    () => buildStatusDistribution(data, selectedBuilding, selectedDateRange),
    [data, selectedBuilding, selectedDateRange]
  );

  const monthlyTrend = useMemo(
    () => buildMonthlyTrendData(data, selectedBuilding, selectedDateRange),
    [data, selectedBuilding, selectedDateRange]
  );

  const gradeBreakdown = useMemo(() => {
    return GRADES.filter((g) => gradeFilter === 'All' || g === gradeFilter).map((grade) => {
      const cfg = data.settings.grades.find((c) => c.grade === grade);
      const apps = filteredApps.filter((a) => a.gradeApplying === grade);
      const accepted = apps.filter((a) => a.status === 'Accepted').length;
      const underReview = apps.filter((a) => a.status === 'Under Review').length;
      const docsPending = apps.filter((a) => a.documents.some((d) => d.status === 'Pending')).length;
      return {
        grade,
        building: cfg?.building ?? 'BCA Building A',
        capacity: cfg?.seatCapacity ?? 50,
        enrolledBase: cfg?.enrolledBase ?? 30,
        activeApps: apps.length,
        accepted,
        underReview,
        docsPending,
      };
    });
  }, [data.settings.grades, filteredApps, gradeFilter]);

  const buildingBreakdown = useMemo(() => {
    return data.settings.buildings
      .filter((b) => selectedBuilding === 'All' || b.id === selectedBuilding)
      .map((b) => {
        const apps = filteredApps.filter((a) => a.building === b.id);
        const accepted = apps.filter((a) => a.status === 'Accepted').length;
        const underReview = apps.filter((a) => a.status === 'Under Review').length;
        const projected = b.currentEnrolledBase + accepted;
        const utilization = Math.min(100, Math.round((projected / b.capacity) * 100));
        return {
          ...b,
          activeApps: apps.length,
          accepted,
          underReview,
          projected,
          utilization,
        };
      });
  }, [data.settings.buildings, filteredApps, selectedBuilding]);

  const pendingDocsReport = useMemo(() => {
    return filteredApps
      .map((app) => ({
        ...app,
        missingDocs: app.documents.filter((d) => d.status === 'Pending').map((d) => d.type),
      }))
      .filter((app) => app.missingDocs.length > 0);
  }, [filteredApps]);

  const handleExportApplicationsCsv = () => {
    downloadCsv(
      `bca_applications_report_${selectedBuilding.replace(/\s+/g, '_').toLowerCase()}.csv`,
      [
        'Application ID',
        'Student Name',
        'Grade',
        'Building',
        'Parent/Guardian',
        'Email',
        'Submission Date',
        'Status',
        'Docs Received',
      ],
      filteredApps.map((a) => [
        a.id,
        `${a.studentFirstName} ${a.studentLastName}`,
        a.gradeApplying,
        a.building,
        a.parentName,
        a.parentEmail,
        a.submissionDate,
        a.status,
        `${a.documents.filter((d) => d.status === 'Received').length}/${a.documents.length}`,
      ])
    );
    showToast('CSV Exported', `Downloaded ${filteredApps.length} application records.`);
  };

  const handleExportPendingDocsCsv = () => {
    downloadCsv(
      'bca_pending_documents_report.csv',
      ['Application ID', 'Student Name', 'Grade', 'Building', 'Guardian', 'Phone', 'Missing Documents'],
      pendingDocsReport.map((r) => [
        r.id,
        `${r.studentFirstName} ${r.studentLastName}`,
        r.gradeApplying,
        r.building,
        r.parentName,
        r.phoneNumber,
        r.missingDocs.join('; '),
      ])
    );
    showToast('Pending Documents CSV Exported', `Exported ${pendingDocsReport.length} incomplete files.`);
  };

  const handleExportGradeSummaryCsv = () => {
    downloadCsv(
      'bca_grade_enrollment_summary.csv',
      ['Grade', 'Building', 'Seat Capacity', 'Baseline Enrolled', 'Active Applications', 'Accepted', 'Under Review', 'Pending Docs'],
      gradeBreakdown.map((g) => [
        g.grade,
        g.building,
        g.capacity,
        g.enrolledBase,
        g.activeApps,
        g.accepted,
        g.underReview,
        g.docsPending,
      ])
    );
    showToast('Grade Summary CSV Exported');
  };

  return (
    <div className="space-y-6">
      {/* Print-Only Header */}
      <div className="hidden print-only border-b border-slate-300 pb-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              {data.settings.academyName} — Executive Admissions Report
            </h1>
            <p className="text-xs text-slate-600">
              BCA Connect • Academic Year {data.settings.academicYear} • Scope:{' '}
              {selectedBuilding === 'All' ? 'All Buildings' : selectedBuilding}
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            DEMO ENVIRONMENT — Fictional Data Only
          </div>
        </div>
      </div>

      {/* Controls & Export Toolbar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Report date range"
            value={selectedDateRange}
            onChange={(e) => setSelectedDateRange(e.target.value as DateRangeFilter)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="year">This academic year</option>
            <option value="90d">Last 90 days</option>
            <option value="30d">Last 30 days</option>
            <option value="7d">Last 7 days</option>
          </select>

          <select
            aria-label="Report building filter"
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value as BuildingFilter)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">All Buildings</option>
            <option value="BCA Building A">BCA Building A</option>
            <option value="BCA Building B">BCA Building B</option>
            <option value="BCA Building C">BCA Building C</option>
          </select>

          <select
            aria-label="Report grade filter"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value as 'All' | GradeLevel)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">All Grades (K–6)</option>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportApplicationsCsv}>
            <Download className="h-3.5 w-3.5" />
            Applications CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportGradeSummaryCsv}>
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Grade Summary CSV
          </Button>
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      {/* 1. Enrollment Summary */}
      <section className="print-card rounded-xl border border-slate-200 bg-white p-5 shadow-card">
        <h2 className="font-display text-sm font-semibold text-slate-900">
          1. Executive Enrollment Summary
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Total Enquiries', metrics.totalEnquiries],
            ['Applications Received', metrics.applicationsReceived],
            ['Under Review', metrics.underReview],
            ['Accepted', metrics.accepted],
            ['Pending Documents', metrics.pendingDocuments],
            ['Conversion Rate', `${metrics.conversionRate}%`],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
              <div className="text-[11px] font-medium text-slate-500">{label}</div>
              <div className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums">
                {val}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Applications by Status & 3. Building-wise Enrollment */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="print-card rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-5">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            2. Applications by Status
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Cycle Total</th>
                  <th className="py-2 text-right">Active Table</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statusDist.map((row) => {
                  const activeCount = filteredApps.filter((a) => a.status === row.status).length;
                  return (
                    <tr key={row.status}>
                      <td className="py-2.5">
                        <Badge tone={statusTone(row.status)} dot>
                          {row.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                        {row.count}
                      </td>
                      <td className="py-2.5 text-right text-slate-500 tabular-nums">
                        {activeCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="print-card rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-7">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            3. Building-Wise Enrollment Summary
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                  <th className="py-2">Building</th>
                  <th className="py-2">Grades</th>
                  <th className="py-2 text-right">Capacity</th>
                  <th className="py-2 text-right">Projected Enrolled</th>
                  <th className="py-2 text-right">Active Apps</th>
                  <th className="py-2 text-right">Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {buildingBreakdown.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 font-semibold text-slate-900">{b.id}</td>
                    <td className="py-2.5 text-slate-600">{b.gradesCovered}</td>
                    <td className="py-2.5 text-right text-slate-600 tabular-nums">{b.capacity}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                      {b.projected}
                    </td>
                    <td className="py-2.5 text-right text-slate-700 tabular-nums">
                      {b.activeApps}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-teal-700 tabular-nums">
                      {b.utilization}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 4. Grade-Wise Applications & 5. Monthly Admission Trends */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="print-card rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            4. Grade-Wise Applications
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                  <th className="py-2">Grade</th>
                  <th className="py-2">Building</th>
                  <th className="py-2 text-right">Seat Cap</th>
                  <th className="py-2 text-right">Active Apps</th>
                  <th className="py-2 text-right">Accepted</th>
                  <th className="py-2 text-right">Pending Docs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gradeBreakdown.map((g) => (
                  <tr key={g.grade}>
                    <td className="py-2.5 font-semibold text-slate-900">{g.grade}</td>
                    <td className="py-2.5 text-slate-600">{g.building}</td>
                    <td className="py-2.5 text-right text-slate-600 tabular-nums">{g.capacity}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                      {g.activeApps}
                    </td>
                    <td className="py-2.5 text-right text-teal-700 font-medium tabular-nums">
                      {g.accepted}
                    </td>
                    <td className="py-2.5 text-right text-amber-700 tabular-nums">
                      {g.docsPending}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="print-card rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            5. Monthly Admission Trends
          </h2>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="applications" name="Applications" fill="#0B172B" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="accepted" name="Accepted" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 6. Pending Document Report */}
      <section className="print-card rounded-xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900">
              6. Pending Document Compliance Report ({pendingDocsReport.length} files incomplete)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Active cycle applicants with one or more required documents awaiting submission.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="no-print"
            onClick={handleExportPendingDocsCsv}
            disabled={pendingDocsReport.length === 0}
          >
            <Download className="h-3.5 w-3.5" />
            Export Pending Docs CSV
          </Button>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                <th className="py-2 pr-4">App ID</th>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Grade &amp; Building</th>
                <th className="py-2 pr-4">Guardian Contact</th>
                <th className="py-2">Missing Documents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingDocsReport.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-700 tabular-nums whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                    {item.studentFirstName} {item.studentLastName}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">
                    {item.gradeApplying} • {item.building}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">
                    {item.parentName} ({item.phoneNumber})
                  </td>
                  <td className="py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {item.missingDocs.map((doc) => (
                        <Badge key={doc} tone="amber">
                          {doc}
                        </Badge>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {pendingDocsReport.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    All filtered applications have complete document checklists.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
