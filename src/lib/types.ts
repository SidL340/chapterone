export type UserRole = "STUDENT" | "ADMIN" | "TEACHER" | "WARDEN";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  registeredAt: string;
}

export type ShiftType = "MORNING" | "EVENING" | "NIGHT" | "FULL_DAY_24X7";

export interface StudyShift {
  id: ShiftType;
  name: string;
  timeRange: string;
  startHour: number;
  endHour: number;
  monthlyPrice: number;
  badgeText: string;
  description: string;
}

export type SeatStatus = "AVAILABLE" | "RESERVED" | "SELECTED" | "MAINTENANCE";
export type SeatTier = "STANDARD" | "WINDOW_VIEW" | "LOCKER_ATTACHED" | "DUAL_MONITOR";

export interface StudySeat {
  id: string;
  seatNumber: string;
  row: string;
  col: number;
  tier: SeatTier;
  floor: number;
  hasPowerSocket: boolean;
  hasReadingLamp: boolean;
  hasErgoChair: boolean;
  statusByShift: Record<ShiftType, SeatStatus>;
}

export interface HostelBed {
  id: string;
  roomNumber: string;
  floor: number;
  bedLabel: "Bed A" | "Bed B" | "Bed C" | "Bed D";
  roomType: "SINGLE_DELUXE" | "DOUBLE_SHARING" | "TRIPLE_SHARING";
  hasAC: boolean;
  hasAttachedWashroom: boolean;
  monthlyRent: number;
  depositAmount: number;
  isOccupied: boolean;
  currentTenant?: {
    name: string;
    course: string;
    contact: string;
    checkInDate: string;
  };
}

export interface CoachingBatch {
  id: string;
  title: string;
  targetExam: string;
  instructor: {
    name: string;
    title: string;
    avatar: string;
  };
  mode: "ONLINE_HYBRID" | "OFFLINE_CAMPUS";
  nextLiveClass: {
    title: string;
    startTime: string;
    durationMinutes: number;
    zoomMeetingId?: string;
    isLiveNow?: boolean;
  };
  totalStudents: number;
  monthlyFee: number;
  thumbnail: string;
  schedule: string;
}

export interface RecordedLecture {
  id: string;
  batchId: string;
  title: string;
  subject: string;
  duration: string;
  date: string;
  videoUrl: string;
  allowOfflineSave: boolean;
  hasNotesAttached: boolean;
  notesTitle?: string;
}

export interface StudyResource {
  id: string;
  title: string;
  exam: string;
  subject: string;
  type: "HANDWRITTEN_NOTES" | "FORMULA_SHEET" | "PYQ_SOLUTION" | "MOCK_PAPER";
  pagesCount: number;
  fileSize: string;
  isFree: boolean;
  downloadCount: number;
  youtubeVideoId?: string;
  uploadedAt: string;
}

export interface ExamAlert {
  id: string;
  examName: string;
  conductingBody: string;
  category: "ENGINEERING" | "MEDICAL" | "GOVT_CIVIL" | "COMMERCE";
  applicationDeadline: string;
  admitCardDate: string;
  examDate: string;
  resultDate: string;
  officialNotificationUrl: string;
  status: "REGISTRATION_OPEN" | "ADMIT_CARD_OUT" | "UPCOMING" | "CONCLUDED";
}

export interface YouTubeVideoItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  views: string;
  publishedDate: string;
  duration: string;
  category: string;
  linkedNotesId?: string;
}
