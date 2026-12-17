export type BuildingId = 'BCA Building A' | 'BCA Building B' | 'BCA Building C';
export type BuildingFilter = 'All' | BuildingId;

export type GradeLevel =
  | 'Kindergarten'
  | 'Grade 1'
  | 'Grade 2'
  | 'Grade 3'
  | 'Grade 4'
  | 'Grade 5'
  | 'Grade 6';

export type ApplicationStatus =
  | 'New'
  | 'Under Review'
  | 'Documents Pending'
  | 'Accepted'
  | 'Waitlisted'
  | 'Rejected';

export type DocumentType =
  | 'Birth Certificate'
  | 'Previous School Records'
  | 'Proof of Address'
  | 'Parent/Guardian ID'
  | 'Additional Supporting Documents';

export type DocumentStatus = 'Received' | 'Pending';

export interface ApplicationDocument {
  id: string;
  type: DocumentType;
  fileName: string;
  status: DocumentStatus;
  uploadedAt?: string;
  fileSize?: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  actor: string;
}

export interface StaffNote {
  id: string;
  author: string;
  role: string;
  createdAt: string;
  content: string;
}

export interface ApplicationRecord {
  id: string;
  studentFirstName: string;
  studentLastName: string;
  dateOfBirth: string;
  gradeApplying: GradeLevel;
  parentId: string;
  parentName: string;
  parentEmail: string;
  phoneNumber: string;
  building: BuildingId;
  submissionDate: string; // YYYY-MM-DD
  status: ApplicationStatus;
  notes: string;
  documents: ApplicationDocument[];
  timeline: TimelineEvent[];
  staffNotes: StaffNote[];
}

export type EnrollmentStatus = 'Enrolled' | 'Admitted' | 'Applicant' | 'Waitlisted';

export interface GuardianRecord {
  id: string;
  fullName: string;
  relationship: 'Mother' | 'Father' | 'Legal Guardian';
  email: string;
  phone: string;
  address: string;
  preferredChannel: 'Email (Simulated)' | 'SMS (Simulated)' | 'Portal Notice (Simulated)';
  emergencyContact: string;
  building: BuildingId;
  studentIds: string[];
}

export interface StudentRecord {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  grade: GradeLevel;
  building: BuildingId;
  enrollmentStatus: EnrollmentStatus;
  guardianId: string;
  applicationId: string;
  academicYear: string;
  admittedDate?: string;
}

export type DemoRole = 'Administrator' | 'Admissions Staff' | 'Communication Staff';

export interface StaffMember {
  id: string;
  name: string;
  title: string;
  email: string;
  building: BuildingId | 'All Campuses';
  accessLevel: DemoRole;
  status: 'Active' | 'On Leave';
  phone: string;
}

export type AnnouncementAudience =
  | 'All Families'
  | 'Early Years (K–2)'
  | 'Lower Elementary (3–4)'
  | 'Upper Elementary (5–6)'
  | 'Applicants Only'
  | 'Staff Only';

export type AnnouncementPriority = 'Normal' | 'Important' | 'Urgent';
export type AnnouncementStatus = 'Draft' | 'Published';

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  building: BuildingId | 'All Buildings';
  priority: AnnouncementPriority;
  publishDate: string;
  status: AnnouncementStatus;
  author: string;
  updatedAt: string;
}

export type CommChannel = 'Email (Simulated)' | 'SMS (Simulated)' | 'Portal Notice (Simulated)';
export type DeliveryStatus = 'Delivered (Simulated)' | 'Read (Simulated)' | 'Queued (Simulated)';

export interface CommunicationLogRecord {
  id: string;
  parentId: string;
  parentName: string;
  studentName: string;
  building: BuildingId;
  subject: string;
  preview: string;
  channel: CommChannel;
  date: string;
  deliveryStatus: DeliveryStatus;
  sentBy: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface CoordinationTask {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  building: BuildingId;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  relatedApplicationId?: string;
}

export interface BuildingConfig {
  id: BuildingId;
  code: string;
  subtitle: string;
  gradesCovered: string;
  capacity: number;
  currentEnrolledBase: number;
  leadName: string;
  address: string;
}

export interface GradeConfig {
  grade: GradeLevel;
  building: BuildingId;
  seatCapacity: number;
  enrolledBase: number;
}

export interface AcademySettings {
  academyName: string;
  platformName: string;
  motto: string;
  builtBy: string;
  contactEmail: string;
  contactPhone: string;
  website: string;
  address: string;
  academicYear: string;
  enrollmentWindowStatus: 'Open for 2027–2028 Intake' | 'Priority Review' | 'Waitlist Only';
  termStartDate: string;
  termEndDate: string;
  buildings: BuildingConfig[];
  grades: GradeConfig[];
  preferences: {
    compactTables: boolean;
    defaultDateRange: DateRangeFilter;
    defaultBuilding: BuildingFilter;
    showDemoBanner: boolean;
  };
}

export type DateRangeFilter = '7d' | '30d' | '90d' | 'year';

export interface DemoNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  route: string;
}

export interface AppStateData {
  applications: ApplicationRecord[];
  guardians: GuardianRecord[];
  students: StudentRecord[];
  staff: StaffMember[];
  announcements: AnnouncementRecord[];
  communications: CommunicationLogRecord[];
  tasks: CoordinationTask[];
  settings: AcademySettings;
  notifications: DemoNotification[];
  baselineOffsets: {
    // Baseline Phase-1 cycle figures so default Academic Year + All Buildings matches exact leadership KPIs
    // and dynamically adjusts as the user adds/updates/deletes records
    initialApplicationsCount: number;
    initialUnderReviewCount: number;
    initialAcceptedCount: number;
    initialPendingDocsCount: number;
    initialEnquiriesCount: number;
  };
}
