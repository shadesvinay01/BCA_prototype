import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { ApplicationStatus, BuildingFilter, DateRangeFilter, GradeLevel } from '../types';
import { useApp } from '../context/AppContext';
import { isWithinDateRange } from '../utils/metrics';
import { Badge, statusTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { RoleRestrictedNotice } from '../components/ui/RoleRestrictedNotice';
import { AddApplicationModal } from '../components/admissions/AddApplicationModal';
import { ApplicationDetailDrawer } from '../components/admissions/ApplicationDetailDrawer';

type SortField = 'id' | 'student' | 'grade' | 'building' | 'submissionDate' | 'status' | 'docs';
type SortDir = 'asc' | 'desc';

const STATUS_FILTERS: ('All' | ApplicationStatus)[] = [
  'All',
  'New',
  'Under Review',
  'Documents Pending',
  'Accepted',
  'Waitlisted',
  'Rejected',
];

const GRADE_FILTERS: ('All' | GradeLevel)[] = [
  'All',
  'Kindergarten',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
];

const PAGE_SIZE = 10;

export const AdmissionsPage: React.FC = () => {
  const { data, permissions, selectedBuilding, setSelectedBuilding } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [gradeFilter, setGradeFilter] = useState<'All' | GradeLevel>('All');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('year');
  const [sortField, setSortField] = useState<SortField>('submissionDate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeAppId, setActiveAppId] = useState<string | null>(null);

  useEffect(() => {
    const focus = searchParams.get('focus');
    if (focus) {
      setActiveAppId(focus);
    }
  }, [searchParams]);

  if (!permissions.canViewAdmissions) {
    return (
      <RoleRestrictedNotice
        moduleName="Admissions Workspace"
        allowedRoles="Administrator or Admissions Staff"
      />
    );
  }

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = data.applications.filter((app) => {
      const fullName = `${app.studentFirstName} ${app.studentLastName}`.toLowerCase();
      const matchSearch =
        !q ||
        fullName.includes(q) ||
        app.id.toLowerCase().includes(q) ||
        app.parentName.toLowerCase().includes(q) ||
        app.parentEmail.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchBuilding = selectedBuilding === 'All' || app.building === selectedBuilding;
      const matchGrade = gradeFilter === 'All' || app.gradeApplying === gradeFilter;
      const matchDate = isWithinDateRange(app.submissionDate, dateFilter);

      return matchSearch && matchStatus && matchBuilding && matchGrade && matchDate;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'id') cmp = a.id.localeCompare(b.id);
      else if (sortField === 'student')
        cmp = `${a.studentLastName} ${a.studentFirstName}`.localeCompare(
          `${b.studentLastName} ${b.studentFirstName}`
        );
      else if (sortField === 'grade') cmp = a.gradeApplying.localeCompare(b.gradeApplying);
      else if (sortField === 'building') cmp = a.building.localeCompare(b.building);
      else if (sortField === 'submissionDate')
        cmp = a.submissionDate.localeCompare(b.submissionDate);
      else if (sortField === 'status') cmp = a.status.localeCompare(b.status);
      else if (sortField === 'docs') {
        const aCount = a.documents.filter((d) => d.status === 'Received').length;
        const bCount = b.documents.filter((d) => d.status === 'Received').length;
        cmp = aCount - bCount;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [
    data.applications,
    searchQuery,
    statusFilter,
    selectedBuilding,
    gradeFilter,
    dateFilter,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredAndSorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activeApplication = useMemo(
    () => data.applications.find((a) => a.id === activeAppId) ?? null,
    [data.applications, activeAppId]
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setGradeFilter('All');
    setDateFilter('year');
    setSelectedBuilding('All');
    setPage(1);
  };

  const compact = data.settings.preferences.compactTables;

  return (
    <div className="space-y-5">
      {/* Top Action & Context Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Student Applications ({filteredAndSorted.length} active cycle records)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Review incoming applications, track 5-point document checklists, and record committee decisions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            onClick={() => setAddModalOpen(true)}
            disabled={!permissions.canEditAdmissions}
          >
            <Plus className="h-4 w-4" />
            Add New Application
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search student name, application ID, or parent..."
              className="h-9 w-full rounded-lg border border-slate-200 pl-8 pr-3 text-xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'All' | ApplicationStatus);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Statuses' : s}
                </option>
              ))}
            </select>
          </div>

          {/* Grade Filter */}
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Filter by grade"
              value={gradeFilter}
              onChange={(e) => {
                setGradeFilter(e.target.value as 'All' | GradeLevel);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              {GRADE_FILTERS.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Grades (K–6)' : g}
                </option>
              ))}
            </select>
          </div>

          {/* Building + Date Filter */}
          <div className="flex gap-2">
            <select
              aria-label="Filter by building"
              value={selectedBuilding}
              onChange={(e) => {
                setSelectedBuilding(e.target.value as BuildingFilter);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="All">All Buildings</option>
              <option value="BCA Building A">Building A</option>
              <option value="BCA Building B">Building B</option>
              <option value="BCA Building C">Building C</option>
            </select>

            <select
              aria-label="Filter by submission window"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as DateRangeFilter);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="year">All Dates</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      {paginatedRows.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No matching applications found"
          description="Try adjusting your search query, grade, building, or status filter to view student applications."
          actionLabel="Reset All Filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('id')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      App ID
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('student')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Student
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('grade')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Grade
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Parent / Guardian</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('building')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Building
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('submissionDate')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Submitted
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Status
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('docs')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Documents
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedRows.map((app) => {
                  const received = app.documents.filter((d) => d.status === 'Received').length;
                  const total = app.documents.length;
                  const pct = Math.round((received / total) * 100);
                  const padY = compact ? 'py-2' : 'py-3';

                  return (
                    <tr
                      key={app.id}
                      onClick={() => setActiveAppId(app.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/90"
                    >
                      <td className={`px-4 ${padY} font-medium text-slate-700 tabular-nums whitespace-nowrap`}>
                        {app.id}
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <div className="font-semibold text-slate-900 whitespace-nowrap">
                          {app.studentFirstName} {app.studentLastName}
                        </div>
                        <div className="text-[11px] text-slate-400 tabular-nums">DOB {app.dateOfBirth}</div>
                      </td>
                      <td className={`px-4 ${padY} text-slate-700 whitespace-nowrap`}>
                        {app.gradeApplying}
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <div className="font-medium text-slate-800 whitespace-nowrap">
                          {app.parentName}
                        </div>
                        <div className="text-[11px] text-slate-400">{app.parentEmail}</div>
                      </td>
                      <td className={`px-4 ${padY} text-slate-700 whitespace-nowrap`}>
                        {app.building}
                      </td>
                      <td className={`px-4 ${padY} text-slate-600 tabular-nums whitespace-nowrap`}>
                        {app.submissionDate}
                      </td>
                      <td className={`px-4 ${padY} whitespace-nowrap`}>
                        <Badge tone={statusTone(app.status)} dot>
                          {app.status}
                        </Badge>
                      </td>
                      <td className={`px-4 ${padY} min-w-[125px]`}>
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="font-medium text-slate-700">
                            {received}/{total}
                          </span>
                          <span className="text-slate-400">{pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              pct === 100 ? 'bg-teal-600' : 'bg-amber-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className={`px-4 ${padY} text-right whitespace-nowrap`}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveAppId(app.id);
                          }}
                        >
                          Review
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3 sm:flex-row">
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)} of{' '}
              {filteredAndSorted.length} applications
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                    p === safePage
                      ? 'bg-navy-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              ))}
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Application Modal */}
      <AddApplicationModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={(id) => setActiveAppId(id)}
      />

      {/* Detail Drawer */}
      <ApplicationDetailDrawer
        application={activeApplication}
        onClose={() => {
          setActiveAppId(null);
          if (searchParams.has('focus')) {
            searchParams.delete('focus');
            setSearchParams(searchParams, { replace: true });
          }
        }}
      />
    </div>
  );
};
