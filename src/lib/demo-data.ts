import type {
  CertificateRecord,
  EventRecord,
  FeedbackEntry,
  PublicBudgetSummary,
  RecruitmentApplication,
  SiteSettingsBundle,
  TeamMember,
  TreasuryTransaction,
} from "@/types/database";

export const DEMO_SETTINGS: SiteSettingsBundle = {
  impact_stats: {
    students_impacted: 1240,
    events_conducted: 28,
    community_projects: 14,
    villages_reached: 9,
  },
  announcement: {
    enabled: true,
    badge: "UPCOMING",
    text: "EcoHack 2027 registrations are live — Build sustainable water & energy prototypes for rural Karur.",
    link_label: "Explore Event",
    link_url: "/events/11111111-1111-4111-8111-111111111101",
  },
  public_budget: {
    visible: true,
    note: "Aggregated chapter funds published for student transparency. Individual bill receipts are restricted to the Treasurer & Faculty Coordinator.",
  },
};

export const DEMO_TEAM: TeamMember[] = [
  {
    id: "team-1",
    name: "Dr. G.R. Gopinath",
    role: "Faculty Coordinator",
    bio: "Mentoring student engineers at MKCE to translate classroom fundamentals into high-impact, sustainable rural development initiatives.",
    photo_url: "/team/dr-g-r-gopinath.jpg",
    display_order: 1,
    email: "gopinath.gr@mkce.ac.in",
    linkedin: "https://www.linkedin.com/",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "team-2",
    name: "Giridharan S",
    role: "President",
    bio: "Leading chapter strategy, industry partnerships, and cross-departmental engineering teams delivering measurable community impact in Karur.",
    photo_url: "/team/giridharan-s.jpg",
    display_order: 2,
    email: "president.ewb@mkce.ac.in",
    linkedin: "https://www.linkedin.com/",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "team-3",
    name: "Kaviyapudhalvan V.S",
    role: "Vice President",
    bio: "Overseeing project execution, technical mentorship, and collaborative workshops spanning renewable energy, sanitation, and smart agriculture.",
    photo_url: "/team/kaviyapudhalvan-v-s.jpg",
    display_order: 3,
    email: "vp.ewb@mkce.ac.in",
    linkedin: "https://www.linkedin.com/",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "team-4",
    name: "Manish N.S",
    role: "Secretary",
    bio: "Coordinating chapter operations, event documentation, official reporting, and member recruitment across engineering disciplines.",
    photo_url: "/team/manish-n-s.jpg",
    display_order: 4,
    email: "secretary.ewb@mkce.ac.in",
    linkedin: "https://www.linkedin.com/",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "team-5",
    name: "Kavin Prabhu M",
    role: "PR Coordinator",
    bio: "Driving outreach, digital storytelling, sponsorship communications, and alumni engagement for EWB India — MKCE Chapter.",
    photo_url: "/team/kavin-prabhu-m.jpg",
    display_order: 5,
    email: "pr.ewb@mkce.ac.in",
    linkedin: "https://www.linkedin.com/",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "team-6",
    name: "Yogesh S",
    role: "Treasurer",
    bio: "Managing chapter budgeting, grant allocations, transparent expense tracking, and financial audits for all student-led projects.",
    photo_url: "/team/yogesh-s.jpg",
    display_order: 6,
    email: "treasurer.ewb@mkce.ac.in",
    linkedin: "https://www.linkedin.com/",
    updated_at: "2026-12-01T00:00:00.000Z",
  },
];

// Fixed future ISO date relative to build/current time so the countdown stays lively
const futureEventDate = new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString();

export const DEMO_EVENTS: EventRecord[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    title: "EcoHack 2027: Sustainable Rural Infrastructure",
    category: "Hackathon",
    event_date: futureEventDate,
    venue: "MKCE Main Auditorium, Karur",
    status: "upcoming",
    description:
      "A 24-hour flagship engineering hackathon bringing together interdisciplinary student teams to prototype affordable water filtration, solar micro-grid, and smart waste-management solutions tailored for villages around Karur district. Mentored by EWB India alumni and sustainability engineers, top teams receive seed grants to pilot their prototypes.",
    registration_url: "https://unstop.com/",
    poster_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    brochure_url: null,
    created_at: "2026-12-10T09:00:00.000Z",
    event_photos: [
      {
        id: "ph-1",
        event_id: "11111111-1111-4111-8111-111111111101",
        image_url:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
        caption: "Last year's EcoHack ideation sprint at MKCE Innovation Hall",
      },
      {
        id: "ph-2",
        event_id: "11111111-1111-4111-8111-111111111101",
        image_url:
          "https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&w=1200&q=80",
        caption: "Solar micro-grid benchmarking module for rural school rooftops",
      },
    ],
    event_videos: [
      {
        id: "vid-1",
        event_id: "11111111-1111-4111-8111-111111111101",
        label: "Official Teaser — EcoHack 2027",
        video_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      },
      {
        id: "vid-2",
        event_id: "11111111-1111-4111-8111-111111111101",
        label: "Problem Statement Briefing Pack",
        video_url: "https://drive.google.com/drive/folders/example-ecohack-briefing",
      },
    ],
    event_prizes: [],
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    title: "Clean Water & Bio-Sand Filtration Field Drive",
    category: "Community Service",
    event_date: "2026-11-22T09:00:00.000Z",
    venue: "Thalapatti Panchayat & MKCE Civil Lab",
    status: "completed",
    description:
      "Hands-on community deployment where 60+ MKCE student engineers collaborated with local panchayat leaders to install low-cost bio-sand water filters, run TDS/pH water quality audits, and conduct safe-drinking-water awareness sessions for over 220 rural households.",
    registration_url: null,
    poster_url:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80",
    brochure_url: null,
    created_at: "2026-11-01T09:00:00.000Z",
    event_photos: [
      {
        id: "ph-3",
        event_id: "11111111-1111-4111-8111-111111111102",
        image_url:
          "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1200&q=80",
        caption: "Student volunteers briefing community members during the field drive",
      },
      {
        id: "ph-4",
        event_id: "11111111-1111-4111-8111-111111111102",
        image_url:
          "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
        caption: "Water quality testing bench setup at the MKCE Environmental Lab",
      },
    ],
    event_videos: [
      {
        id: "vid-3",
        event_id: "11111111-1111-4111-8111-111111111102",
        label: "Field Drive Aftermovie",
        video_url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
      },
      {
        id: "vid-4",
        event_id: "11111111-1111-4111-8111-111111111102",
        label: "Volunteer Highlights Reel",
        video_url: "https://www.instagram.com/reels/example-ewb-mkce/",
      },
    ],
    event_prizes: [
      {
        id: "pr-1",
        event_id: "11111111-1111-4111-8111-111111111102",
        position: "1st Place — Best Field Prototype",
        winner_name: "Arun Kumar P & Team HydroPure",
        department: "Civil Engineering",
      },
      {
        id: "pr-2",
        event_id: "11111111-1111-4111-8111-111111111102",
        position: "2nd Place — Best Sensor Integration",
        winner_name: "Harini S & Team AquaSense",
        department: "ECE",
      },
      {
        id: "pr-3",
        event_id: "11111111-1111-4111-8111-111111111102",
        position: "Best Community Outreach Volunteer",
        winner_name: "Karthikeyan R",
        department: "Mechanical Engineering",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    title: "IoT Sensors & Low-Power Telemetry Workshop",
    category: "Workshop",
    event_date: "2026-10-14T10:00:00.000Z",
    venue: "ECE Embedded Systems Lab, MKCE",
    status: "completed",
    description:
      "Practical bootcamp covering LoRaWAN soil-moisture nodes, solar battery sizing, and cloud dashboards for smart agriculture deployments across Karur farms.",
    registration_url: null,
    poster_url:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    brochure_url: null,
    created_at: "2026-10-01T09:00:00.000Z",
    event_photos: [],
    event_videos: [
      {
        id: "vid-5",
        event_id: "11111111-1111-4111-8111-111111111103",
        label: "Hands-On Lab Session Recording",
        video_url: "https://drive.google.com/file/d/example-iot-recording/view",
      },
    ],
    event_prizes: [
      {
        id: "pr-4",
        event_id: "11111111-1111-4111-8111-111111111103",
        position: "Best Telemetry Dashboard",
        winner_name: "Divya Dharshini M",
        department: "CSE",
      },
    ],
  },
];

export const DEMO_CERTIFICATES: CertificateRecord[] = [
  {
    id: "cert-1",
    cert_id: "EWB-MKCE-2026-042",
    student_name: "Arun Kumar P",
    department: "Civil Engineering",
    event_name: "Clean Water & Bio-Sand Filtration Field Drive",
    issue_date: "2026-12-05",
    achievement: "1st Place — Best Field Prototype",
    pdf_url: null,
  },
  {
    id: "cert-2",
    cert_id: "EWB-MKCE-2026-043",
    student_name: "Harini S",
    department: "Electronics & Communication Engineering",
    event_name: "Clean Water & Bio-Sand Filtration Field Drive",
    issue_date: "2026-12-05",
    achievement: "2nd Place — Best Sensor Integration",
    pdf_url: null,
  },
  {
    id: "cert-3",
    cert_id: "EWB-MKCE-2026-044",
    student_name: "Divya Dharshini M",
    department: "Computer Science & Engineering",
    event_name: "IoT Sensors & Low-Power Telemetry Workshop",
    issue_date: "2026-10-20",
    achievement: "Certificate of Excellence",
    pdf_url: null,
  },
];

export const DEMO_TREASURY: TreasuryTransaction[] = [
  {
    id: "tx-1",
    type: "income",
    title: "Annual Chapter Seed Grant",
    category: "Club Fund",
    amount: 45000,
    transaction_date: "2026-09-12",
    event_id: null,
    receipt_url: null,
    notes: "MKCE Student Affairs annual allocation",
    added_by: null,
    created_at: "2026-09-12T09:00:00.000Z",
  },
  {
    id: "tx-2",
    type: "income",
    title: "GreenGrid Energy Sponsorship",
    category: "Sponsorships",
    amount: 25000,
    transaction_date: "2026-10-28",
    event_id: "11111111-1111-4111-8111-111111111101",
    receipt_url: null,
    notes: "Gold sponsor contribution for EcoHack 2027",
    added_by: null,
    created_at: "2026-10-28T11:30:00.000Z",
  },
  {
    id: "tx-3",
    type: "income",
    title: "Field Drive Workshop Registration Fees",
    category: "Registration Fees",
    amount: 12400,
    transaction_date: "2026-11-15",
    event_id: "11111111-1111-4111-8111-111111111102",
    receipt_url: null,
    notes: "62 participants x INR 200",
    added_by: null,
    created_at: "2026-11-15T14:20:00.000Z",
  },
  {
    id: "tx-4",
    type: "expense",
    title: "Bio-Sand Filter Drums & Gravel Materials",
    category: "Venue",
    amount: 18500,
    transaction_date: "2026-11-19",
    event_id: "11111111-1111-4111-8111-111111111102",
    receipt_url: null,
    notes: "Hardware procurement from Karur local suppliers",
    added_by: null,
    created_at: "2026-11-19T16:10:00.000Z",
  },
  {
    id: "tx-5",
    type: "expense",
    title: "Field Drive Refreshments & Water",
    category: "Refreshments",
    amount: 6200,
    transaction_date: "2026-11-22",
    event_id: "11111111-1111-4111-8111-111111111102",
    receipt_url: null,
    notes: "Lunch packs for 65 volunteers",
    added_by: null,
    created_at: "2026-11-22T12:00:00.000Z",
  },
  {
    id: "tx-6",
    type: "expense",
    title: "Certificates, Banners & Standees",
    category: "Printing",
    amount: 4800,
    transaction_date: "2026-11-25",
    event_id: "11111111-1111-4111-8111-111111111102",
    receipt_url: null,
    notes: "High-GSM certificates and event flex printing",
    added_by: null,
    created_at: "2026-11-25T10:15:00.000Z",
  },
  {
    id: "tx-7",
    type: "expense",
    title: "Winner Cash Awards & Mementos",
    category: "Prizes",
    amount: 9500,
    transaction_date: "2026-11-28",
    event_id: "11111111-1111-4111-8111-111111111102",
    receipt_url: null,
    notes: "Trophies and seed grants for top teams",
    added_by: null,
    created_at: "2026-11-28T15:00:00.000Z",
  },
];

export const DEMO_APPLICATIONS: RecruitmentApplication[] = [
  {
    id: "app-1",
    name: "Praveen Kumar V",
    reg_no: "927623BEC084",
    department: "ECE",
    year: "II Year",
    email: "praveen.ec23@mkce.ac.in",
    phone: "9842100123",
    interests: "Renewable Energy, IoT & Embedded Systems",
    reason: "Excited to design solar-powered sensor nodes for rural irrigation pilots around Karur.",
    status: "pending",
    created_at: "2026-12-20T10:30:00.000Z",
  },
  {
    id: "app-2",
    name: "Swathi R",
    reg_no: "927624BCV031",
    department: "Civil Engineering",
    year: "I Year",
    email: "swathi.cv24@mkce.ac.in",
    phone: "9789004567",
    interests: "Clean Water, Rural Sanitation, Field Outreach",
    reason: "Saw the bio-sand filtration drive and want to contribute to sustainable civil infrastructure.",
    status: "approved",
    created_at: "2026-12-18T14:15:00.000Z",
  },
];

export const DEMO_FEEDBACK: FeedbackEntry[] = [
  {
    id: "fb-1",
    event_name: "Clean Water & Bio-Sand Filtration Field Drive",
    rating: 5,
    message: "One of the most meaningful engineering Saturdays I have experienced at MKCE. Would love a follow-up visit to check filter performance!",
    is_anonymous: false,
    submitter_name: "Nithya S (CSE)",
    status: "unread",
    created_at: "2026-12-15T18:00:00.000Z",
  },
  {
    id: "fb-2",
    event_name: "New Project Idea",
    rating: 4,
    message: "Can we organize a hands-on solar study-lamp assembly camp for government school students before board exams?",
    is_anonymous: true,
    submitter_name: null,
    status: "unread",
    created_at: "2026-12-19T11:20:00.000Z",
  },
];

export function computeBudgetSummary(
  transactions: TreasuryTransaction[],
  visible: boolean
): PublicBudgetSummary {
  if (!visible) return { visible: false };

  let total_income = 0;
  let total_expense = 0;
  const monthMap = new Map<string, { month: string; income: number; expense: number }>();
  const categoryMap = new Map<string, { type: "income" | "expense"; category: string; total: number }>();

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") total_income += amt;
    else total_expense += amt;

    const month = tx.transaction_date.slice(0, 7);
    const m = monthMap.get(month) ?? { month, income: 0, expense: 0 };
    if (tx.type === "income") m.income += amt;
    else m.expense += amt;
    monthMap.set(month, m);

    const catKey = `${tx.type}:${tx.category}`;
    const c = categoryMap.get(catKey) ?? { type: tx.type, category: tx.category, total: 0 };
    c.total += amt;
    categoryMap.set(catKey, c);
  }

  return {
    visible: true,
    total_income,
    total_expense,
    balance: total_income - total_expense,
    monthly: Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
    by_category: Array.from(categoryMap.values()).sort((a, b) => b.total - a.total),
  };
}

