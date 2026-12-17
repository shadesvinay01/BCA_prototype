import React, { useMemo, useState } from 'react';
import {
  Building2,
  Edit3,
  Eye,
  Info,
  Mail,
  Megaphone,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {
  AnnouncementAudience,
  AnnouncementPriority,
  AnnouncementRecord,
  BuildingFilter,
  BuildingId,
  CommChannel,
} from '../types';
import { useApp } from '../context/AppContext';
import { DEMO_SNAPSHOT_DATE } from '../utils/metrics';
import { Badge, priorityTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { RoleRestrictedNotice } from '../components/ui/RoleRestrictedNotice';

type CommTab = 'announcements' | 'drafts' | 'history';

const AUDIENCES: AnnouncementAudience[] = [
  'All Families',
  'Early Years (K–2)',
  'Lower Elementary (3–4)',
  'Upper Elementary (5–6)',
  'Applicants Only',
  'Staff Only',
];

export const CommunicationsPage: React.FC = () => {
  const {
    data,
    permissions,
    selectedBuilding,
    setSelectedBuilding,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    sendSimulatedCommunication,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<CommTab>('announcements');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewAnn, setPreviewAnn] = useState<Partial<AnnouncementRecord> | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Composer form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<AnnouncementAudience>('All Families');
  const [building, setBuilding] = useState<BuildingId | 'All Buildings'>('All Buildings');
  const [priority, setPriority] = useState<AnnouncementPriority>('Normal');
  const [publishDate, setPublishDate] = useState(DEMO_SNAPSHOT_DATE);
  const [formError, setFormError] = useState('');

  // Simulated direct family message modal
  const [directModalOpen, setDirectModalOpen] = useState(false);
  const [selectedGuardianId, setSelectedGuardianId] = useState(data.guardians[0]?.id ?? '');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgPreview, setMsgPreview] = useState('');
  const [msgChannel, setMsgChannel] = useState<CommChannel>('Email (Simulated)');

  if (!permissions.canViewCommunications) {
    return (
      <RoleRestrictedNotice
        moduleName="Communications Center"
        allowedRoles="Administrator or Communication Staff"
      />
    );
  }

  const publishedList = useMemo(
    () =>
      data.announcements.filter(
        (a) =>
          a.status === 'Published' &&
          (selectedBuilding === 'All' ||
            a.building === 'All Buildings' ||
            a.building === selectedBuilding)
      ),
    [data.announcements, selectedBuilding]
  );

  const draftsList = useMemo(
    () =>
      data.announcements.filter(
        (a) =>
          a.status === 'Draft' &&
          (selectedBuilding === 'All' ||
            a.building === 'All Buildings' ||
            a.building === selectedBuilding)
      ),
    [data.announcements, selectedBuilding]
  );

  const historyList = useMemo(
    () =>
      data.communications.filter(
        (c) => selectedBuilding === 'All' || c.building === selectedBuilding
      ),
    [data.communications, selectedBuilding]
  );

  const openNewComposer = () => {
    setEditingId(null);
    setTitle('');
    setBody('');
    setAudience('All Families');
    setBuilding(selectedBuilding === 'All' ? 'All Buildings' : selectedBuilding);
    setPriority('Normal');
    setPublishDate(DEMO_SNAPSHOT_DATE);
    setFormError('');
    setComposerOpen(true);
  };

  const openEditComposer = (ann: AnnouncementRecord) => {
    setEditingId(ann.id);
    setTitle(ann.title);
    setBody(ann.body);
    setAudience(ann.audience);
    setBuilding(ann.building);
    setPriority(ann.priority);
    setPublishDate(ann.publishDate);
    setFormError('');
    setComposerOpen(true);
  };

  const saveAnnouncement = (status: 'Draft' | 'Published') => {
    if (title.trim().length < 3 || body.trim().length < 10) {
      setFormError('Please provide both an announcement title and message body.');
      return;
    }

    if (editingId) {
      updateAnnouncement(editingId, {
        title: title.trim(),
        body: body.trim(),
        audience,
        building,
        priority,
        publishDate,
        status,
      });
    } else {
      addAnnouncement({
        title: title.trim(),
        body: body.trim(),
        audience,
        building,
        priority,
        publishDate,
        status,
      });
    }

    if (status === 'Published') {
      // Also log a simulated broadcast summary in Communication History
      const sampleGuardian =
        data.guardians.find((g) => building === 'All Buildings' || g.building === building) ??
        data.guardians[0];
      if (sampleGuardian) {
        sendSimulatedCommunication({
          parentId: sampleGuardian.id,
          parentName: `${audience} (${building})`,
          studentName: 'Broadcast Cohort',
          building: building === 'All Buildings' ? 'BCA Building A' : building,
          subject: `Announcement: ${title.trim()}`,
          preview: body.trim().slice(0, 110),
          channel: 'Portal Notice (Simulated)',
        });
      }
      setActiveTab('announcements');
    } else {
      setActiveTab('drafts');
    }

    setComposerOpen(false);
  };

  const handleSendDirectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const guardian = data.guardians.find((g) => g.id === selectedGuardianId);
    const student = data.students.find((s) => s.guardianId === selectedGuardianId);
    if (!guardian || !msgSubject.trim() || !msgPreview.trim()) {
      showToast('Missing fields', 'Please enter a subject and message body.', 'warning');
      return;
    }
    sendSimulatedCommunication({
      parentId: guardian.id,
      parentName: guardian.fullName,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Student Record',
      building: guardian.building,
      subject: msgSubject.trim(),
      preview: msgPreview.trim(),
      channel: msgChannel,
    });
    setMsgSubject('');
    setMsgPreview('');
    setDirectModalOpen(false);
    setActiveTab('history');
  };

  return (
    <div className="space-y-5">
      {/* Simulated Environment Banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-sky-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
          <div>
            <span className="font-semibold">Simulated Family Messaging Mode:</span> Publishing
            announcements or logging parent outreach updates this demonstration workspace only. No
            real emails, SMS, or WhatsApp messages are transmitted.
          </div>
        </div>
      </div>

      {/* Header & Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-card self-start">
          <button
            type="button"
            onClick={() => setActiveTab('announcements')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'announcements'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Published ({publishedList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('drafts')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'drafts'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Drafts ({draftsList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Communication History ({historyList.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter communications by building"
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value as BuildingFilter)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">All Buildings</option>
            <option value="BCA Building A">BCA Building A</option>
            <option value="BCA Building B">BCA Building B</option>
            <option value="BCA Building C">BCA Building C</option>
          </select>

          <Button
            variant="secondary"
            onClick={() => setDirectModalOpen(true)}
            disabled={!permissions.canPublishCommunications}
          >
            <Send className="h-3.5 w-3.5" />
            Message Parent (Demo)
          </Button>

          <Button
            variant="primary"
            onClick={openNewComposer}
            disabled={!permissions.canPublishCommunications}
          >
            <Plus className="h-4 w-4" />
            New Announcement
          </Button>
        </div>
      </div>

      {/* Announcements & Drafts View */}
      {(activeTab === 'announcements' || activeTab === 'drafts') && (
        <div className="space-y-3">
          {(activeTab === 'announcements' ? publishedList : draftsList).length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title={activeTab === 'drafts' ? 'No saved drafts' : 'No published announcements'}
              description="Create an announcement to communicate important dates, tours, or enrollment reminders to BCA families."
              actionLabel="Compose Announcement"
              onAction={openNewComposer}
            />
          ) : (
            (activeTab === 'announcements' ? publishedList : draftsList).map((ann) => (
              <article
                key={ann.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-card"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={priorityTone(ann.priority)}>{ann.priority}</Badge>
                      <Badge tone={ann.status === 'Published' ? 'teal' : 'slate'} dot>
                        {ann.status}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {ann.building}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {ann.audience}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {ann.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">{ann.body}</p>
                    <p className="pt-1 text-[11px] text-slate-400">
                      By {ann.author} • {ann.status === 'Published' ? 'Published' : 'Scheduled'}{' '}
                      <span className="tabular-nums">{ann.publishDate}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewAnn(ann)}
                      title="Preview family view"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Button>
                    {permissions.canPublishCommunications && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEditComposer(ann)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        {ann.status === 'Draft' && (
                          <Button
                            variant="accent"
                            size="sm"
                            onClick={() => updateAnnouncement(ann.id, { status: 'Published' })}
                          >
                            Publish
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTargetId(ann.id)}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          aria-label="Delete announcement"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* Communication History Table */}
      {activeTab === 'history' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Parent / Guardian</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Subject &amp; Summary</th>
                  <th className="px-4 py-3">Channel (Simulated)</th>
                  <th className="px-4 py-3">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{item.parentName}</div>
                      <div className="text-[11px] text-slate-400">{item.building}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {item.studentName}
                    </td>
                    <td className="px-4 py-3 max-w-md">
                      <div className="font-medium text-slate-900">{item.subject}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">
                        {item.preview}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {item.channel.startsWith('Email') ? (
                          <Mail className="h-3 w-3 text-teal-600" />
                        ) : (
                          <MessageSquare className="h-3 w-3 text-teal-600" />
                        )}
                        {item.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge
                        tone={
                          item.deliveryStatus.startsWith('Read')
                            ? 'teal'
                            : item.deliveryStatus.startsWith('Delivered')
                            ? 'blue'
                            : 'amber'
                        }
                        dot
                      >
                        {item.deliveryStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Announcement Composer Modal */}
      <Modal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        title={editingId ? 'Edit Announcement' : 'Compose Family Announcement'}
        subtitle="Save as draft, preview family formatting, or publish to the BCA Connect feed."
        maxWidth="xl"
      >
        <div className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Announcement Title <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Spring Orientation Schedule for Accepted Families"
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Audience</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as AnnouncementAudience)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                {AUDIENCES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Target Building</label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value as BuildingId | 'All Buildings')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="All Buildings">All Buildings</option>
                <option value="BCA Building A">BCA Building A</option>
                <option value="BCA Building B">BCA Building B</option>
                <option value="BCA Building C">BCA Building C</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as AnnouncementPriority)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Publish Date</label>
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Message Body <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write clear, warm communication for BCA families..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setPreviewAnn({ title: title || 'Untitled Announcement', body, audience, building, priority, publishDate })
              }
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => saveAnnouncement('Draft')}>
                Save Draft
              </Button>
              <Button variant="primary" onClick={() => saveAnnouncement('Published')}>
                Publish Announcement
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewAnn)}
        onClose={() => setPreviewAnn(null)}
        title="Family Portal Announcement Preview"
        subtitle="How this notice appears to Benevolence Christian Academy families (Simulated)"
        maxWidth="md"
        footer={
          <Button variant="primary" size="sm" onClick={() => setPreviewAnn(null)}>
            Close Preview
          </Button>
        }
      >
        {previewAnn && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={priorityTone(previewAnn.priority ?? 'Normal')}>
                {previewAnn.priority ?? 'Normal'}
              </Badge>
              <span className="text-xs font-medium text-slate-600">{previewAnn.building}</span>
              <span className="text-xs text-slate-400">• {previewAnn.audience}</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900">{previewAnn.title}</h3>
            <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
              {previewAnn.body}
            </p>
            <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-500">
              Benevolence Christian Academy • Publish Date: {previewAnn.publishDate}
            </div>
          </div>
        )}
      </Modal>

      {/* Simulated Parent Direct Message Modal */}
      <Modal
        open={directModalOpen}
        onClose={() => setDirectModalOpen(false)}
        title="Send Simulated Parent Message"
        subtitle="Demo only — logs delivery to Communication History without sending externally."
        maxWidth="lg"
      >
        <form onSubmit={handleSendDirectMessage} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Parent / Guardian</label>
              <select
                value={selectedGuardianId}
                onChange={(e) => setSelectedGuardianId(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                {data.guardians.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.fullName} ({g.building})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Channel (Simulated)
              </label>
              <select
                value={msgChannel}
                onChange={(e) => setMsgChannel(e.target.value as CommChannel)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="Email (Simulated)">Email (Simulated)</option>
                <option value="SMS (Simulated)">SMS (Simulated)</option>
                <option value="Portal Notice (Simulated)">Portal Notice (Simulated)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Subject</label>
            <input
              type="text"
              value={msgSubject}
              onChange={(e) => setMsgSubject(e.target.value)}
              placeholder="e.g., Document Verification Update"
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Message Summary</label>
            <textarea
              rows={3}
              value={msgPreview}
              onChange={(e) => setMsgPreview(e.target.value)}
              placeholder="Enter simulated message content..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button variant="secondary" onClick={() => setDirectModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <Send className="h-3.5 w-3.5" />
              Simulate Delivery
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) deleteAnnouncement(deleteTargetId);
        }}
        title="Delete Announcement?"
        message="This will remove the announcement from the demo workspace. Published items will no longer appear in the feed."
        confirmLabel="Delete"
      />
    </div>
  );
};
