export type UserRole = "super_admin" | "treasurer" | "pr_secretary";
export type EventCategory =
  | "Workshop"
  | "Hackathon"
  | "Community Service"
  | "Seminar"
  | "Technical";
export type EventStatus = "upcoming" | "completed";
export type TransactionType = "income" | "expense";
export type ApplicationStatus = "pending" | "approved" | "rejected";
export type FeedbackStatus = "unread" | "reviewed";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole | null;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  display_order: number;
  email: string | null;
  linkedin: string | null;
  updated_at: string;
}

export interface EventPhoto {
  id: string;
  event_id: string;
  image_url: string;
  caption: string;
  created_at?: string;
}

export interface EventVideo {
  id: string;
  event_id: string;
  label: string;
  video_url: string;
  created_at?: string;
}

export interface EventPrize {
  id: string;
  event_id: string;
  position: string;
  winner_name: string;
  department: string;
  created_at?: string;
}

export interface EventRecord {
  id: string;
  title: string;
  category: EventCategory;
  event_date: string;
  venue: string;
  status: EventStatus;
  description: string;
  registration_url: string | null;
  poster_url: string | null;
  brochure_url: string | null;
  created_at: string;
  updated_at?: string;
  event_photos?: EventPhoto[];
  event_videos?: EventVideo[];
  event_prizes?: EventPrize[];
}

export interface TreasuryTransaction {
  id: string;
  type: TransactionType;
  title: string;
  category: string;
  amount: number;
  transaction_date: string;
  event_id: string | null;
  receipt_url: string | null;
  notes?: string;
  added_by: string | null;
  created_at: string;
}

export interface CertificateRecord {
  id: string;
  cert_id: string;
  student_name: string;
  department: string;
  event_name: string;
  issue_date: string;
  achievement: string;
  pdf_url: string | null;
  created_at?: string;
}

export interface RecruitmentApplication {
  id: string;
  name: string;
  reg_no: string;
  department: string;
  year: string;
  email: string;
  phone: string;
  interests: string;
  reason: string;
  status: ApplicationStatus;
  created_at: string;
}

export interface FeedbackEntry {
  id: string;
  event_name: string;
  rating: number | null;
  message: string;
  is_anonymous: boolean;
  submitter_name: string | null;
  status: FeedbackStatus;
  created_at: string;
}

export interface ImpactStats {
  students_impacted: number;
  events_conducted: number;
  community_projects: number;
  villages_reached: number;
}

export interface AnnouncementSetting {
  enabled: boolean;
  badge: string;
  text: string;
  link_label: string;
  link_url: string;
}

export interface PublicBudgetSetting {
  visible: boolean;
  note: string;
}

export interface PublicBudgetSummary {
  visible: boolean;
  total_income?: number;
  total_expense?: number;
  balance?: number;
  monthly?: Array<{ month: string; income: number; expense: number }>;
  by_category?: Array<{ type: TransactionType; category: string; total: number }>;
}

export interface SiteSettingsBundle {
  impact_stats: ImpactStats;
  announcement: AnnouncementSetting;
  public_budget: PublicBudgetSetting;
}

export interface VideoWithEvent extends EventVideo {
  event_title: string;
  event_date: string;
  event_category: EventCategory;
}

