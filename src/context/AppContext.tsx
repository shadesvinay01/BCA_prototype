import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AcademySettings,
  AnnouncementRecord,
  AppStateData,
  ApplicationRecord,
  ApplicationStatus,
  BuildingFilter,
  BuildingId,
  CommChannel,
  CommunicationLogRecord,
  CoordinationTask,
  DateRangeFilter,
  DemoRole,
  DocumentType,
  EnrollmentStatus,
  GradeLevel,
  StaffMember,
  TaskStatus,
} from '../types';
import {
  loadAppState,
  loadDemoRole,
  loadHasEnteredDemo,
  resetAppState,
  saveAppState,
  saveDemoRole,
  saveHasEnteredDemo,
} from '../utils/storage';
import { DEMO_SNAPSHOT_DATE } from '../utils/metrics';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface NewApplicationInput {
  studentFirstName: string;
  studentLastName: string;
  dateOfBirth: string;
  gradeApplying: GradeLevel;
  parentName: string;
  parentEmail: string;
  phoneNumber: string;
  building: BuildingId;
  notes: string;
}

export interface RolePermissions {
  canViewAdmissions: boolean;
  canEditAdmissions: boolean;
  canViewFamilies: boolean;
  canEditFamilies: boolean;
  canViewCommunications: boolean;
  canPublishCommunications: boolean;
  canViewStaff: boolean;
  canManageStaff: boolean;
  canManageTasks: boolean;
  canViewReports: boolean;
  canManageSettings: boolean;
}

export interface DemoPersona {
  role: DemoRole;
  name: string;
  title: string;
  email: string;
  initials: string;
}

export const DEMO_PERSONAS: Record<DemoRole, DemoPersona> = {
  Administrator: {
    role: 'Administrator',
    name: 'Dr. Hannah Vance',
    title: 'Principal & Head of Academy',
    email: 'hannah.vance@bca-demo.edu',
    initials: 'HV',
  },
  'Admissions Staff': {
    role: 'Admissions Staff',
    name: 'Marcus Thorne',
    title: 'Senior Admissions Coordinator',
    email: 'marcus.thorne@bca-demo.edu',
    initials: 'MT',
  },
  'Communication Staff': {
    role: 'Communication Staff',
    name: 'Priya Nair',
    title: 'Family Communications Lead',
    email: 'priya.nair@bca-demo.edu',
    initials: 'PN',
  },
};

interface AppContextValue {
  data: AppStateData;
  role: DemoRole;
  persona: DemoPersona;
  permissions: RolePermissions;
  hasEnteredDemo: boolean;
  selectedBuilding: BuildingFilter;
  selectedDateRange: DateRangeFilter;
  toasts: ToastItem[];
  setRole: (role: DemoRole) => void;
  enterDemo: (role: DemoRole) => void;
  exitToWelcome: () => void;
  setSelectedBuilding: (building: BuildingFilter) => void;
  setSelectedDateRange: (range: DateRangeFilter) => void;
  showToast: (title: string, description?: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  addApplication: (input: NewApplicationInput) => ApplicationRecord;
  updateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  addApplicationNote: (appId: string, content: string) => void;
  toggleDocumentStatus: (
    appId: string,
    docId: string,
    fileMeta?: { fileName: string; fileSize: string }
  ) => void;
  deleteApplication: (appId: string) => void;
  addAnnouncement: (
    input: Omit<AnnouncementRecord, 'id' | 'author' | 'updatedAt'>
  ) => AnnouncementRecord;
  updateAnnouncement: (id: string, updates: Partial<AnnouncementRecord>) => void;
  deleteAnnouncement: (id: string) => void;
  sendSimulatedCommunication: (input: {
    parentId: string;
    parentName: string;
    studentName: string;
    building: BuildingId;
    subject: string;
    preview: string;
    channel: CommChannel;
  }) => void;
  addTask: (input: Omit<CoordinationTask, 'id'>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  addStaffMember: (input: Omit<StaffMember, 'id'>) => void;
  toggleStaffStatus: (staffId: string) => void;
  updateSettings: (settings: AcademySettings) => void;
  markAllNotificationsRead: () => void;
  resetAllDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DOC_TYPES: DocumentType[] = [
  'Birth Certificate',
  'Previous School Records',
  'Proof of Address',
  'Parent/Guardian ID',
  'Additional Supporting Documents',
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppStateData>(() => loadAppState());
  const [role, setRoleState] = useState<DemoRole>(() => loadDemoRole());
  const [hasEnteredDemo, setHasEnteredDemo] = useState<boolean>(() => loadHasEnteredDemo());
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingFilter>(
    () => loadAppState().settings.preferences.defaultBuilding ?? 'All'
  );
  const [selectedDateRange, setSelectedDateRange] = useState<DateRangeFilter>(
    () => loadAppState().settings.preferences.defaultDateRange ?? 'year'
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    saveAppState(data);
  }, [data]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastItem['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const setRole = useCallback(
    (nextRole: DemoRole) => {
      setRoleState(nextRole);
      saveDemoRole(nextRole);
      showToast(
        `Switched to ${nextRole}`,
        `Active demo profile: ${DEMO_PERSONAS[nextRole].name}`,
        'info'
      );
    },
    [showToast]
  );

  const enterDemo = useCallback((chosenRole: DemoRole) => {
    setRoleState(chosenRole);
    saveDemoRole(chosenRole);
    setHasEnteredDemo(true);
    saveHasEnteredDemo(true);
  }, []);

  const exitToWelcome = useCallback(() => {
    setHasEnteredDemo(false);
    saveHasEnteredDemo(false);
  }, []);

  const persona = DEMO_PERSONAS[role];

  const permissions = useMemo<RolePermissions>(() => {
    if (role === 'Administrator') {
      return {
        canViewAdmissions: true,
        canEditAdmissions: true,
        canViewFamilies: true,
        canEditFamilies: true,
        canViewCommunications: true,
        canPublishCommunications: true,
        canViewStaff: true,
        canManageStaff: true,
        canManageTasks: true,
        canViewReports: true,
        canManageSettings: true,
      };
    }
    if (role === 'Admissions Staff') {
      return {
        canViewAdmissions: true,
        canEditAdmissions: true,
        canViewFamilies: true,
        canEditFamilies: true,
        canViewCommunications: false,
        canPublishCommunications: false,
        canViewStaff: true,
        canManageStaff: false,
        canManageTasks: true,
        canViewReports: true,
        canManageSettings: false,
      };
    }
    return {
      canViewAdmissions: false,
      canEditAdmissions: false,
      canViewFamilies: true,
      canEditFamilies: false,
      canViewCommunications: true,
      canPublishCommunications: true,
      canViewStaff: true,
      canManageStaff: false,
      canManageTasks: true,
      canViewReports: false,
      canManageSettings: false,
    };
  }, [role]);

  const addApplication = useCallback(
    (input: NewApplicationInput): ApplicationRecord => {
      const nextNum =
        data.applications.reduce((max, app) => {
          const parsed = parseInt(app.id.replace('BCA-2027-', ''), 10);
          return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
        }, 132) + 1;

      const appId = `BCA-2027-${nextNum}`;
      const parentId = `FAM-${Date.now().toString().slice(-4)}`;
      const studentId = `STU-${Date.now().toString().slice(-4)}`;
      const today = DEMO_SNAPSHOT_DATE;

      const newApp: ApplicationRecord = {
        id: appId,
        studentFirstName: input.studentFirstName.trim(),
        studentLastName: input.studentLastName.trim(),
        dateOfBirth: input.dateOfBirth,
        gradeApplying: input.gradeApplying,
        parentId,
        parentName: input.parentName.trim(),
        parentEmail: input.parentEmail.trim(),
        phoneNumber: input.phoneNumber.trim(),
        building: input.building,
        submissionDate: today,
        status: 'New',
        notes: input.notes.trim() || 'Submitted via BCA Connect Admissions intake.',
        documents: DOC_TYPES.map((type, idx) => ({
          id: `${appId}-DOC-${idx + 1}`,
          type,
          fileName: 'Awaiting upload',
          status: 'Pending',
        })),
        timeline: [
          {
            id: `${appId}-TL-1`,
            date: today,
            title: 'Application Created',
            description: `New intake application logged for ${input.gradeApplying} (${input.building}).`,
            actor: persona.name,
          },
        ],
        staffNotes: input.notes.trim()
          ? [
              {
                id: `${appId}-SN-1`,
                author: persona.name,
                role: persona.role,
                createdAt: today,
                content: input.notes.trim(),
              },
            ]
          : [],
      };

      setData((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        guardians: [
          {
            id: parentId,
            fullName: newApp.parentName,
            relationship: 'Legal Guardian',
            email: newApp.parentEmail,
            phone: newApp.phoneNumber,
            address: 'Oakridge Demo District (Fictional Record)',
            preferredChannel: 'Email (Simulated)',
            emergencyContact: `${newApp.parentName} (${newApp.phoneNumber})`,
            building: newApp.building,
            studentIds: [studentId],
          },
          ...prev.guardians,
        ],
        students: [
          {
            id: studentId,
            firstName: newApp.studentFirstName,
            lastName: newApp.studentLastName,
            dateOfBirth: newApp.dateOfBirth,
            grade: newApp.gradeApplying,
            building: newApp.building,
            enrollmentStatus: 'Applicant',
            guardianId: parentId,
            applicationId: appId,
            academicYear: prev.settings.academicYear,
          },
          ...prev.students,
        ],
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: 'New Application Added',
            detail: `${newApp.studentFirstName} ${newApp.studentLastName} (${appId}) added to ${newApp.building}.`,
            timestamp: 'Just now',
            read: false,
            route: '/admissions',
          },
          ...prev.notifications,
        ],
      }));

      showToast(
        `Application ${appId} created`,
        `${newApp.studentFirstName} ${newApp.studentLastName} added for ${newApp.gradeApplying}.`
      );
      return newApp;
    },
    [data.applications, persona.name, persona.role, showToast]
  );

  const updateApplicationStatus = useCallback(
    (appId: string, status: ApplicationStatus) => {
      const today = DEMO_SNAPSHOT_DATE;
      setData((prev) => {
        const updatedApps = prev.applications.map((app) => {
          if (app.id !== appId) return app;
          return {
            ...app,
            status,
            timeline: [
              {
                id: `${appId}-TL-${Date.now()}`,
                date: today,
                title: `Status Updated to ${status}`,
                description: `Admissions status changed from ${app.status} to ${status}.`,
                actor: persona.name,
              },
              ...app.timeline,
            ],
          };
        });

        const updatedStudents = prev.students.map((stu) => {
          if (stu.applicationId !== appId) return stu;
          const enrollmentStatus: EnrollmentStatus =
            status === 'Accepted'
              ? 'Admitted'
              : status === 'Waitlisted'
              ? 'Waitlisted'
              : 'Applicant';
          return {
            ...stu,
            enrollmentStatus,
            admittedDate: status === 'Accepted' ? today : stu.admittedDate,
          };
        });

        return {
          ...prev,
          applications: updatedApps,
          students: updatedStudents,
        };
      });
      showToast('Application status updated', `${appId} moved to ${status}.`);
    },
    [persona.name, showToast]
  );

  const addApplicationNote = useCallback(
    (appId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const today = DEMO_SNAPSHOT_DATE;
      setData((prev) => ({
        ...prev,
        applications: prev.applications.map((app) => {
          if (app.id !== appId) return app;
          return {
            ...app,
            staffNotes: [
              {
                id: `${appId}-SN-${Date.now()}`,
                author: persona.name,
                role: persona.role,
                createdAt: today,
                content: trimmed,
              },
              ...app.staffNotes,
            ],
            timeline: [
              {
                id: `${appId}-TL-${Date.now()}`,
                date: today,
                title: 'Internal Note Recorded',
                description: trimmed.slice(0, 90) + (trimmed.length > 90 ? '…' : ''),
                actor: persona.name,
              },
              ...app.timeline,
            ],
          };
        }),
      }));
      showToast('Staff note saved', `Added internal note to ${appId}.`);
    },
    [persona.name, persona.role, showToast]
  );

  const toggleDocumentStatus = useCallback(
    (appId: string, docId: string, fileMeta?: { fileName: string; fileSize: string }) => {
      const today = DEMO_SNAPSHOT_DATE;
      setData((prev) => ({
        ...prev,
        applications: prev.applications.map((app) => {
          if (app.id !== appId) return app;
          const targetDoc = app.documents.find((d) => d.id === docId);
          const nextStatus = fileMeta
            ? 'Received'
            : targetDoc?.status === 'Received'
            ? 'Pending'
            : 'Received';

          return {
            ...app,
            documents: app.documents.map((doc) => {
              if (doc.id !== docId) return doc;
              if (nextStatus === 'Received') {
                return {
                  ...doc,
                  status: 'Received',
                  fileName:
                    fileMeta?.fileName ??
                    (doc.fileName === 'Awaiting upload'
                      ? `${app.studentFirstName.toLowerCase()}_${doc.type.toLowerCase().replace(/[^a-z]+/g, '_')}.pdf`
                      : doc.fileName),
                  fileSize: fileMeta?.fileSize ?? doc.fileSize ?? '248 KB',
                  uploadedAt: today,
                };
              }
              return {
                ...doc,
                status: 'Pending',
                fileName: 'Awaiting upload',
                fileSize: undefined,
                uploadedAt: undefined,
              };
            }),
            timeline: [
              {
                id: `${appId}-TL-${Date.now()}`,
                date: today,
                title: fileMeta
                  ? `Sample File Attached: ${targetDoc?.type}`
                  : `Document Marked ${nextStatus}: ${targetDoc?.type}`,
                description: fileMeta
                  ? `Local demo attachment "${fileMeta.fileName}" (${fileMeta.fileSize}).`
                  : `Checklist item updated by ${persona.name}.`,
                actor: persona.name,
              },
              ...app.timeline,
            ],
          };
        }),
      }));
      showToast(
        fileMeta ? 'Sample document attached locally' : 'Document status updated',
        fileMeta ? `${fileMeta.fileName} recorded for demo checklist.` : undefined
      );
    },
    [persona.name, showToast]
  );

  const deleteApplication = useCallback(
    (appId: string) => {
      setData((prev) => ({
        ...prev,
        applications: prev.applications.filter((a) => a.id !== appId),
        students: prev.students.filter((s) => s.applicationId !== appId),
      }));
      showToast('Application removed', `${appId} deleted from demo dataset.`, 'warning');
    },
    [showToast]
  );

  const addAnnouncement = useCallback(
    (input: Omit<AnnouncementRecord, 'id' | 'author' | 'updatedAt'>): AnnouncementRecord => {
      const id = `ANN-${Date.now().toString().slice(-4)}`;
      const today = DEMO_SNAPSHOT_DATE;
      const next: AnnouncementRecord = {
        ...input,
        id,
        author: persona.name,
        updatedAt: today,
      };
      setData((prev) => ({
        ...prev,
        announcements: [next, ...prev.announcements],
        notifications:
          input.status === 'Published'
            ? [
                {
                  id: `NTF-${Date.now()}`,
                  title: 'Announcement Published',
                  detail: `${next.title} (${next.building})`,
                  timestamp: 'Just now',
                  read: false,
                  route: '/communications',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
      }));
      showToast(
        input.status === 'Published' ? 'Announcement published' : 'Draft saved',
        next.title
      );
      return next;
    },
    [persona.name, showToast]
  );

  const updateAnnouncement = useCallback(
    (id: string, updates: Partial<AnnouncementRecord>) => {
      setData((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === id ? { ...a, ...updates, updatedAt: DEMO_SNAPSHOT_DATE } : a
        ),
      }));
      showToast(
        updates.status === 'Published' ? 'Announcement published' : 'Announcement updated'
      );
    },
    [showToast]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
      }));
      showToast('Announcement deleted', undefined, 'warning');
    },
    [showToast]
  );

  const sendSimulatedCommunication = useCallback(
    (input: {
      parentId: string;
      parentName: string;
      studentName: string;
      building: BuildingId;
      subject: string;
      preview: string;
      channel: CommChannel;
    }) => {
      const record: CommunicationLogRecord = {
        id: `COM-${Date.now().toString().slice(-4)}`,
        parentId: input.parentId,
        parentName: input.parentName,
        studentName: input.studentName,
        building: input.building,
        subject: input.subject,
        preview: input.preview,
        channel: input.channel,
        date: DEMO_SNAPSHOT_DATE,
        deliveryStatus: 'Delivered (Simulated)',
        sentBy: persona.name,
      };
      setData((prev) => ({
        ...prev,
        communications: [record, ...prev.communications],
      }));
      showToast(
        'Simulated message logged',
        `${input.channel} to ${input.parentName} (Demo only — not sent externally).`,
        'info'
      );
    },
    [persona.name, showToast]
  );

  const addTask = useCallback(
    (input: Omit<CoordinationTask, 'id'>) => {
      const task: CoordinationTask = {
        ...input,
        id: `TSK-${Date.now().toString().slice(-4)}`,
      };
      setData((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
      }));
      showToast('Task created', `${task.title} assigned to ${task.assigneeName}.`);
    },
    [showToast]
  );

  const updateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
      }));
      showToast('Task updated', `Task marked ${status}.`);
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      showToast('Task deleted', undefined, 'warning');
    },
    [showToast]
  );

  const addStaffMember = useCallback(
    (input: Omit<StaffMember, 'id'>) => {
      const member: StaffMember = {
        ...input,
        id: `STF-${Date.now().toString().slice(-3)}`,
      };
      setData((prev) => ({
        ...prev,
        staff: [...prev.staff, member],
      }));
      showToast('Staff member added', `${member.name} added to directory.`);
    },
    [showToast]
  );

  const toggleStaffStatus = useCallback(
    (staffId: string) => {
      setData((prev) => ({
        ...prev,
        staff: prev.staff.map((m) =>
          m.id === staffId
            ? { ...m, status: m.status === 'Active' ? 'On Leave' : 'Active' }
            : m
        ),
      }));
      showToast('Staff availability updated');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (nextSettings: AcademySettings) => {
      setData((prev) => ({
        ...prev,
        settings: nextSettings,
      }));
      showToast('Settings saved locally', 'Academy configuration updated in browser storage.');
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = resetAppState();
    setData(fresh);
    setSelectedBuilding('All');
    setSelectedDateRange('year');
    showToast(
      'Demo data restored',
      'All fictional BCA Connect records have been reset to the baseline dataset.',
      'info'
    );
  }, [showToast]);

  const value: AppContextValue = {
    data,
    role,
    persona,
    permissions,
    hasEnteredDemo,
    selectedBuilding,
    selectedDateRange,
    toasts,
    setRole,
    enterDemo,
    exitToWelcome,
    setSelectedBuilding,
    setSelectedDateRange,
    showToast,
    dismissToast,
    addApplication,
    updateApplicationStatus,
    addApplicationNote,
    toggleDocumentStatus,
    deleteApplication,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    sendSimulatedCommunication,
    addTask,
    updateTaskStatus,
    deleteTask,
    addStaffMember,
    toggleStaffStatus,
    updateSettings,
    markAllNotificationsRead,
    resetAllDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
