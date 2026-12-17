import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  FolderClock,
  Mail,
  MessageSquare,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { BuildingFilter, DateRangeFilter } from '../types';
import { useApp } from '../context/AppContext';
import {
  buildMonthlyTrendData,
  buildStatusDistribution,
  computeDashboardMetrics,
  filterApplications,
} from '../utils/metrics';
import { Badge, priorityTone, statusTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const DATE_OPTIONS: { value: DateRangeFilter; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'year', label: 'This academic year' },
];

export const OverviewPage: React.FC = () => {
  const {
    data,
    permissions,
    selectedBuilding,
    setSelectedBuilding,
    selectedDateRange,
    setSelectedDateRange,
    updateTaskStatus,
  } = useApp();
  const navigate = useNavigate();

  const metrics = useMemo(
    () => computeDashboardMetrics(data, selectedBuilding, selectedDateRange),
    [data, selectedBuilding, selectedDateRange]
  );

  const monthlyData = useMemo(
    () => buildMonthlyTrendData(data, selectedBuilding, selectedDateRange),
    [data, selectedBuilding, selectedDateRange]
  );

  const statusDist = useMemo(
    () => buildStatusDistribution(data, selectedBuilding, selectedDateRange),
    [data, selectedBuilding, selectedDateRange]
  );

  const totalDistCount = useMemo(
    () => statusDist.reduce((sum, item) => sum + item.count, 0),
    [statusDist]
  );

  const recentApps = useMemo(() => {
    return filterApplications(data.applications, selectedBuilding, selectedDateRange)
      .slice()
      .sort((a, b) => b.submissionDate.localeCompare(a.submissionDate))
      .slice(0, 5);
  }, [data.applications, selectedBuilding, selectedDateRange]);

  const pendingTasks = useMemo(() => {
    return data.tasks
      .filter(
        (t) =>
          t.status !== 'Completed' &&
          (selectedBuilding === 'All' || t.building === selectedBuilding)
      )
      .slice(0, 5);
  }, [data.tasks, selectedBuilding]);

  const latestComms = useMemo(() => {
    return data.communications
      .filter((c) => selectedBuilding === 'All' || c.building === selectedBuilding)
      .slice(0, 4);
  }, [data.communications, selectedBuilding]);

  const buildingSummaries = useMemo(() => {
    return data.settings.buildings.map((b) => {
      const buildingApps = data.applications.filter((a) => a.building === b.id);
      const acceptedLive = buildingApps.filter((a) => a.status === 'Accepted').length;
      const underReviewLive = buildingApps.filter((a) => a.status === 'Under Review').length;
      const totalCycleAccepted =
        b.id === 'BCA Building A'
          ? 23 + acceptedLive
          : b.id === 'BCA Building B'
          ? 17 + acceptedLive
          : 16 + acceptedLive;
      const projectedEnrolled = b.currentEnrolledBase + acceptedLive;
      const utilizationPct = Math.min(100, Math.round((projectedEnrolled / b.capacity) * 100));
      return {
        ...b,
        activeApps: buildingApps.length,
        acceptedTotal: totalCycleAccepted,
        underReviewLive,
        projectedEnrolled,
        utilizationPct,
      };
    });
  }, [data.applications, data.settings.buildings]);

  const kpiCards = [
    {
      label: 'Total Enquiries',
      value: metrics.totalEnquiries.toLocaleString(),
      sub: 'Prospective family interest',
      icon: Users,
      accent: 'text-navy-900 bg-slate-100',
    },
    {
      label: 'Applications Received',
      value: metrics.applicationsReceived.toLocaleString(),
      sub: `AY ${data.settings.academicYear} intake`,
      icon: FileText,
      accent: 'text-navy-900 bg-slate-100',
    },
    {
      label: 'Under Review',
      value: metrics.underReview.toLocaleString(),
      sub: 'Active committee evaluation',
      icon: Clock,
      accent: 'text-sky-700 bg-sky-50',
    },
    {
      label: 'Accepted Applications',
      value: metrics.accepted.toLocaleString(),
      sub: 'Offers extended & confirmed',
      icon: UserCheck,
      accent: 'text-teal-700 bg-teal-50',
    },
    {
      label: 'Pending Documents',
      value: metrics.pendingDocuments.toLocaleString(),
      sub: 'Files awaiting verification',
      icon: FolderClock,
      accent: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Enrollment Conversion',
      value: `${metrics.conversionRate}%`,
      sub: 'Accepted / Applications',
      icon: TrendingUp,
      accent: 'text-teal-700 bg-teal-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Academy Admissions &amp; Operations Summary
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {selectedBuilding === 'All' ? 'All 3 BCA Campus Buildings' : selectedBuilding} •{' '}
            {DATE_OPTIONS.find((d) => d.value === selectedDateRange)?.label} • Academic Year{' '}
            {data.settings.academicYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Filter Pills */}
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <Calendar className="ml-2 mr-1 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            {DATE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedDateRange(opt.value)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedDateRange === opt.value
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Building Filter */}
          <select
            aria-label="Dashboard building filter"
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value as BuildingFilter)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">All Buildings</option>
            <option value="BCA Building A">BCA Building A</option>
            <option value="BCA Building B">BCA Building B</option>
            <option value="BCA Building C">BCA Building C</option>
          </select>
        </div>
      </div>

      {/* 6 Leadership KPI Cards */}
      <section aria-label="Key Performance Metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-card transition-shadow hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${kpi.accent}`}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {kpi.value}
              </div>
              <p className="mt-1 text-[11px] text-slate-500 truncate">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Primary Charts Row */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Enrollment Trend Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Enrollment &amp; Acceptance Trend
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Accepted placements compared to seasonal intake pacing
              </p>
            </div>
            <Badge tone="teal">On Target</Badge>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="acceptedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="accepted"
                  name="Accepted"
                  stroke="#0D9488"
                  strokeWidth={2.25}
                  fill="url(#acceptedFill)"
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#0B172B"
                  strokeWidth={1.75}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Enquiry vs Application Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Enquiries vs. Applications
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Top-of-funnel prospective inquiries converting to submitted packets
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-navy-900" />
                Enquiries
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" />
                Applications
              </span>
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                  }}
                />
                <Bar dataKey="enquiries" name="Enquiries" fill="#0B172B" radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Bar
                  dataKey="applications"
                  name="Applications"
                  fill="#0D9488"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Secondary Analytics Row: Status Distribution + Building Summary */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Status Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-5">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Application Status Distribution
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Current stage breakdown ({totalDistCount} applications in view)
          </p>

          <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDist.filter((s) => s.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={2}
                  >
                    {statusDist
                      .filter((s) => s.count > 0)
                      .map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {statusDist.map((item) => {
                const pct = totalDistCount > 0 ? Math.round((item.count / totalDistCount) * 100) : 0;
                return (
                  <div key={item.status} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-slate-700">{item.status}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-semibold text-slate-900">{item.count}</span>
                      <span className="w-8 text-right text-slate-400">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Building-Wise Enrollment Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Building-Wise Enrollment &amp; Capacity
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Operational visibility across Benevolence Christian Academy’s three campus buildings
              </p>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-4 space-y-4">
            {buildingSummaries.map((b) => {
              const isHighlighted = selectedBuilding === 'All' || selectedBuilding === b.id;
              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBuilding(selectedBuilding === b.id ? 'All' : b.id)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    isHighlighted
                      ? 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                      : 'border-slate-100 bg-slate-50/20 opacity-55 hover:opacity-85'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-slate-900">
                          {b.id}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                          {b.gradesCovered}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Lead: {b.leadName} • {b.activeApps} active intake files ({b.underReviewLive} in review)
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="font-display text-sm font-bold text-slate-900">
                        {b.projectedEnrolled}
                      </span>
                      <span className="text-xs text-slate-500"> / {b.capacity} seats</span>
                      <p className="text-[11px] font-medium text-teal-700">{b.utilizationPct}% utilized</p>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-navy-900 transition-all"
                      style={{ width: `${b.utilizationPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Operational Feeds Row */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Recent Admissions Activity */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Recent Admissions Activity
            </h3>
            {permissions.canViewAdmissions && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/admissions')}>
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {recentApps.map((app) => (
              <div
                key={app.id}
                onClick={() =>
                  permissions.canViewAdmissions && navigate(`/admissions?focus=${encodeURIComponent(app.id)}`)
                }
                className={`flex items-center justify-between gap-3 py-2.5 ${
                  permissions.canViewAdmissions ? 'cursor-pointer hover:bg-slate-50/80 -mx-2 px-2 rounded-lg' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {app.studentFirstName} {app.studentLastName}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">{app.id}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                    {app.gradeApplying} • {app.building} • {app.submissionDate}
                  </p>
                </div>
                <Badge tone={statusTone(app.status)} dot>
                  {app.status}
                </Badge>
              </div>
            ))}
            {recentApps.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                No recent applications match this filter window.
              </p>
            )}
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Pending Coordination Tasks
            </h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/staff')}>
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="mt-3 space-y-2.5">
            {pendingTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/60 p-2.5"
              >
                <button
                  type="button"
                  onClick={() => updateTaskStatus(task.id, 'Completed')}
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-transparent hover:border-teal-600 hover:text-teal-600"
                  title="Mark task completed"
                  aria-label={`Complete task ${task.title}`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-800 leading-snug">{task.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span>{task.assigneeName}</span>
                    <span>•</span>
                    <span className="tabular-nums">Due {task.dueDate}</span>
                    <Badge tone={priorityTone(task.priority)}>{task.priority}</Badge>
                  </div>
                </div>
              </div>
            ))}
            {pendingTasks.length === 0 && (
              <div className="py-6 text-center text-xs text-slate-500">
                All coordination tasks for this building are completed.
              </div>
            )}
          </div>
        </div>

        {/* Latest Family Communications */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Family Communications
            </h3>
            {permissions.canViewCommunications && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/communications')}>
                Open
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          <div className="mt-3 space-y-2.5">
            {latestComms.map((comm) => (
              <div
                key={comm.id}
                className="rounded-lg border border-slate-100 bg-white p-2.5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700">
                    {comm.channel.startsWith('Email') ? (
                      <Mail className="h-3 w-3" />
                    ) : (
                      <MessageSquare className="h-3 w-3" />
                    )}
                    {comm.channel}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">{comm.date}</span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-900 line-clamp-1">
                  {comm.subject}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                  To: {comm.parentName} ({comm.studentName})
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
