import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { BuildingFilter, CommChannel, EnrollmentStatus, GradeLevel } from '../types';
import { useApp } from '../context/AppContext';
import { Badge, enrollmentTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

type DirectoryTab = 'students' | 'guardians';
type ProfileTab = 'overview' | 'family' | 'enrollment' | 'documents' | 'comms';

export const FamiliesPage: React.FC = () => {
  const {
    data,
    permissions,
    selectedBuilding,
    setSelectedBuilding,
    sendSimulatedCommunication,
  } = useApp();

  const [searchParams] = useSearchParams();
  const [directoryTab, setDirectoryTab] = useState<DirectoryTab>('students');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? '');
  const [gradeFilter, setGradeFilter] = useState<'All' | GradeLevel>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EnrollmentStatus>('All');

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileTab>('overview');

  const [quickSubject, setQuickSubject] = useState('');
  const [quickBody, setQuickBody] = useState('');
  const [quickChannel, setQuickChannel] = useState<CommChannel>('Email (Simulated)');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) setSearchQuery(q);
  }, [searchParams]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.students.filter((stu) => {
      const guardian = data.guardians.find((g) => g.id === stu.guardianId);
      const fullName = `${stu.firstName} ${stu.lastName}`.toLowerCase();
      const matchSearch =
        !q ||
        fullName.includes(q) ||
        stu.id.toLowerCase().includes(q) ||
        stu.applicationId.toLowerCase().includes(q) ||
        (guardian?.fullName.toLowerCase().includes(q) ?? false);
      const matchBuilding = selectedBuilding === 'All' || stu.building === selectedBuilding;
      const matchGrade = gradeFilter === 'All' || stu.grade === gradeFilter;
      const matchStatus = statusFilter === 'All' || stu.enrollmentStatus === statusFilter;
      return matchSearch && matchBuilding && matchGrade && matchStatus;
    });
  }, [data.students, data.guardians, searchQuery, selectedBuilding, gradeFilter, statusFilter]);

  const filteredGuardians = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.guardians.filter((g) => {
      const linkedStudents = data.students.filter((s) => s.guardianId === g.id);
      const matchSearch =
        !q ||
        g.fullName.toLowerCase().includes(q) ||
        g.email.toLowerCase().includes(q) ||
        linkedStudents.some((s) => `${s.firstName} ${s.lastName}`.toLowerCase().includes(q));
      const matchBuilding = selectedBuilding === 'All' || g.building === selectedBuilding;
      return matchSearch && matchBuilding;
    });
  }, [data.guardians, data.students, searchQuery, selectedBuilding]);

  const selectedStudent = useMemo(
    () => data.students.find((s) => s.id === selectedStudentId) ?? null,
    [data.students, selectedStudentId]
  );

  const selectedGuardian = useMemo(
    () =>
      selectedStudent
        ? data.guardians.find((g) => g.id === selectedStudent.guardianId) ?? null
        : null,
    [data.guardians, selectedStudent]
  );

  const selectedApplication = useMemo(
    () =>
      selectedStudent
        ? data.applications.find((a) => a.id === selectedStudent.applicationId) ?? null
        : null,
    [data.applications, selectedStudent]
  );

  const studentComms = useMemo(() => {
    if (!selectedGuardian) return [];
    return data.communications.filter((c) => c.parentId === selectedGuardian.id);
  }, [data.communications, selectedGuardian]);

  const openStudentProfile = (studentId: string) => {
    setSelectedStudentId(studentId);
    setProfileTab('overview');
  };

  const handleSendQuickComm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !selectedGuardian || !quickSubject.trim() || !quickBody.trim()) return;
    sendSimulatedCommunication({
      parentId: selectedGuardian.id,
      parentName: selectedGuardian.fullName,
      studentName: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
      building: selectedStudent.building,
      subject: quickSubject.trim(),
      preview: quickBody.trim(),
      channel: quickChannel,
    });
    setQuickSubject('');
    setQuickBody('');
  };

  return (
    <div className="space-y-5">
      {/* Header & Directory Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Students &amp; Families Directory
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Fictional student, guardian, enrollment, document, and communication records for AY{' '}
            {data.settings.academicYear}.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-card">
          <button
            type="button"
            onClick={() => setDirectoryTab('students')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              directoryTab === 'students'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Students ({filteredStudents.length})
          </button>
          <button
            type="button"
            onClick={() => setDirectoryTab('guardians')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              directoryTab === 'guardians'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Parents &amp; Guardians ({filteredGuardians.length})
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, parent name, email, or application ID..."
              className="h-9 w-full rounded-lg border border-slate-200 pl-8 pr-3 text-xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <select
            aria-label="Filter by building"
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value as BuildingFilter)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">All Buildings</option>
            <option value="BCA Building A">BCA Building A</option>
            <option value="BCA Building B">BCA Building B</option>
            <option value="BCA Building C">BCA Building C</option>
          </select>

          {directoryTab === 'students' ? (
            <div className="flex gap-2">
              <select
                aria-label="Filter by grade"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value as 'All' | GradeLevel)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
              >
                <option value="All">All Grades</option>
                <option value="Kindergarten">Kindergarten</option>
                <option value="Grade 1">Grade 1</option>
                <option value="Grade 2">Grade 2</option>
                <option value="Grade 3">Grade 3</option>
                <option value="Grade 4">Grade 4</option>
                <option value="Grade 5">Grade 5</option>
                <option value="Grade 6">Grade 6</option>
              </select>

              <select
                aria-label="Filter by enrollment status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | EnrollmentStatus)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Enrolled">Enrolled</option>
                <option value="Admitted">Admitted</option>
                <option value="Applicant">Applicant</option>
                <option value="Waitlisted">Waitlisted</option>
              </select>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedBuilding('All');
              }}
            >
              Reset Search
            </Button>
          )}
        </div>
      </div>

      {/* Directory Content */}
      {directoryTab === 'students' ? (
        filteredStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No student records match"
            description="Adjust your search query, grade, building, or enrollment status filter."
            actionLabel="Clear Filters"
            onAction={() => {
              setSearchQuery('');
              setGradeFilter('All');
              setStatusFilter('All');
              setSelectedBuilding('All');
            }}
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-4 py-3">Building</th>
                    <th className="px-4 py-3">Primary Guardian</th>
                    <th className="px-4 py-3">Enrollment Status</th>
                    <th className="px-4 py-3">Application Ref</th>
                    <th className="px-4 py-3 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((stu) => {
                    const guardian = data.guardians.find((g) => g.id === stu.guardianId);
                    return (
                      <tr
                        key={stu.id}
                        onClick={() => openStudentProfile(stu.id)}
                        className="cursor-pointer transition-colors hover:bg-slate-50/90"
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">
                            {stu.firstName} {stu.lastName}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            {stu.id} • DOB {stu.dateOfBirth}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{stu.grade}</td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                          {stu.building}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">{guardian?.fullName}</div>
                          <div className="text-[11px] text-slate-400">{guardian?.email}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge tone={enrollmentTone(stu.enrollmentStatus)} dot>
                            {stu.enrollmentStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-600 tabular-nums whitespace-nowrap">
                          {stu.applicationId}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              openStudentProfile(stu.id);
                            }}
                          >
                            View Profile
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : filteredGuardians.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No family records match"
          description="Try clearing your search or building filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedBuilding('All');
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredGuardians.map((g) => {
            const children = data.students.filter((s) => s.guardianId === g.id);
            return (
              <div
                key={g.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-card hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        {g.fullName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {g.relationship} • {g.building}
                      </p>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                      {g.id}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {g.email}
                    </p>
                    <p className="flex items-center gap-2 tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {g.phone}
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {g.address}
                    </p>
                  </div>

                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Linked Students
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {children.map((child) => (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => openStudentProfile(child.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-teal-600 hover:bg-teal-50/40"
                        >
                          {child.firstName} {child.lastName}
                          <span className="text-[10px] text-slate-500">({child.grade})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student & Family Profile Slide-Over Drawer */}
      {selectedStudent && selectedGuardian && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]">
          <div
            className="fixed inset-0"
            onClick={() => setSelectedStudentId(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
            {/* Header */}
            <div className="border-b border-slate-200 px-6 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                      {selectedStudent.id}
                    </span>
                    <Badge tone={enrollmentTone(selectedStudent.enrollmentStatus)} dot>
                      {selectedStudent.enrollmentStatus}
                    </Badge>
                    <span className="text-[11px] text-slate-400">Fictional Demo Profile</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                    {selectedStudent.firstName} {selectedStudent.lastName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedStudent.grade} • {selectedStudent.building} • AY{' '}
                    {selectedStudent.academicYear}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStudentId(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close profile"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Profile Sub-Tabs */}
              <div className="mt-4 flex flex-wrap gap-1 border-t border-slate-100 pt-3">
                {(
                  [
                    ['overview', 'Overview'],
                    ['family', 'Family Info'],
                    ['enrollment', 'Enrollment'],
                    ['documents', 'Documents'],
                    ['comms', `Communications (${studentComms.length})`],
                  ] as [ProfileTab, string][]
                ).map(([tabKey, label]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setProfileTab(tabKey)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      profileTab === tabKey
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {profileTab === 'overview' && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Student Summary
                      </h3>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Full Name</dt>
                          <dd className="font-medium text-slate-900">
                            {selectedStudent.firstName} {selectedStudent.lastName}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Date of Birth</dt>
                          <dd className="font-medium text-slate-900 tabular-nums">
                            {selectedStudent.dateOfBirth}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Assigned Building</dt>
                          <dd className="inline-flex items-center gap-1 font-medium text-slate-900">
                            <Building2 className="h-3 w-3 text-teal-600" />
                            {selectedStudent.building}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Grade Level</dt>
                          <dd className="font-medium text-slate-900">{selectedStudent.grade}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Primary Guardian
                      </h3>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Name</dt>
                          <dd className="font-medium text-slate-900">
                            {selectedGuardian.fullName}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Relationship</dt>
                          <dd className="font-medium text-slate-900">
                            {selectedGuardian.relationship}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Preferred Channel</dt>
                          <dd className="font-medium text-teal-700">
                            {selectedGuardian.preferredChannel}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Phone</dt>
                          <dd className="font-medium text-slate-900 tabular-nums">
                            {selectedGuardian.phone}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              )}

              {profileTab === 'family' && (
                <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Guardian &amp; Household Details
                  </div>
                  <dl className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div>
                      <dt className="text-slate-500">Guardian Full Name</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {selectedGuardian.fullName} ({selectedGuardian.relationship})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Email Address</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {selectedGuardian.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Primary Phone</dt>
                      <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                        {selectedGuardian.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Emergency Contact</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {selectedGuardian.emergencyContact}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-slate-500">Home Address (Fictional)</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {selectedGuardian.address}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {profileTab === 'enrollment' && (
                <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Enrollment &amp; Application Record
                  </h3>
                  <dl className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div>
                      <dt className="text-slate-500">Application ID</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                        {selectedStudent.applicationId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Academic Year</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {selectedStudent.academicYear}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Campus Building</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">
                        {selectedStudent.building}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Current Status</dt>
                      <dd className="mt-1">
                        <Badge tone={enrollmentTone(selectedStudent.enrollmentStatus)} dot>
                          {selectedStudent.enrollmentStatus}
                        </Badge>
                      </dd>
                    </div>
                    {selectedApplication && (
                      <div className="sm:col-span-2 rounded-lg bg-slate-50 p-3">
                        <dt className="text-[11px] font-semibold text-slate-500">
                          Admissions Notes
                        </dt>
                        <dd className="mt-1 text-xs text-slate-700">
                          {selectedApplication.notes}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {profileTab === 'documents' && (
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Checklist Documents
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Fictional document verification state synced with Admissions.
                  </p>
                  <div className="mt-3 divide-y divide-slate-100">
                    {(selectedApplication?.documents ?? []).map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between py-2.5 text-xs">
                        <div className="flex items-center gap-2.5">
                          {doc.status === 'Received' ? (
                            <CheckCircle2 className="h-4 w-4 text-teal-600" />
                          ) : (
                            <Clock className="h-4 w-4 text-amber-500" />
                          )}
                          <div>
                            <p className="font-medium text-slate-900">{doc.type}</p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {doc.fileName}
                            </p>
                          </div>
                        </div>
                        <Badge tone={doc.status === 'Received' ? 'teal' : 'amber'}>
                          {doc.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profileTab === 'comms' && (
                <div className="space-y-4">
                  {(permissions.canPublishCommunications || permissions.canEditFamilies) && (
                    <form
                      onSubmit={handleSendQuickComm}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Simulate Family Message (Demo Only)
                        </h3>
                        <Badge tone="blue">No External Delivery</Badge>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          value={quickSubject}
                          onChange={(e) => setQuickSubject(e.target.value)}
                          placeholder="Subject line..."
                          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
                        />
                        <select
                          value={quickChannel}
                          onChange={(e) => setQuickChannel(e.target.value as CommChannel)}
                          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
                        >
                          <option value="Email (Simulated)">Email (Simulated)</option>
                          <option value="SMS (Simulated)">SMS (Simulated)</option>
                          <option value="Portal Notice (Simulated)">
                            Portal Notice (Simulated)
                          </option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={quickBody}
                        onChange={(e) => setQuickBody(e.target.value)}
                        placeholder="Message summary..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          size="sm"
                          disabled={!quickSubject.trim() || !quickBody.trim()}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Log Simulated Message
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {studentComms.map((comm) => (
                      <div key={comm.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            <MessageSquare className="h-3.5 w-3.5 text-teal-600" />
                            {comm.subject}
                          </span>
                          <span className="text-[11px] text-slate-400 tabular-nums">{comm.date}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{comm.preview}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <Badge tone="teal">{comm.channel}</Badge>
                          <span>•</span>
                          <span>{comm.deliveryStatus}</span>
                          <span>•</span>
                          <span>Sent by {comm.sentBy}</span>
                        </div>
                      </div>
                    ))}
                    {studentComms.length === 0 && (
                      <p className="py-6 text-center text-xs text-slate-400">
                        No simulated communications logged for this family yet.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
