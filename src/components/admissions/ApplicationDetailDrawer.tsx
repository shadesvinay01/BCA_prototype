import React, { useRef, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MessageSquarePlus,
  Phone,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { ApplicationRecord, ApplicationStatus } from '../../types';
import { useApp } from '../../context/AppContext';
import { Badge, statusTone } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const STATUS_OPTIONS: ApplicationStatus[] = [
  'New',
  'Under Review',
  'Documents Pending',
  'Accepted',
  'Waitlisted',
  'Rejected',
];

interface ApplicationDetailDrawerProps {
  application: ApplicationRecord | null;
  onClose: () => void;
}

export const ApplicationDetailDrawer: React.FC<ApplicationDetailDrawerProps> = ({
  application,
  onClose,
}) => {
  const {
    permissions,
    updateApplicationStatus,
    addApplicationNote,
    toggleDocumentStatus,
    deleteApplication,
  } = useApp();

  const [noteInput, setNoteInput] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetDocId, setUploadTargetDocId] = useState<string | null>(null);

  if (!application) return null;

  const receivedCount = application.documents.filter((d) => d.status === 'Received').length;
  const totalDocs = application.documents.length;
  const docPct = Math.round((receivedCount / totalDocs) * 100);

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadTargetDocId) {
      const sizeKb = Math.max(12, Math.round(file.size / 1024));
      toggleDocumentStatus(application.id, uploadTargetDocId, {
        fileName: file.name,
        fileSize: `${sizeKb} KB`,
      });
    }
    e.target.value = '';
    setUploadTargetDocId(null);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addApplicationNote(application.id, noteInput);
    setNoteInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px] no-print">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
        aria-label="Application Detail Drawer"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                {application.id}
              </span>
              <Badge tone={statusTone(application.status)} dot>
                {application.status}
              </Badge>
              <span className="text-[11px] text-slate-400">Fictional Demo Record</span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">
              {application.studentFirstName} {application.studentLastName}
            </h2>
            <p className="text-xs text-slate-500">
              Applying for <strong className="font-medium text-slate-700">{application.gradeApplying}</strong> •{' '}
              {application.building}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close detail drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Status Control */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Admissions Decision &amp; Stage
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Updating status refreshes dashboard metrics and the linked family record.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Application status"
                  disabled={!permissions.canEditAdmissions}
                  value={application.status}
                  onChange={(e) =>
                    updateApplicationStatus(application.id, e.target.value as ApplicationStatus)
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none disabled:bg-slate-100"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {permissions.canEditAdmissions && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    title="Delete demo application"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </section>

          {/* Student & Guardian Info */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <User className="h-3.5 w-3.5" />
                Student Details
              </h3>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Full Name</dt>
                  <dd className="font-medium text-slate-900">
                    {application.studentFirstName} {application.studentLastName}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Date of Birth</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">{application.dateOfBirth}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Grade Applying</dt>
                  <dd className="font-medium text-slate-900">{application.gradeApplying}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Assigned Building</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <Building2 className="h-3 w-3 text-teal-600" />
                    {application.building}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Parent / Guardian Contact
              </h3>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Guardian</dt>
                  <dd className="font-medium text-slate-900">{application.parentName}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900 truncate">
                    <Mail className="h-3 w-3 text-slate-400" />
                    {application.parentEmail}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900 tabular-nums">
                    <Phone className="h-3 w-3 text-slate-400" />
                    {application.phoneNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Submitted</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-slate-900 tabular-nums">
                    <Calendar className="h-3 w-3 text-slate-400" />
                    {application.submissionDate}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Document Management Checklist */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Document Verification Checklist
                </h3>
                <p className="text-[11px] text-slate-500">
                  Demo-only document status tracking. Local sample files stay in browser session only.
                </p>
              </div>
              <div className="text-right tabular-nums">
                <span className="text-xs font-semibold text-slate-900">
                  {receivedCount} of {totalDocs} received
                </span>
                <span className="ml-1.5 text-xs text-teal-700 font-medium">({docPct}%)</span>
              </div>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all"
                style={{ width: `${docPct}%` }}
              />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileSelected}
            />

            <div className="mt-4 divide-y divide-slate-100">
              {application.documents.map((doc) => {
                const isReceived = doc.status === 'Received';
                return (
                  <div
                    key={doc.id}
                    className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                          isReceived
                            ? 'bg-teal-50 text-teal-700'
                            : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {isReceived ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-900">{doc.type}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                          <FileText className="h-3 w-3 shrink-0 text-slate-400" />
                          <span className="truncate">{doc.fileName}</span>
                          {doc.fileSize && <span>• {doc.fileSize}</span>}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge tone={isReceived ? 'teal' : 'amber'}>{doc.status}</Badge>
                      {permissions.canEditAdmissions && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setUploadTargetDocId(doc.id);
                              fileInputRef.current?.click();
                            }}
                            title="Attach sample file locally"
                          >
                            <Upload className="h-3 w-3" />
                            Sample File
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleDocumentStatus(application.id, doc.id)}
                          >
                            Mark {isReceived ? 'Pending' : 'Received'}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Internal Staff Notes */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
              <MessageSquarePlus className="h-4 w-4 text-teal-600" />
              Internal Admissions Notes
            </h3>

            {permissions.canEditAdmissions && (
              <form onSubmit={handleSaveNote} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Record interview impression, sibling note, or follow-up item..."
                  className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                />
                <Button type="submit" variant="primary" size="sm" disabled={!noteInput.trim()}>
                  Add Note
                </Button>
              </form>
            )}

            <div className="mt-3 space-y-2.5">
              {application.staffNotes.map((note) => (
                <div key={note.id} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-800">
                      {note.author} <span className="font-normal text-slate-500">({note.role})</span>
                    </span>
                    <span className="text-slate-400 tabular-nums">{note.createdAt}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{note.content}</p>
                </div>
              ))}
              {application.staffNotes.length === 0 && (
                <p className="text-xs text-slate-400">No internal notes recorded yet.</p>
              )}
            </div>
          </section>

          {/* Application Timeline */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Application Timeline &amp; Activity History
            </h3>
            <ol className="mt-3 space-y-3 border-l border-slate-200 pl-4">
              {application.timeline.map((evt) => (
                <li key={evt.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-teal-600" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{evt.title}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">{evt.date}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{evt.description}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Recorded by {evt.actor}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          deleteApplication(application.id);
          onClose();
        }}
        title="Delete Demo Application?"
        message={`Remove ${application.studentFirstName} ${application.studentLastName} (${application.id}) from the fictional demonstration dataset?`}
        confirmLabel="Delete Application"
      />
    </div>
  );
};
