import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Mail,
  Phone,
  Plus,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  BuildingFilter,
  BuildingId,
  DemoRole,
  TaskPriority,
  TaskStatus,
} from '../types';
import { useApp } from '../context/AppContext';
import { DEMO_SNAPSHOT_DATE } from '../utils/metrics';
import { Badge, priorityTone, roleTone, taskStatusTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const ROLE_CARDS: { role: DemoRole; desc: string }[] = [
  {
    role: 'Administrator',
    desc: 'Full access to all 7 modules, academy settings, staff, and approvals.',
  },
  {
    role: 'Admissions Staff',
    desc: 'Admissions review, document tracking, families, tasks, and reports.',
  },
  {
    role: 'Communication Staff',
    desc: 'Announcements, parent outreach logs, family directory, and tasks.',
  },
];

export const StaffPage: React.FC = () => {
  const {
    data,
    role,
    setRole,
    permissions,
    selectedBuilding,
    setSelectedBuilding,
    addTask,
    updateTaskStatus,
    deleteTask,
    addStaffMember,
    toggleStaffStatus,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'tasks' | 'directory'>('tasks');
  const [taskStatusFilter, setTaskStatusFilter] = useState<'All' | TaskStatus>('All');
  const [staffSearch, setStaffSearch] = useState('');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState(data.staff[0]?.id ?? 'STF-001');
  const [taskBuilding, setTaskBuilding] = useState<BuildingId>('BCA Building A');
  const [taskDue, setTaskDue] = useState(DEMO_SNAPSHOT_DATE);
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskAppId, setTaskAppId] = useState('');

  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffTitle, setStaffTitle] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffBuilding, setStaffBuilding] = useState<BuildingId | 'All Campuses'>('All Campuses');
  const [staffAccess, setStaffAccess] = useState<DemoRole>('Admissions Staff');

  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);

  const filteredTasks = useMemo(() => {
    return data.tasks.filter((t) => {
      const matchBuilding = selectedBuilding === 'All' || t.building === selectedBuilding;
      const matchStatus = taskStatusFilter === 'All' || t.status === taskStatusFilter;
      return matchBuilding && matchStatus;
    });
  }, [data.tasks, selectedBuilding, taskStatusFilter]);

  const filteredStaff = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    return data.staff.filter((m) => {
      const matchBuilding =
        selectedBuilding === 'All' ||
        m.building === 'All Campuses' ||
        m.building === selectedBuilding;
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q);
      return matchBuilding && matchSearch;
    });
  }, [data.staff, selectedBuilding, staffSearch]);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      showToast('Task title required', 'Please enter a short task description.', 'warning');
      return;
    }
    const assignee = data.staff.find((s) => s.id === taskAssigneeId);
    addTask({
      title: taskTitle.trim(),
      description: taskDesc.trim() || 'Admissions coordination follow-up.',
      assigneeId: taskAssigneeId,
      assigneeName: assignee?.name ?? 'Staff Member',
      building: taskBuilding,
      dueDate: taskDue,
      priority: taskPriority,
      status: 'Pending',
      relatedApplicationId: taskAppId.trim() || undefined,
    });
    setTaskTitle('');
    setTaskDesc('');
    setTaskAppId('');
    setTaskModalOpen(false);
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffTitle.trim() || !staffEmail.trim()) {
      showToast('Incomplete staff fields', 'Name, role title, and email are required.', 'warning');
      return;
    }
    addStaffMember({
      name: staffName.trim(),
      title: staffTitle.trim(),
      email: staffEmail.trim(),
      building: staffBuilding,
      accessLevel: staffAccess,
      status: 'Active',
      phone: '(555) 100-1999',
    });
    setStaffName('');
    setStaffTitle('');
    setStaffEmail('');
    setStaffModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Demo Role Switcher Panel */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Demo Access &amp; Role Preview Switcher
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Switch roles below to demonstrate front-end module permissions across Administrator,
              Admissions Staff, and Communication Staff.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3 lg:max-w-2xl">
            {ROLE_CARDS.map((card) => {
              const active = role === card.role;
              return (
                <button
                  key={card.role}
                  type="button"
                  onClick={() => setRole(card.role)}
                  className={`rounded-lg border p-2.5 text-left transition-all ${
                    active
                      ? 'border-navy-900 bg-slate-50 ring-1 ring-navy-900'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-slate-900">{card.role}</span>
                    {active && <Check className="h-3.5 w-3.5 text-teal-600" />}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-500">{card.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tabs & Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-card self-start">
          <button
            type="button"
            onClick={() => setTab('tasks')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'tasks' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Coordination Tasks ({filteredTasks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('directory')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'directory'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Staff Directory ({filteredStaff.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by building"
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value as BuildingFilter)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="All">All Buildings</option>
            <option value="BCA Building A">BCA Building A</option>
            <option value="BCA Building B">BCA Building B</option>
            <option value="BCA Building C">BCA Building C</option>
          </select>

          {tab === 'tasks' ? (
            <>
              <select
                aria-label="Filter by task status"
                value={taskStatusFilter}
                onChange={(e) => setTaskStatusFilter(e.target.value as 'All' | TaskStatus)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
              >
                <option value="All">All Task Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <Button variant="primary" onClick={() => setTaskModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Task
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              onClick={() => setStaffModalOpen(true)}
              disabled={!permissions.canManageStaff}
            >
              <UserPlus className="h-4 w-4" />
              Add Staff Member
            </Button>
          )}
        </div>
      </div>

      {/* Coordination Tasks View */}
      {tab === 'tasks' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Building</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 max-w-md">
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateTaskStatus(
                              task.id,
                              task.status === 'Completed' ? 'Pending' : 'Completed'
                            )
                          }
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            task.status === 'Completed'
                              ? 'border-teal-600 bg-teal-600 text-white'
                              : 'border-slate-300 bg-white text-transparent hover:border-teal-600'
                          }`}
                          aria-label={`Toggle task ${task.title}`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                        </button>
                        <div>
                          <div
                            className={`font-semibold ${
                              task.status === 'Completed'
                                ? 'line-through text-slate-400'
                                : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {task.description}
                            {task.relatedApplicationId && (
                              <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700 tabular-nums">
                                {task.relatedApplicationId}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                      {task.assigneeName}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{task.building}</td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {task.dueDate}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge tone={priorityTone(task.priority)}>{task.priority}</Badge>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                        className="h-7 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Badge tone={taskStatusTone(task.status)} dot>
                          {task.status}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setDeleteTaskId(task.id)}
                          className="ml-1 rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff Directory View */}
      {tab === 'directory' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={staffSearch}
              onChange={(e) => setStaffSearch(e.target.value)}
              placeholder="Search staff by name, title, or email..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredStaff.map((member) => (
              <div
                key={member.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        {member.name}
                      </h3>
                      <p className="text-xs text-slate-500">{member.title}</p>
                    </div>
                    <Badge tone={member.status === 'Active' ? 'teal' : 'amber'} dot>
                      {member.status}
                    </Badge>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {member.building}
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {member.email}
                    </p>
                    <p className="flex items-center gap-2 tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {member.phone}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <Badge tone={roleTone(member.accessLevel)}>{member.accessLevel}</Badge>
                  {permissions.canManageStaff && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleStaffStatus(member.id)}
                    >
                      Mark {member.status === 'Active' ? 'On Leave' : 'Active'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Create Coordination Task"
        subtitle="Assign an admissions or family engagement follow-up task."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">Task Title</label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g., Verify immunization form for Kindergarten cohort"
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Assigned Staff</label>
              <select
                value={taskAssigneeId}
                onChange={(e) => setTaskAssigneeId(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                {data.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.title})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Building</label>
              <select
                value={taskBuilding}
                onChange={(e) => setTaskBuilding(e.target.value as BuildingId)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="BCA Building A">BCA Building A</option>
                <option value="BCA Building B">BCA Building B</option>
                <option value="BCA Building C">BCA Building C</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Due Date</label>
              <input
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Priority</label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Related Application ID (Optional)
            </label>
            <input
              type="text"
              value={taskAppId}
              onChange={(e) => setTaskAppId(e.target.value)}
              placeholder="e.g., BCA-2027-101"
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Context for assignee..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button variant="secondary" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Staff Modal (Admin only) */}
      <Modal
        open={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        title="Add Fictional Staff Member"
        subtitle="Creates a demo staff profile for coordination and directory preview."
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="e.g., Rachel Carter"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Role / Title</label>
              <input
                type="text"
                value={staffTitle}
                onChange={(e) => setStaffTitle(e.target.value)}
                placeholder="e.g., Admissions Specialist"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Demo Email</label>
              <input
                type="email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="name@bca-demo.edu"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Assigned Building</label>
              <select
                value={staffBuilding}
                onChange={(e) => setStaffBuilding(e.target.value as BuildingId | 'All Campuses')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="All Campuses">All Campuses</option>
                <option value="BCA Building A">BCA Building A</option>
                <option value="BCA Building B">BCA Building B</option>
                <option value="BCA Building C">BCA Building C</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Access Level</label>
              <select
                value={staffAccess}
                onChange={(e) => setStaffAccess(e.target.value as DemoRole)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="Administrator">Administrator</option>
                <option value="Admissions Staff">Admissions Staff</option>
                <option value="Communication Staff">Communication Staff</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button variant="secondary" onClick={() => setStaffModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Staff Member
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTaskId)}
        onClose={() => setDeleteTaskId(null)}
        onConfirm={() => {
          if (deleteTaskId) deleteTask(deleteTaskId);
        }}
        title="Delete Coordination Task?"
        message="Remove this task from the coordination checklist?"
        confirmLabel="Delete Task"
      />
    </div>
  );
};
