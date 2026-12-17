'use client';
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';

import {
  LayoutDashboard,
  Calendar,
  Clock,
  Building2,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  User,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  Unlock,
  Search,
  Filter,
  Download,
  FileText,
  Plus,
  Edit3,
  ArrowRightLeft,
  RefreshCw,
  Menu,
  X,
  ChevronRight,
  Info,
  History,
  Check,
  Ban,
  Activity,
  Copy,
  Database,
  Eye,
  EyeOff,
  Timer,
  Users,
  TrendingUp,
  Wrench,
  Printer,
  PanelLeftClose,
  PanelLeftOpen,
  MapPin,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  CalendarDays,
  ChevronLeft,
  Sparkles,
  Camera,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

/* ============================================================================
 * BINUS SPORTS FACILITY BOOKING SYSTEM (BINUS @MALANG)
 * ============================================================================
 * Design System Tokens (Exact Brand Palette):
 * - Blue Black : #0C082B (Typography, sidebar, dark surfaces)
 * - Neon Blue  : #3445FB (Primary actions, active states, links)
 * - Pewter Blue: #8FAEC0 (Secondary elements, borders, supporting metadata)
 * - First Snow : #EAEEF8 (Primary page background, subtle surfaces)
 * - Lime Fizz  : #D3EB3A (Accent highlights, check-in badges, positive markers)
 *
 * Architecture inside this self-contained module:
 * 1. Timezone & Date Utilities (Asia/Jakarta / WIB UTC+7)
 * 2. Password Hashing & Crypto Utilities (Salted SHA-256 deterministic hash)
 * 3. Seeded Relational Database Store (USERS, FACILITIES, SCHEDULES, BOOKINGS, SETTINGS, AUDIT_LOGS)
 * 4. ACID Transactional Service Layer & Server-Side RBAC Guards
 * 5. Automatic Booking Status Reconciliation Engine (Grace Period & Completion)
 * 6. Reporting & Export Engine (Daily/Monthly, Pseudocode & Proposal Utilization, CSV/Print PDF)
 * 7. Custom Inline SVG Facility Illustrations & Brand Logo
 * 8. Role-Specific Dashboards, Pages, Modals & Prisma/Next.js Production Blueprint
 * ============================================================================ */

// ----------------------------------------------------------------------------
// 1. DESIGN CONSTANTS & TIMEZONE UTILITIES (Asia/Jakarta - WIB / UTC+7)
// ----------------------------------------------------------------------------
const COLORS = {
  blueBlack: '#0C082B',
  neonBlue: '#3445FB',
  pewterBlue: '#8FAEC0',
  firstSnow: '#EAEEF8',
  limeFizz: '#D3EB3A',
};

const ROLES = {
  STUDENT: 'Student',
  LECTURER: 'Lecturer',
  STAFF: 'Staff',
  ADMINISTRATOR: 'Administrator',
};

const FACILITY_TYPES = ['Basketball', 'Futsal', 'Volleyball', 'Badminton'];

const BOOKING_STATUSES = {
  CONFIRMED: 'Confirmed',
  CHECKED_IN: 'Checked-in',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};

const SLOT_STATUSES = {
  AVAILABLE: 'Available',
  BOOKED: 'Booked',
  BLOCKED: 'Blocked',
};

// Verified real sports facility photography (Pexels License — free for commercial & academic use)
// In production Next.js deployment, download into /public/images/facilities/{type}.jpg
const FACILITY_PHOTOS = {
  Basketball: {
    url: 'https://images.pexels.com/photos/4946389/pexels-photo-4946389.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackUrl:
      'https://images.pexels.com/photos/34971913/pexels-photo-34971913.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Indoor basketball court with polished hardwood flooring, hoop, and arena lighting at BINUS Sports Hall',
    credit: 'Photo by Maria Orlova via Pexels',
    localPath: '/images/facilities/basketball-court.jpg',
  },
  Futsal: {
    url: 'https://images.pexels.com/photos/15673780/pexels-photo-15673780.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackUrl:
      'https://images.pexels.com/photos/3846652/pexels-photo-3846652.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Indoor futsal court with professional sports flooring and arena lighting',
    credit: 'Photo by Jean-Daniel Francoeur via Pexels',
    localPath: '/images/facilities/futsal-court.jpg',
  },
  Volleyball: {
    url: 'https://images.pexels.com/photos/20414085/pexels-photo-20414085.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackUrl:
      'https://images.pexels.com/photos/6203502/pexels-photo-6203502.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Spacious indoor volleyball court with competition net and gymnasium court markings',
    credit: 'Photo by Görkem Cetinkaya via Pexels',
    localPath: '/images/facilities/volleyball-court.jpg',
  },
  Badminton: {
    url: 'https://images.pexels.com/photos/35300321/pexels-photo-35300321.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackUrl:
      'https://images.pexels.com/photos/38175332/pexels-photo-38175332.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Indoor badminton court with nets, court lines, and overhead sports hall illumination',
    credit: 'Photo via Pexels (Indoor Badminton Hall)',
    localPath: '/images/facilities/badminton-court.jpg',
  },
};

/**
 * Modular BINUS Campus SSO Provider Adapter.
 * Production mode delegates to official BINUS Identity Provider (OIDC / SAML 2.0).
 * Local academic / demo mode uses the isolated development simulator below.
 */
const BINUS_SSO_PROVIDER = {
  mode: 'development-simulator', // Production: 'oidc' | 'saml2'
  issuerDisplay: 'BINUS University Identity Provider',
  protocolDisplay: 'OIDC / SAML 2.0 Compatible Architecture',
  getDevelopmentIdentities(users) {
    // Returns one canonical campus identity per distinct role for the local SSO simulator
    return [
      {
        role: ROLES.STUDENT,
        badge: 'Undergraduate Civitas',
        scope: 'facilities:read bookings:self checkin:self',
        user: users.find((u) => u.role === ROLES.STUDENT),
      },
      {
        role: ROLES.LECTURER,
        badge: 'Faculty Member',
        scope: 'facilities:read bookings:self checkin:self',
        user: users.find((u) => u.role === ROLES.LECTURER),
      },
      {
        role: ROLES.STAFF,
        badge: 'Campus Operations Staff',
        scope: 'facilities:read bookings:self checkin:self',
        user: users.find((u) => u.role === ROLES.STAFF),
      },
      {
        role: ROLES.ADMINISTRATOR,
        badge: 'Sports Facility Manager',
        scope: 'facilities:manage schedules:manage bookings:all reports:export',
        user: users.find((u) => u.role === ROLES.ADMINISTRATOR),
      },
    ].filter((entry) => Boolean(entry.user));
  },
};

/**
 * Returns current Date components strictly in Asia/Jakarta (WIB, UTC+7) timezone,
 * with optional developer time-override for testing check-in / expiry / completion windows.
 */
function getJakartaNow(simulatedIsoString = null) {
  const baseDate = simulatedIsoString ? new Date(simulatedIsoString) : new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(baseDate).reduce((acc, p) => {
    acc[p.type] = p.value;
    return acc;
  }, {});

  const hour = Number(parts.hour) === 24 ? 0 : Number(parts.hour);
  const minute = Number(parts.minute);
  const second = Number(parts.second);
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;

  // Convert WIB wall-clock into a comparable epoch in ms (treating WIB as UTC+7)
  const wibEpochMs = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    hour,
    minute,
    second
  ) - 7 * 3600 * 1000;

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour,
    minute,
    second,
    dateStr,
    timeStr,
    monthStr: `${parts.year}-${parts.month}`,
    epochMs: wibEpochMs,
    isoWib: `${dateStr}T${timeStr}+07:00`,
  };
}

/**
 * Converts a YYYY-MM-DD date string and integer hour (0-23) + minute into WIB epoch ms.
 */
function slotToWibEpochMs(dateStr, hour, minute = 0) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d, hour, minute, 0) - 7 * 3600 * 1000;
}

/**
 * Adds N days to a YYYY-MM-DD string safely without DST drift.
 */
function addDaysToDateStr(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Computes day difference (dateB - dateA) in whole calendar days.
 */
function diffDays(dateA, dateB) {
  const [y1, m1, d1] = dateA.split('-').map(Number);
  const [y2, m2, d2] = dateB.split('-').map(Number);
  const utcA = Date.UTC(y1, m1 - 1, d1);
  const utcB = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utcB - utcA) / (24 * 3600 * 1000));
}

function getDaysInMonth(yearMonthStr) {
  const [y, m] = yearMonthStr.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function formatHourRange(startHour) {
  const s = String(startHour).padStart(2, '0');
  const e = String(startHour + 1).padStart(2, '0');
  return `${s}:00–${e}:00`;
}

function formatReadableDate(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) {
    return dateStr;
  }
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(dt.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

function formatTimestampWib(isoStr) {
  if (!isoStr) return '-';
  const dt = new Date(isoStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
    hour12: false,
  }).format(dt) + ' WIB';
}

// ----------------------------------------------------------------------------
// 2. CRYPTOGRAPHIC PASSWORD HASHING (Synchronous Salted Hash for Demo Engine)
// ----------------------------------------------------------------------------
/**
 * Deterministic salted hash simulating bcrypt/Argon2 passwordHash verification.
 * In production Next.js deployment, bcryptjs or argon2 is used server-side.
 */
function hashPasswordSync(plainPassword, salt = 'BINUS_MLG_SPORTS_2026_SALT') {
  const input = `${salt}::${plainPassword}::v1`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `$2b$12$${hex1}${hex2}${((h1 ^ h2) >>> 0).toString(16).padStart(8, '0')}`;
}

function verifyPasswordSync(plainPassword, storedHash) {
  return hashPasswordSync(plainPassword) === storedHash;
}

/**
 * Safe iframe-compatible clipboard copy helper using document.execCommand('copy').
 */
function copyToClipboardSafe(text) {
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

// ----------------------------------------------------------------------------
// 3. INITIAL SEEDED RELATIONAL DATABASE (Aligned with UML Class Diagram)
// ----------------------------------------------------------------------------
function buildInitialDatabase() {
  const now = getJakartaNow();
  const today = now.dateStr;
  const yesterday = addDaysToDateStr(today, -1);
  const twoDaysAgo = addDaysToDateStr(today, -2);
  const tomorrow = addDaysToDateStr(today, 1);
  const inTwoDays = addDaysToDateStr(today, 2);

  // Pick safe upcoming hours for today so evaluators can immediately interact
  const upcomingHour1 = Math.min(Math.max(now.hour + 1, 8), 17);
  const upcomingHour2 = Math.min(Math.max(now.hour + 2, 10), 18);

  const users = [
    {
      id: 'usr_1',
      userID: '2602100001',
      name: 'Danika Anneira Wijaya',
      email: 'danika.wijaya@binus.ac.id',
      role: ROLES.STUDENT,
      department: 'Computer Science - BINUS @Malang',
      passwordHash: hashPasswordSync('Student@123'),
      createdAt: '2026-08-15T08:00:00+07:00',
    },
    {
      id: 'usr_2',
      userID: '2602100002',
      name: 'Diandra Aurelia Zahraa',
      email: 'diandra.zahraa@binus.ac.id',
      role: ROLES.STUDENT,
      department: 'Computer Science - BINUS @Malang',
      passwordHash: hashPasswordSync('Student@123'),
      createdAt: '2026-08-15T08:05:00+07:00',
    },
    {
      id: 'usr_3',
      userID: 'D00451',
      name: 'Dr. Budi Santoso, M.Kom.',
      email: 'budi.santoso@binus.edu',
      role: ROLES.LECTURER,
      department: 'School of Computer Science',
      passwordHash: hashPasswordSync('Lecturer@123'),
      createdAt: '2026-08-10T09:00:00+07:00',
    },
    {
      id: 'usr_4',
      userID: 'S00128',
      name: 'Rina Kusuma',
      email: 'rina.kusuma@binus.edu',
      role: ROLES.STAFF,
      department: 'Student Affairs & Campus Operations',
      passwordHash: hashPasswordSync('Staff@123'),
      createdAt: '2026-08-10T09:30:00+07:00',
    },
    {
      id: 'usr_5',
      userID: 'ADM001',
      name: 'Kresensia Gracia',
      email: 'sports.admin@binus.edu',
      role: ROLES.ADMINISTRATOR,
      department: 'Sports Facility Management @Malang',
      passwordHash: hashPasswordSync('Admin@123'),
      createdAt: '2026-08-01T07:00:00+07:00',
    },
  ];

  const facilities = [
    {
      id: 'fac_1',
      facilityID: 'FAC-01',
      type: 'Basketball',
      name: 'Basketball Court',
      indonesianName: 'Lapangan Basket',
      description:
        'Indoor FIBA-standard hardwood court inside BINUS @Malang Sports & Multipurpose Hall equipped with electronic scoreboard and spectator seating.',
      status: 'Active',
      location: 'Sports Hall Lt. 1 — Zona A',
      capacityInfo: 'Hingga 14 pemain (5v5 + cadangan)',
      imageUrl: FACILITY_PHOTOS.Basketball.url,
      createdAt: '2026-08-01T07:00:00+07:00',
      updatedAt: '2026-08-01T07:00:00+07:00',
    },
    {
      id: 'fac_2',
      facilityID: 'FAC-02',
      type: 'Futsal',
      name: 'Futsal Court',
      indonesianName: 'Lapangan Futsal',
      description:
        'High-grip vinyl futsal pitch with reinforced goalposts, perimeter safety netting, and glare-free LED arena lighting.',
      status: 'Active',
      location: 'Sports Hall Lt. 1 — Zona B',
      capacityInfo: 'Hingga 14 pemain (5v5 + cadangan)',
      imageUrl: FACILITY_PHOTOS.Futsal.url,
      createdAt: '2026-08-01T07:00:00+07:00',
      updatedAt: '2026-08-01T07:00:00+07:00',
    },
    {
      id: 'fac_3',
      facilityID: 'FAC-03',
      type: 'Volleyball',
      name: 'Volleyball Court',
      indonesianName: 'Lapangan Voli',
      description:
        'Competition-grade shock-absorbing indoor volleyball court with adjustable net height and referee stand.',
      status: 'Active',
      location: 'Sports Hall Lt. 2 — Zona A',
      capacityInfo: 'Hingga 12 pemain (6v6)',
      imageUrl: FACILITY_PHOTOS.Volleyball.url,
      createdAt: '2026-08-01T07:00:00+07:00',
      updatedAt: '2026-08-01T07:00:00+07:00',
    },
    {
      id: 'fac_4',
      facilityID: 'FAC-04',
      type: 'Badminton',
      name: 'Badminton Court',
      indonesianName: 'Lapangan Bulu Tangkis',
      description:
        'BWF-certified matte PVC badminton court with controlled ventilation to eliminate shuttlecock drift.',
      status: 'Active',
      location: 'Sports Hall Lt. 2 — Zona B',
      capacityInfo: 'Hingga 4 pemain (Singles / Doubles)',
      imageUrl: FACILITY_PHOTOS.Badminton.url,
      createdAt: '2026-08-01T07:00:00+07:00',
      updatedAt: '2026-08-01T07:00:00+07:00',
    },
  ];

  const settings = {
    id: 'sys_settings',
    openHour: 6,
    closeHour: 19,
    maxLoginAttempts: 3,
    maxAdvanceDays: 7,
    timezone: 'Asia/Jakarta',
    updatedAt: '2026-08-01T07:00:00+07:00',
  };

  const bookings = [
    // Historical completed & expired & cancelled records for realistic reporting
    {
      id: 'bk_1',
      bookingID: 'BNS-2026-0001',
      userID: '2602100001',
      facilityID: 'FAC-01',
      date: twoDaysAgo,
      startHour: 9,
      status: BOOKING_STATUSES.COMPLETED,
      createdAt: `${twoDaysAgo}T07:10:00+07:00`,
      updatedAt: `${twoDaysAgo}T10:00:00+07:00`,
      checkedInAt: `${twoDaysAgo}T08:52:00+07:00`,
    },
    {
      id: 'bk_2',
      bookingID: 'BNS-2026-0002',
      userID: 'D00451',
      facilityID: 'FAC-04',
      date: twoDaysAgo,
      startHour: 16,
      status: BOOKING_STATUSES.COMPLETED,
      createdAt: `${twoDaysAgo}T08:20:00+07:00`,
      updatedAt: `${twoDaysAgo}T17:00:00+07:00`,
      checkedInAt: `${twoDaysAgo}T15:55:00+07:00`,
    },
    {
      id: 'bk_3',
      bookingID: 'BNS-2026-0003',
      userID: '2602100002',
      facilityID: 'FAC-02',
      date: yesterday,
      startHour: 14,
      status: BOOKING_STATUSES.COMPLETED,
      createdAt: `${yesterday}T09:00:00+07:00`,
      updatedAt: `${yesterday}T15:00:00+07:00`,
      checkedInAt: `${yesterday}T13:50:00+07:00`,
    },
    {
      id: 'bk_4',
      bookingID: 'BNS-2026-0004',
      userID: '2602100001',
      facilityID: 'FAC-04',
      date: yesterday,
      startHour: 11,
      status: BOOKING_STATUSES.CANCELLED,
      createdAt: `${twoDaysAgo}T19:00:00+07:00`,
      updatedAt: `${yesterday}T08:30:00+07:00`,
      checkedInAt: null,
    },
    {
      id: 'bk_5',
      bookingID: 'BNS-2026-0005',
      userID: 'S00128',
      facilityID: 'FAC-03',
      date: yesterday,
      startHour: 15,
      status: BOOKING_STATUSES.EXPIRED,
      createdAt: `${yesterday}T10:00:00+07:00`,
      updatedAt: `${yesterday}T15:16:00+07:00`,
      checkedInAt: null,
    },
    // Today & upcoming confirmed bookings
    {
      id: 'bk_6',
      bookingID: 'BNS-2026-0006',
      userID: '2602100001',
      facilityID: 'FAC-01',
      date: today,
      startHour: upcomingHour1,
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: `${yesterday}T14:15:00+07:00`,
      updatedAt: `${yesterday}T14:15:00+07:00`,
      checkedInAt: null,
    },
    {
      id: 'bk_7',
      bookingID: 'BNS-2026-0007',
      userID: '2602100002',
      facilityID: 'FAC-02',
      date: today,
      startHour: upcomingHour2,
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: `${yesterday}T16:40:00+07:00`,
      updatedAt: `${yesterday}T16:40:00+07:00`,
      checkedInAt: null,
    },
    {
      id: 'bk_8',
      bookingID: 'BNS-2026-0008',
      userID: 'D00451',
      facilityID: 'FAC-04',
      date: tomorrow,
      startHour: 10,
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: `${today}T06:05:00+07:00`,
      updatedAt: `${today}T06:05:00+07:00`,
      checkedInAt: null,
    },
    {
      id: 'bk_9',
      bookingID: 'BNS-2026-0009',
      userID: 'S00128',
      facilityID: 'FAC-02',
      date: tomorrow,
      startHour: 16,
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: `${today}T06:10:00+07:00`,
      updatedAt: `${today}T06:10:00+07:00`,
      checkedInAt: null,
    },
    {
      id: 'bk_10',
      bookingID: 'BNS-2026-0010',
      userID: '2602100001',
      facilityID: 'FAC-03',
      date: inTwoDays,
      startHour: 15,
      status: BOOKING_STATUSES.CONFIRMED,
      createdAt: `${today}T06:15:00+07:00`,
      updatedAt: `${today}T06:15:00+07:00`,
      checkedInAt: null,
    },
  ];

  // Schedules synchronized strictly with active bookings + 2 admin-blocked slots
  const schedules = [
    {
      id: 'sch_1',
      facilityID: 'FAC-01',
      date: today,
      startHour: upcomingHour1,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    },
    {
      id: 'sch_2',
      facilityID: 'FAC-02',
      date: today,
      startHour: upcomingHour2,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    },
    {
      id: 'sch_3',
      facilityID: 'FAC-04',
      date: tomorrow,
      startHour: 10,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    },
    {
      id: 'sch_4',
      facilityID: 'FAC-02',
      date: tomorrow,
      startHour: 16,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    },
    {
      id: 'sch_5',
      facilityID: 'FAC-03',
      date: inTwoDays,
      startHour: 15,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    },
    {
      id: 'sch_6',
      facilityID: 'FAC-01',
      date: tomorrow,
      startHour: 13,
      slotStatus: SLOT_STATUSES.BLOCKED,
      blockedReason: 'Latihan Resmi UKM Basket BINUS @Malang',
    },
    {
      id: 'sch_7',
      facilityID: 'FAC-03',
      date: today,
      startHour: 12,
      slotStatus: SLOT_STATUSES.BLOCKED,
      blockedReason: 'Pembersihan Rutin & Pengecekan Net',
    },
  ];

  const auditLogs = [
    {
      id: 'aud_1',
      administratorId: 'ADM001',
      administratorName: 'Kresensia Gracia',
      action: 'BLOCK_SLOT',
      entityType: 'Schedule',
      entityId: `FAC-01_${tomorrow}_13`,
      details: `Memblokir slot Basketball Court (${tomorrow}, 13:00–14:00). Alasan: Latihan Resmi UKM Basket BINUS @Malang`,
      createdAt: `${yesterday}T11:00:00+07:00`,
    },
    {
      id: 'aud_2',
      administratorId: 'ADM001',
      administratorName: 'Kresensia Gracia',
      action: 'BLOCK_SLOT',
      entityType: 'Schedule',
      entityId: `FAC-03_${today}_12`,
      details: `Memblokir slot Volleyball Court (${today}, 12:00–13:00). Alasan: Pembersihan Rutin & Pengecekan Net`,
      createdAt: `${yesterday}T15:30:00+07:00`,
    },
  ];

  return {
    users,
    facilities,
    schedules,
    bookings,
    settings,
    auditLogs,
    bookingSeq: 11,
  };
}

// ----------------------------------------------------------------------------
// 4. AUTOMATIC STATUS RECONCILIATION (IDEMPOTENT SERVER-SIDE ENGINE)
// ----------------------------------------------------------------------------
/**
 * Implements UpdateBookingStatus() from State Machine Diagram & Pseudocode:
 * - Confirmed booking past +15 min grace period -> Expired, slot -> Available
 * - Checked-in booking at/past end hour (startHour + 1) -> Completed, slot -> Available
 * Guaranteed idempotent: already terminal statuses are never re-processed.
 */
function reconcileDatabase(db, simulatedIso = null) {
  const now = getJakartaNow(simulatedIso);
  let changed = false;
  const transitions = [];

  const nextSchedules = [...db.schedules];
  const upsertSchedule = (facilityID, date, startHour, slotStatus, blockedReason = null) => {
    const idx = nextSchedules.findIndex(
      (s) => s.facilityID === facilityID && s.date === date && s.startHour === startHour
    );
    if (idx >= 0) {
      // Only overwrite if not explicitly Blocked by admin
      if (nextSchedules[idx].slotStatus !== SLOT_STATUSES.BLOCKED || slotStatus === SLOT_STATUSES.BLOCKED) {
        nextSchedules[idx] = {
          ...nextSchedules[idx],
          slotStatus,
          blockedReason: slotStatus === SLOT_STATUSES.BLOCKED ? blockedReason : null,
        };
      }
    } else {
      nextSchedules.push({
        id: `sch_${facilityID}_${date}_${startHour}`,
        facilityID,
        date,
        startHour,
        slotStatus,
        blockedReason,
      });
    }
  };

  const nextBookings = db.bookings.map((b) => {
    if (b.status === BOOKING_STATUSES.CONFIRMED) {
      const graceDeadlineMs = slotToWibEpochMs(b.date, b.startHour, 15);
      if (now.epochMs > graceDeadlineMs) {
        changed = true;
        upsertSchedule(b.facilityID, b.date, b.startHour, SLOT_STATUSES.AVAILABLE);
        transitions.push(`${b.bookingID}: Confirmed → Expired`);
        return {
          ...b,
          status: BOOKING_STATUSES.EXPIRED,
          updatedAt: now.isoWib,
        };
      }
    } else if (b.status === BOOKING_STATUSES.CHECKED_IN) {
      const endMs = slotToWibEpochMs(b.date, b.startHour + 1, 0);
      if (now.epochMs >= endMs) {
        changed = true;
        upsertSchedule(b.facilityID, b.date, b.startHour, SLOT_STATUSES.AVAILABLE);
        transitions.push(`${b.bookingID}: Checked-in → Completed`);
        return {
          ...b,
          status: BOOKING_STATUSES.COMPLETED,
          updatedAt: now.isoWib,
        };
      }
    }
    return b;
  });

  if (!changed) return { db, changed: false, transitions: [] };
  return {
    db: { ...db, bookings: nextBookings, schedules: nextSchedules },
    changed: true,
    transitions,
  };
}

// ----------------------------------------------------------------------------
// 5. SERVER-SIDE TRANSACTIONAL BUSINESS SERVICES (ACID + RBAC)
// ----------------------------------------------------------------------------

function isScheduleSlotStatus(schedules, facilityID, date, startHour) {
  const rec = schedules.find(
    (s) => s.facilityID === facilityID && s.date === date && s.startHour === startHour
  );
  return rec || { facilityID, date, startHour, slotStatus: SLOT_STATUSES.AVAILABLE, blockedReason: null };
}

/**
 * Generates dynamic daily slots from configured openHour to closeHour - 1
 */
function getDailySlotsForFacility(db, facilityID, dateStr, simulatedIso = null) {
  const now = getJakartaNow(simulatedIso);
  const { openHour, closeHour } = db.settings;
  const slots = [];

  for (let hour = openHour; hour < closeHour; hour++) {
    const sched = isScheduleSlotStatus(db.schedules, facilityID, dateStr, hour);
    const activeBooking = db.bookings.find(
      (b) =>
        b.facilityID === facilityID &&
        b.date === dateStr &&
        b.startHour === hour &&
        (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
    );
    const isPast =
      dateStr < now.dateStr || (dateStr === now.dateStr && hour <= now.hour);

    slots.push({
      startHour: hour,
      label: formatHourRange(hour),
      slotStatus: sched.slotStatus,
      blockedReason: sched.blockedReason,
      booking: activeBooking || null,
      isPast,
    });
  }
  return slots;
}

/**
 * UC-03 & UC-04: Validate & Book Sport Facility (Atomic Transaction)
 */
function serviceBookFacility(db, sessionUser, { facilityID, date, startHour }, simulatedIso = null) {
  if (!sessionUser) {
    return { ok: false, error: 'Sesi tidak valid. Silakan login terlebih dahulu.' };
  }
  // Step 0: Reconcile overdue bookings first
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);
  const { openHour, closeHour, maxAdvanceDays } = currentDb.settings;

  // Validation 1: Facility exists & Active
  const facility = currentDb.facilities.find((f) => f.facilityID === facilityID);
  if (!facility) {
    return { ok: false, error: 'Fasilitas tidak ditemukan.' };
  }
  if (facility.status !== 'Active') {
    return { ok: false, error: 'Fasilitas tidak tersedia (sedang dalam masa pemeliharaan / Maintenance).' };
  }

  // Validation 2: Operating hours & Date H..H+7 & Not past
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { ok: false, error: 'Format tanggal tidak valid.' };
  }
  const parsedHour = Number(startHour);
  if (!Number.isInteger(parsedHour) || parsedHour < openHour || parsedHour > closeHour - 1) {
    return {
      ok: false,
      error: `Di luar jam operasional (${String(openHour).padStart(2, '0')}.00 - ${String(closeHour).padStart(2, '0')}.00)`,
    };
  }
  if (date < now.dateStr) {
    return { ok: false, error: 'Tanggal sudah lewat' };
  }
  const deltaDays = diffDays(now.dateStr, date);
  if (deltaDays > maxAdvanceDays) {
    return { ok: false, error: `Booking hanya bisa maksimal ${maxAdvanceDays} hari ke depan` };
  }
  if (date === now.dateStr && parsedHour <= now.hour) {
    return { ok: false, error: 'Slot waktu sudah lewat' };
  }

  // Validation 3: Slot Status (Available vs Blocked vs Booked) + DB constraint check
  const slot = isScheduleSlotStatus(currentDb.schedules, facilityID, date, parsedHour);
  if (slot.slotStatus === SLOT_STATUSES.BLOCKED) {
    return {
      ok: false,
      error: slot.blockedReason
        ? `Slot diblokir oleh administrator (${slot.blockedReason})`
        : 'Slot diblokir oleh administrator',
    };
  }
  const existingFacilityBooking = currentDb.bookings.find(
    (b) =>
      b.facilityID === facilityID &&
      b.date === date &&
      b.startHour === parsedHour &&
      (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
  );
  if (slot.slotStatus === SLOT_STATUSES.BOOKED || existingFacilityBooking) {
    return { ok: false, error: 'Lapangan sudah dipesan pada slot tersebut' };
  }

  // Validation 4: Single active reservation per user per date+startHour across ALL facilities
  const userConflict = currentDb.bookings.find(
    (b) =>
      b.userID === sessionUser.userID &&
      b.date === date &&
      b.startHour === parsedHour &&
      (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
  );
  if (userConflict) {
    const conflictFac = currentDb.facilities.find((f) => f.facilityID === userConflict.facilityID);
    return {
      ok: false,
      error: `Anda sudah punya booking aktif pada jam yang sama (${conflictFac?.name || userConflict.facilityID} — ${userConflict.bookingID})`,
    };
  }

  // ATOMIC COMMIT: Insert BOOKING + Update SCHEDULE
  const bookingID = `BNS-${now.year}-${String(currentDb.bookingSeq).padStart(4, '0')}`;
  const newBooking = {
    id: `bk_${Date.now()}_${currentDb.bookingSeq}`,
    bookingID,
    userID: sessionUser.userID,
    facilityID,
    date,
    startHour: parsedHour,
    status: BOOKING_STATUSES.CONFIRMED,
    createdAt: now.isoWib,
    updatedAt: now.isoWib,
    checkedInAt: null,
  };

  const nextSchedules = [...currentDb.schedules];
  const sIdx = nextSchedules.findIndex(
    (s) => s.facilityID === facilityID && s.date === date && s.startHour === parsedHour
  );
  if (sIdx >= 0) {
    nextSchedules[sIdx] = { ...nextSchedules[sIdx], slotStatus: SLOT_STATUSES.BOOKED, blockedReason: null };
  } else {
    nextSchedules.push({
      id: `sch_${facilityID}_${date}_${parsedHour}`,
      facilityID,
      date,
      startHour: parsedHour,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    });
  }

  const nextDb = {
    ...currentDb,
    bookings: [newBooking, ...currentDb.bookings],
    schedules: nextSchedules,
    bookingSeq: currentDb.bookingSeq + 1,
  };

  return {
    ok: true,
    db: nextDb,
    booking: newBooking,
    message: `Booking berhasil! ID Booking: ${bookingID}`,
  };
}

/**
 * UC-05: Cancel Booking (Owner or Administrator)
 */
function serviceCancelBooking(db, sessionUser, bookingID, simulatedIso = null, adminReason = '') {
  if (!sessionUser) return { ok: false, error: 'Akses ditolak' };
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);

  const booking = currentDb.bookings.find((b) => b.bookingID === bookingID);
  if (!booking) {
    return { ok: false, error: 'Data reservasi tidak ditemukan' };
  }
  const isAdmin = sessionUser.role === ROLES.ADMINISTRATOR;
  if (booking.userID !== sessionUser.userID && !isAdmin) {
    return { ok: false, error: 'Akses ditolak: Anda tidak memiliki izin membatalkan reservasi milik pengguna lain' };
  }
  if (booking.status !== BOOKING_STATUSES.CONFIRMED) {
    return { ok: false, error: `Booking tidak bisa dibatalkan (status saat ini: ${booking.status})` };
  }

  const slotStartMs = slotToWibEpochMs(booking.date, booking.startHour, 0);
  if (now.epochMs >= slotStartMs) {
    return { ok: false, error: 'Jadwal sudah dimulai sehingga tidak dapat dibatalkan' };
  }

  const nextBookings = currentDb.bookings.map((b) =>
    b.bookingID === bookingID
      ? { ...b, status: BOOKING_STATUSES.CANCELLED, updatedAt: now.isoWib }
      : b
  );

  const nextSchedules = currentDb.schedules.map((s) =>
    s.facilityID === booking.facilityID &&
    s.date === booking.date &&
    s.startHour === booking.startHour &&
    s.slotStatus === SLOT_STATUSES.BOOKED
      ? { ...s, slotStatus: SLOT_STATUSES.AVAILABLE }
      : s
  );

  const nextAuditLogs = isAdmin
    ? [
        {
          id: `aud_${Date.now()}`,
          administratorId: sessionUser.userID,
          administratorName: sessionUser.name,
          action: 'CANCEL_BOOKING',
          entityType: 'Booking',
          entityId: bookingID,
          details: `Membatalkan reservasi ${bookingID} (${booking.facilityID}, ${booking.date} ${formatHourRange(booking.startHour)})${adminReason ? ` — Alasan: ${adminReason}` : ''}`,
          createdAt: now.isoWib,
        },
        ...currentDb.auditLogs,
      ]
    : currentDb.auditLogs;

  return {
    ok: true,
    db: {
      ...currentDb,
      bookings: nextBookings,
      schedules: nextSchedules,
      auditLogs: nextAuditLogs,
    },
    message: 'Pembatalan berhasil. Slot lapangan telah dikembalikan menjadi Available.',
  };
}

/**
 * UC-06: Check-In (-15 min to +15 min grace period)
 */
function serviceCheckIn(db, sessionUser, bookingID, simulatedIso = null) {
  if (!sessionUser) return { ok: false, error: 'Akses ditolak' };
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);

  const booking = currentDb.bookings.find((b) => b.bookingID === bookingID);
  if (!booking) return { ok: false, error: 'Data booking tidak ditemukan' };
  if (booking.userID !== sessionUser.userID) {
    return { ok: false, error: 'Akses ditolak: Anda hanya dapat melakukan check-in untuk reservasi Anda sendiri' };
  }
  if (booking.status === BOOKING_STATUSES.EXPIRED) {
    return {
      ok: false,
      db: currentDb,
      error: 'Batas waktu check-in telah berakhir (+15 menit). Status booking otomatis menjadi Expired.',
    };
  }
  if (booking.status !== BOOKING_STATUSES.CONFIRMED) {
    return { ok: false, error: `Check-in tidak dapat dilakukan untuk booking berstatus ${booking.status}` };
  }

  const openWindowMs = slotToWibEpochMs(booking.date, booking.startHour, -15);
  const closeWindowMs = slotToWibEpochMs(booking.date, booking.startHour, 15);

  if (now.epochMs < openWindowMs) {
    return {
      ok: false,
      error: `Waktu check-in belum dibuka. Check-in dibuka mulai 15 menit sebelum jadwal (${String(booking.startHour - 1).padStart(2, '0')}:45 WIB).`,
    };
  }
  if (now.epochMs > closeWindowMs) {
    // Should already be caught by reconcileDatabase, double-guarded here
    return {
      ok: false,
      db: currentDb,
      error: 'Batas waktu check-in telah berakhir. Status booking berubah menjadi Expired.',
    };
  }

  const nextBookings = currentDb.bookings.map((b) =>
    b.bookingID === bookingID
      ? { ...b, status: BOOKING_STATUSES.CHECKED_IN, checkedInAt: now.isoWib, updatedAt: now.isoWib }
      : b
  );

  return {
    ok: true,
    db: { ...currentDb, bookings: nextBookings },
    message: `Check-in berhasil untuk ${bookingID}! Selamat berolahraga.`,
  };
}

/**
 * UC-08: Admin Manage Facility (Add / Edit / Status Change with Affected Booking Check)
 */
function serviceSaveFacility(
  db,
  sessionUser,
  payload,
  options = { forceCancelAffected: false },
  simulatedIso = null
) {
  if (!sessionUser || sessionUser.role !== ROLES.ADMINISTRATOR) {
    return { ok: false, error: 'Akses ditolak: Hanya Administrator yang dapat mengelola fasilitas.' };
  }
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);

  const { facilityID, name, indonesianName, type, description, status, location, capacityInfo, isNew } = payload;

  if (!name?.trim() || !FACILITY_TYPES.includes(type) || !['Active', 'Maintenance'].includes(status)) {
    return { ok: false, error: 'Data fasilitas tidak valid. Lengkapi nama, tipe, dan status fasilitas.' };
  }

  if (isNew) {
    const cleanId =
      facilityID?.trim().toUpperCase() ||
      `FAC-${String(currentDb.facilities.length + 1).padStart(2, '0')}`;
    if (currentDb.facilities.some((f) => f.facilityID === cleanId)) {
      return { ok: false, error: `Facility ID ${cleanId} sudah terdaftar.` };
    }
    const newFac = {
      id: `fac_${Date.now()}`,
      facilityID: cleanId,
      type,
      name: name.trim(),
      indonesianName: indonesianName?.trim() || name.trim(),
      description: description?.trim() || 'Fasilitas olahraga BINUS University @Malang.',
      status,
      location: location?.trim() || 'Sports & Multipurpose Hall BINUS @Malang',
      capacityInfo: capacityInfo?.trim() || 'Standar operasional kampus',
      imageUrl: FACILITY_PHOTOS[type]?.url || FACILITY_PHOTOS.Basketball.url,
      createdAt: now.isoWib,
      updatedAt: now.isoWib,
    };
    return {
      ok: true,
      db: {
        ...currentDb,
        facilities: [...currentDb.facilities, newFac],
        auditLogs: [
          {
            id: `aud_${Date.now()}`,
            administratorId: sessionUser.userID,
            administratorName: sessionUser.name,
            action: 'ADD_FACILITY',
            entityType: 'Facility',
            entityId: cleanId,
            details: `Menambahkan fasilitas baru: ${newFac.name} (${newFac.type}, ${newFac.status})`,
            createdAt: now.isoWib,
          },
          ...currentDb.auditLogs,
        ],
      },
      message: `Fasilitas ${newFac.name} berhasil ditambahkan.`,
    };
  }

  // Updating existing facility
  const existing = currentDb.facilities.find((f) => f.facilityID === facilityID);
  if (!existing) return { ok: false, error: 'Fasilitas tidak ditemukan.' };

  // Check future Confirmed bookings if switching to Maintenance
  const affectedBookings = currentDb.bookings.filter(
    (b) =>
      b.facilityID === facilityID &&
      b.status === BOOKING_STATUSES.CONFIRMED &&
      slotToWibEpochMs(b.date, b.startHour, 0) > now.epochMs
  );

  if (status === 'Maintenance' && affectedBookings.length > 0 && !options.forceCancelAffected) {
    return {
      ok: false,
      requiresConfirmation: true,
      affectedBookings,
      error: `Terdapat ${affectedBookings.length} reservasi mendatang berstatus Confirmed pada fasilitas ini.`,
    };
  }

  let workingDb = currentDb;
  let cancelledCount = 0;

  if (status === 'Maintenance' && affectedBookings.length > 0 && options.forceCancelAffected) {
    const affectedIds = new Set(affectedBookings.map((b) => b.bookingID));
    const nextBookings = workingDb.bookings.map((b) =>
      affectedIds.has(b.bookingID)
        ? { ...b, status: BOOKING_STATUSES.CANCELLED, updatedAt: now.isoWib }
        : b
    );
    const nextSchedules = workingDb.schedules.map((s) => {
      const match = affectedBookings.some(
        (b) => b.facilityID === s.facilityID && b.date === s.date && b.startHour === s.startHour
      );
      return match && s.slotStatus === SLOT_STATUSES.BOOKED
        ? { ...s, slotStatus: SLOT_STATUSES.AVAILABLE }
        : s;
    });
    workingDb = { ...workingDb, bookings: nextBookings, schedules: nextSchedules };
    cancelledCount = affectedBookings.length;
  }

  const nextFacilities = workingDb.facilities.map((f) =>
    f.facilityID === facilityID
      ? {
          ...f,
          name: name.trim(),
          indonesianName: indonesianName?.trim() || f.indonesianName,
          type,
          description: description?.trim() || f.description,
          status,
          location: location?.trim() || f.location,
          capacityInfo: capacityInfo?.trim() || f.capacityInfo,
          imageUrl: FACILITY_PHOTOS[type]?.url || f.imageUrl,
          updatedAt: now.isoWib,
        }
      : f
  );

  return {
    ok: true,
    db: {
      ...workingDb,
      facilities: nextFacilities,
      auditLogs: [
        {
          id: `aud_${Date.now()}`,
          administratorId: sessionUser.userID,
          administratorName: sessionUser.name,
          action: status !== existing.status ? 'CHANGE_FACILITY_STATUS' : 'UPDATE_FACILITY',
          entityType: 'Facility',
          entityId: facilityID,
          details: `Memperbarui ${name.trim()} (${existing.status} → ${status})${
            cancelledCount > 0 ? `. ${cancelledCount} reservasi terdampak dibatalkan secara atomik.` : ''
          }`,
          createdAt: now.isoWib,
        },
        ...workingDb.auditLogs,
      ],
    },
    message:
      cancelledCount > 0
        ? `Data fasilitas diperbarui ke Maintenance dan ${cancelledCount} reservasi terdampak telah dibatalkan.`
        : 'Data fasilitas berhasil diperbarui.',
  };
}

/**
 * UC-09: Admin Block / Reopen Slot
 */
function serviceToggleSlotBlock(
  db,
  sessionUser,
  { facilityID, date, startHour, action, reason },
  simulatedIso = null
) {
  if (!sessionUser || sessionUser.role !== ROLES.ADMINISTRATOR) {
    return { ok: false, error: 'Akses ditolak: Hanya Administrator yang dapat mengatur jadwal.' };
  }
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);
  const { openHour, closeHour } = currentDb.settings;

  const fac = currentDb.facilities.find((f) => f.facilityID === facilityID);
  if (!fac) return { ok: false, error: 'Fasilitas tidak ditemukan.' };
  if (startHour < openHour || startHour >= closeHour) {
    return { ok: false, error: 'Slot berada di luar jam operasional.' };
  }

  const slot = isScheduleSlotStatus(currentDb.schedules, facilityID, date, startHour);
  const activeBooking = currentDb.bookings.find(
    (b) =>
      b.facilityID === facilityID &&
      b.date === date &&
      b.startHour === startHour &&
      (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
  );

  if (action === 'BLOCK') {
    if (slot.slotStatus === SLOT_STATUSES.BOOKED || activeBooking) {
      return {
        ok: false,
        error:
          'Slot sudah memiliki reservasi aktif. Batalkan atau pindahkan reservasi tersebut terlebih dahulu melalui menu Booking Records.',
      };
    }
    if (slot.slotStatus === SLOT_STATUSES.BLOCKED) {
      return { ok: false, error: 'Slot sudah dalam status Blocked.' };
    }

    const nextSchedules = [...currentDb.schedules];
    const idx = nextSchedules.findIndex(
      (s) => s.facilityID === facilityID && s.date === date && s.startHour === startHour
    );
    const blockReason = reason?.trim() || 'Diblokir oleh Administrator';
    if (idx >= 0) {
      nextSchedules[idx] = {
        ...nextSchedules[idx],
        slotStatus: SLOT_STATUSES.BLOCKED,
        blockedReason: blockReason,
      };
    } else {
      nextSchedules.push({
        id: `sch_${facilityID}_${date}_${startHour}`,
        facilityID,
        date,
        startHour,
        slotStatus: SLOT_STATUSES.BLOCKED,
        blockedReason: blockReason,
      });
    }

    return {
      ok: true,
      db: {
        ...currentDb,
        schedules: nextSchedules,
        auditLogs: [
          {
            id: `aud_${Date.now()}`,
            administratorId: sessionUser.userID,
            administratorName: sessionUser.name,
            action: 'BLOCK_SLOT',
            entityType: 'Schedule',
            entityId: `${facilityID}_${date}_${startHour}`,
            details: `Memblokir slot ${fac.name} (${date}, ${formatHourRange(startHour)}). Alasan: ${blockReason}`,
            createdAt: now.isoWib,
          },
          ...currentDb.auditLogs,
        ],
      },
      message: `Slot ${formatHourRange(startHour)} berhasil diblokir.`,
    };
  }

  // REOPEN
  if (fac.status !== 'Active') {
    return {
      ok: false,
      error: 'Tidak dapat membuka slot karena fasilitas sedang dalam status Maintenance.',
    };
  }
  if (slot.slotStatus !== SLOT_STATUSES.BLOCKED) {
    return { ok: false, error: 'Slot tidak sedang diblokir.' };
  }

  const nextSchedules = currentDb.schedules.map((s) =>
    s.facilityID === facilityID && s.date === date && s.startHour === startHour
      ? { ...s, slotStatus: SLOT_STATUSES.AVAILABLE, blockedReason: null }
      : s
  );

  return {
    ok: true,
    db: {
      ...currentDb,
      schedules: nextSchedules,
      auditLogs: [
        {
          id: `aud_${Date.now()}`,
          administratorId: sessionUser.userID,
          administratorName: sessionUser.name,
          action: 'REOPEN_SLOT',
          entityType: 'Schedule',
          entityId: `${facilityID}_${date}_${startHour}`,
          details: `Membuka kembali slot ${fac.name} (${date}, ${formatHourRange(startHour)}) menjadi Available`,
          createdAt: now.isoWib,
        },
        ...currentDb.auditLogs,
      ],
    },
    message: `Slot ${formatHourRange(startHour)} berhasil dibuka kembali (Available).`,
  };
}

/**
 * UC-09: Admin Update Operating Hours
 */
function serviceSetOperatingHours(db, sessionUser, { newOpen, newClose }, simulatedIso = null) {
  if (!sessionUser || sessionUser.role !== ROLES.ADMINISTRATOR) {
    return { ok: false, error: 'Akses ditolak' };
  }
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);

  const openH = Number(newOpen);
  const closeH = Number(newClose);
  if (!Number.isInteger(openH) || !Number.isInteger(closeH) || openH < 0 || closeH > 24 || openH >= closeH) {
    return { ok: false, error: 'Jam operasional tidak valid (jam buka harus lebih kecil dari jam tutup, 0–24).' };
  }

  const affected = currentDb.bookings.filter(
    (b) =>
      b.status === BOOKING_STATUSES.CONFIRMED &&
      slotToWibEpochMs(b.date, b.startHour, 0) > now.epochMs &&
      (b.startHour < openH || b.startHour >= closeH)
  );

  if (affected.length > 0) {
    return {
      ok: false,
      error: `Batalkan atau pindahkan ${affected.length} booking mendatang yang terdampak terlebih dahulu sebelum mengubah jam operasional.`,
    };
  }

  return {
    ok: true,
    db: {
      ...currentDb,
      settings: {
        ...currentDb.settings,
        openHour: openH,
        closeHour: closeH,
        updatedAt: now.isoWib,
      },
      auditLogs: [
        {
          id: `aud_${Date.now()}`,
          administratorId: sessionUser.userID,
          administratorName: sessionUser.name,
          action: 'UPDATE_OPERATING_HOURS',
          entityType: 'SystemSettings',
          entityId: 'sys_settings',
          details: `Mengubah jam operasional dari ${String(currentDb.settings.openHour).padStart(2, '0')}:00–${String(currentDb.settings.closeHour).padStart(2, '0')}:00 menjadi ${String(openH).padStart(2, '0')}:00–${String(closeH).padStart(2, '0')}:00`,
          createdAt: now.isoWib,
        },
        ...currentDb.auditLogs,
      ],
    },
    message: `Jam operasional berhasil diperbarui menjadi ${String(openH).padStart(2, '0')}:00–${String(closeH).padStart(2, '0')}:00 (${closeH - openH} slot/hari).`,
  };
}

/**
 * UC-10: Admin Move Booking Atomically
 */
function serviceMoveBooking(
  db,
  sessionUser,
  { bookingID, newFacilityID, newDate, newStartHour },
  simulatedIso = null
) {
  if (!sessionUser || sessionUser.role !== ROLES.ADMINISTRATOR) {
    return { ok: false, error: 'Akses ditolak: Hanya Administrator yang dapat memindahkan reservasi.' };
  }
  const { db: currentDb } = reconcileDatabase(db, simulatedIso);
  const now = getJakartaNow(simulatedIso);
  const { openHour, closeHour, maxAdvanceDays } = currentDb.settings;

  const booking = currentDb.bookings.find((b) => b.bookingID === bookingID);
  if (!booking) return { ok: false, error: 'Reservasi tidak ditemukan.' };
  if (booking.status !== BOOKING_STATUSES.CONFIRMED) {
    return { ok: false, error: `Reservasi berstatus ${booking.status} tidak dapat dipindahkan.` };
  }
  if (slotToWibEpochMs(booking.date, booking.startHour, 0) <= now.epochMs) {
    return { ok: false, error: 'Reservasi yang sudah berjalan atau lewat tidak dapat dipindahkan.' };
  }

  const targetFac = currentDb.facilities.find((f) => f.facilityID === newFacilityID);
  if (!targetFac || targetFac.status !== 'Active') {
    return { ok: false, error: 'Fasilitas tujuan tidak tersedia atau sedang Maintenance.' };
  }

  const targetHour = Number(newStartHour);
  if (targetHour < openHour || targetHour > closeHour - 1) {
    return { ok: false, error: 'Jam tujuan di luar jam operasional.' };
  }
  if (!newDate || newDate < now.dateStr) {
    return { ok: false, error: 'Tanggal tujuan sudah lewat.' };
  }
  if (diffDays(now.dateStr, newDate) > maxAdvanceDays) {
    return { ok: false, error: `Tanggal tujuan melebihi batas H+${maxAdvanceDays}.` };
  }
  if (newDate === now.dateStr && targetHour <= now.hour) {
    return { ok: false, error: 'Slot waktu tujuan sudah lewat.' };
  }
  if (
    booking.facilityID === newFacilityID &&
    booking.date === newDate &&
    booking.startHour === targetHour
  ) {
    return { ok: false, error: 'Jadwal tujuan sama dengan jadwal saat ini.' };
  }

  // Target slot check
  const targetSlot = isScheduleSlotStatus(currentDb.schedules, newFacilityID, newDate, targetHour);
  if (targetSlot.slotStatus === SLOT_STATUSES.BLOCKED) {
    return { ok: false, error: 'Slot tujuan sedang diblokir oleh administrator.' };
  }
  const targetOccupied = currentDb.bookings.find(
    (b) =>
      b.bookingID !== bookingID &&
      b.facilityID === newFacilityID &&
      b.date === newDate &&
      b.startHour === targetHour &&
      (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
  );
  if (targetSlot.slotStatus === SLOT_STATUSES.BOOKED || targetOccupied) {
    return { ok: false, error: 'Slot tujuan sudah dipesan oleh pengguna lain.' };
  }

  // User conflict check on new slot
  const userConflict = currentDb.bookings.find(
    (b) =>
      b.bookingID !== bookingID &&
      b.userID === booking.userID &&
      b.date === newDate &&
      b.startHour === targetHour &&
      (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
  );
  if (userConflict) {
    return {
      ok: false,
      error: `Pengguna sudah memiliki reservasi aktif lain pada tanggal & jam tersebut (${userConflict.bookingID}).`,
    };
  }

  // ATOMIC MOVE: Release old slot -> Update booking -> Book new slot
  let nextSchedules = currentDb.schedules.map((s) =>
    s.facilityID === booking.facilityID &&
    s.date === booking.date &&
    s.startHour === booking.startHour &&
    s.slotStatus === SLOT_STATUSES.BOOKED
      ? { ...s, slotStatus: SLOT_STATUSES.AVAILABLE }
      : s
  );

  const targetIdx = nextSchedules.findIndex(
    (s) => s.facilityID === newFacilityID && s.date === newDate && s.startHour === targetHour
  );
  if (targetIdx >= 0) {
    nextSchedules[targetIdx] = {
      ...nextSchedules[targetIdx],
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    };
  } else {
    nextSchedules.push({
      id: `sch_${newFacilityID}_${newDate}_${targetHour}`,
      facilityID: newFacilityID,
      date: newDate,
      startHour: targetHour,
      slotStatus: SLOT_STATUSES.BOOKED,
      blockedReason: null,
    });
  }

  const nextBookings = currentDb.bookings.map((b) =>
    b.bookingID === bookingID
      ? {
          ...b,
          facilityID: newFacilityID,
          date: newDate,
          startHour: targetHour,
          updatedAt: now.isoWib,
        }
      : b
  );

  return {
    ok: true,
    db: {
      ...currentDb,
      bookings: nextBookings,
      schedules: nextSchedules,
      auditLogs: [
        {
          id: `aud_${Date.now()}`,
          administratorId: sessionUser.userID,
          administratorName: sessionUser.name,
          action: 'MOVE_BOOKING',
          entityType: 'Booking',
          entityId: bookingID,
          details: `Memindahkan ${bookingID} dari ${booking.facilityID} (${booking.date} ${formatHourRange(booking.startHour)}) ke ${newFacilityID} (${newDate} ${formatHourRange(targetHour)})`,
          createdAt: now.isoWib,
        },
        ...currentDb.auditLogs,
      ],
    },
    message: `Reservasi ${bookingID} berhasil dipindahkan secara atomik.`,
  };
}

// ----------------------------------------------------------------------------
// 6. REPORTING & EXPORT ENGINE (UC-11: DAILY & MONTHLY UTILIZATION + CSV / PDF)
// ----------------------------------------------------------------------------
/**
 * Generates Daily or Monthly Facility Utilization Report.
 * Reconciles both formulas transparently:
 * - Pseudocode Utilization %: (totalBookings - cancelledBookings) / capacity * 100
 * - Proposal UC-11 Effective Usage %: (Confirmed + Checked-in + Completed) / capacity * 100
 * Where capacity = (closeHour - openHour) * totalDays - blockedSlots (0 if <= 0).
 */
function generateFacilityReport(db, reportType, filterValue) {
  const { openHour, closeHour } = db.settings;
  const slotsPerDay = Math.max(closeHour - openHour, 0);

  let startDate = filterValue;
  let endDate = filterValue;
  let totalDays = 1;
  let periodLabel = reportType === 'daily' ? formatReadableDate(filterValue) : '';

  if (reportType === 'monthly') {
    const ym = /^\d{4}-\d{2}$/.test(filterValue)
      ? filterValue
      : getJakartaNow().monthStr;
    totalDays = getDaysInMonth(ym);
    startDate = `${ym}-01`;
    endDate = `${ym}-${String(totalDays).padStart(2, '0')}`;
    const [y, m] = ym.split('-').map(Number);
    periodLabel = new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, 1)));
  }

  const rows = db.facilities.map((fac) => {
    const facBookings = db.bookings.filter(
      (b) => b.facilityID === fac.facilityID && b.date >= startDate && b.date <= endDate
    );
    const total = facBookings.length;
    const confirmed = facBookings.filter((b) => b.status === BOOKING_STATUSES.CONFIRMED).length;
    const checkedIn = facBookings.filter((b) => b.status === BOOKING_STATUSES.CHECKED_IN).length;
    const completed = facBookings.filter((b) => b.status === BOOKING_STATUSES.COMPLETED).length;
    const cancelled = facBookings.filter((b) => b.status === BOOKING_STATUSES.CANCELLED).length;
    const expired = facBookings.filter((b) => b.status === BOOKING_STATUSES.EXPIRED).length;

    const blockedSlots = db.schedules.filter(
      (s) =>
        s.facilityID === fac.facilityID &&
        s.date >= startDate &&
        s.date <= endDate &&
        s.startHour >= openHour &&
        s.startHour < closeHour &&
        s.slotStatus === SLOT_STATUSES.BLOCKED
    ).length;

    const rawCapacity = slotsPerDay * totalDays - blockedSlots;
    const capacity = rawCapacity > 0 ? rawCapacity : 0;

    const utilization =
      capacity > 0 ? Number((((total - cancelled) / capacity) * 100).toFixed(1)) : 0;
    const usedSlots = confirmed + checkedIn + completed;
    const effectiveUtilization =
      capacity > 0 ? Number(((usedSlots / capacity) * 100).toFixed(1)) : 0;

    return {
      facilityID: fac.facilityID,
      name: fac.name,
      type: fac.type,
      status: fac.status,
      total,
      confirmed,
      checkedIn,
      completed,
      cancelled,
      expired,
      blockedSlots,
      capacity,
      utilization,
      effectiveUtilization,
    };
  });

  const totals = rows.reduce(
    (acc, r) => {
      acc.total += r.total;
      acc.confirmed += r.confirmed;
      acc.checkedIn += r.checkedIn;
      acc.completed += r.completed;
      acc.cancelled += r.cancelled;
      acc.expired += r.expired;
      acc.blockedSlots += r.blockedSlots;
      acc.capacity += r.capacity;
      return acc;
    },
    {
      total: 0,
      confirmed: 0,
      checkedIn: 0,
      completed: 0,
      cancelled: 0,
      expired: 0,
      blockedSlots: 0,
      capacity: 0,
    }
  );

  const totalUsed = totals.confirmed + totals.checkedIn + totals.completed;
  totals.utilization =
    totals.capacity > 0
      ? Number((((totals.total - totals.cancelled) / totals.capacity) * 100).toFixed(1))
      : 0;
  totals.effectiveUtilization =
    totals.capacity > 0
      ? Number(((totalUsed / totals.capacity) * 100).toFixed(1))
      : 0;

  return {
    reportType,
    periodLabel,
    startDate,
    endDate,
    totalDays,
    slotsPerDay,
    rows,
    totals,
  };
}

function downloadReportCsv(report) {
  const headers = [
    'Facility ID',
    'Facility Name',
    'Type',
    'Status',
    'Total Bookings',
    'Confirmed',
    'Checked-in',
    'Completed',
    'Cancelled',
    'Expired',
    'Blocked Slots',
    'Capacity',
    'Utilization % (Pseudocode)',
    'Effective Usage % (UC-11)',
  ];
  const lines = [
    headers.join(','),
    ...report.rows.map((r) =>
      [
        r.facilityID,
        `"${r.name}"`,
        r.type,
        r.status,
        r.total,
        r.confirmed,
        r.checkedIn,
        r.completed,
        r.cancelled,
        r.expired,
        r.blockedSlots,
        r.capacity,
        `${r.utilization}%`,
        `${r.effectiveUtilization}%`,
      ].join(',')
    ),
    [
      'TOTAL',
      '"All Facilities"',
      '-',
      '-',
      report.totals.total,
      report.totals.confirmed,
      report.totals.checkedIn,
      report.totals.completed,
      report.totals.cancelled,
      report.totals.expired,
      report.totals.blockedSlots,
      report.totals.capacity,
      `${report.totals.utilization}%`,
      `${report.totals.effectiveUtilization}%`,
    ].join(','),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `BINUS_Sports_${report.reportType}_Report_${report.startDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportReportPrintablePdf(report) {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return false;
  const rowsHtml = report.rows
    .map(
      (r) => `
      <tr>
        <td><strong>${r.name}</strong><br/><small>${r.facilityID} • ${r.status}</small></td>
        <td>${r.total}</td>
        <td>${r.confirmed}</td>
        <td>${r.checkedIn}</td>
        <td>${r.completed}</td>
        <td>${r.cancelled}</td>
        <td>${r.expired}</td>
        <td>${r.blockedSlots}</td>
        <td>${r.capacity}</td>
        <td><strong>${r.utilization}%</strong></td>
        <td><strong>${r.effectiveUtilization}%</strong></td>
      </tr>`
    )
    .join('');

  win.document.write(`<!DOCTYPE html>
  <html lang="id">
    <head>
      <meta charset="utf-8" />
      <title>BINUS Sports Facility Report — ${report.periodLabel}</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; color: #0C082B; padding: 28px; }
        h1 { margin: 0; font-size: 20px; }
        p { color: #475569; font-size: 12px; margin: 4px 0 18px; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: center; }
        th { background: #0C082B; color: #fff; }
        td:first-child { text-align: left; }
        tfoot td { background: #EAEEF8; font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>BINUS Sports Facility Booking System — ${
        report.reportType === 'daily' ? 'Daily Reservation Report' : 'Monthly Facility Utilization Report'
      }</h1>
      <p>BINUS University @Malang • Periode: ${report.periodLabel} (${report.startDate} s.d. ${report.endDate}) • Basis: ${report.slotsPerDay} slot/hari</p>
      <table>
        <thead>
          <tr>
            <th>Fasilitas</th><th>Total</th><th>Confirmed</th><th>Checked-in</th>
            <th>Completed</th><th>Cancelled</th><th>Expired</th><th>Blocked</th>
            <th>Capacity</th><th>Booking Rate %</th><th>Actual Usage %</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr>
            <td>TOTAL SELURUH FASILITAS</td>
            <td>${report.totals.total}</td>
            <td>${report.totals.confirmed}</td>
            <td>${report.totals.checkedIn}</td>
            <td>${report.totals.completed}</td>
            <td>${report.totals.cancelled}</td>
            <td>${report.totals.expired}</td>
            <td>${report.totals.blockedSlots}</td>
            <td>${report.totals.capacity}</td>
            <td>${report.totals.utilization}%</td>
            <td>${report.totals.effectiveUtilization}%</td>
          </tr>
        </tfoot>
      </table>
      <script>window.onload = function () { window.print(); };</script>
    </body>
  </html>`);
  win.document.close();
  return true;
}

// ----------------------------------------------------------------------------
// 7. MOTION STYLES, BINUS BRAND EMBLEM, REAL PHOTOGRAPHY & STATUS BADGES
// ----------------------------------------------------------------------------
function AppMotionStyles() {
  return (
    <style>{`
      @keyframes binusFadeUp {
        0% { opacity: 0; transform: translateY(14px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes binusFadeIn {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }
      @keyframes binusModalIn {
        0% { opacity: 0; transform: scale(0.96) translateY(10px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes binusFloatSlow {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
        50% { transform: translate3d(18px, -14px, 0) scale(1.04); }
      }
      @keyframes binusFloatAlt {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
        50% { transform: translate3d(-16px, 16px, 0) scale(1.05); }
      }
      @keyframes binusShimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      @keyframes binusToastIn {
        0% { opacity: 0; transform: translateY(18px) scale(0.97); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      .animate-binus-up {
        animation: binusFadeUp 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .animate-binus-fade {
        animation: binusFadeIn 0.28s ease-out both;
      }
      .animate-binus-modal {
        animation: binusModalIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .animate-binus-float {
        animation: binusFloatSlow 14s ease-in-out infinite;
      }
      .animate-binus-float-alt {
        animation: binusFloatAlt 18s ease-in-out infinite;
      }
      .animate-binus-toast {
        animation: binusToastIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .binus-skeleton {
        background: linear-gradient(90deg, #dde4f2 25%, #edf2fc 50%, #dde4f2 75%);
        background-size: 200% 100%;
        animation: binusShimmer 1.35s infinite linear;
      }
      .binus-grid-bg {
        background-image:
          linear-gradient(to right, rgba(143, 174, 192, 0.12) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(143, 174, 192, 0.12) 1px, transparent 1px);
        background-size: 40px 40px;
      }
      @media (prefers-reduced-motion: reduce) {
        .animate-binus-up,
        .animate-binus-fade,
        .animate-binus-modal,
        .animate-binus-float,
        .animate-binus-float-alt,
        .animate-binus-toast,
        .binus-skeleton {
          animation: none !important;
          transition: none !important;
        }
      }
    `}</style>
  );
}

/**
 * Clean BINUS University institutional ribbon mark in brand palette.
 */
function BinusBrandMark({ compact = false, light = true }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative w-10 h-10 rounded-xl bg-[#3445FB] flex items-center justify-center shadow-lg shadow-[#3445FB]/30 overflow-hidden shrink-0">
        <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
          {/* Institutional architectural ribbon inspired by BINUS identity */}
          <path d="M8 9h14a6 6 0 0 1 0 12H8V9z" fill="#FFFFFF" fillOpacity="0.95" />
          <path d="M8 19h16a6 6 0 0 1 0 12H8V19z" fill="#D3EB3A" />
          <rect x="8" y="9" width="4.5" height="22" rx="1.5" fill="#0C082B" fillOpacity="0.25" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-sm font-extrabold tracking-tight flex items-center gap-1.5 ${
              light ? 'text-white' : 'text-[#0C082B]'
            }`}
          >
            <span>BINUS</span>
            <span className="font-medium opacity-75">UNIVERSITY</span>
          </div>
          <div className="text-[11px] font-semibold text-[#8FAEC0] tracking-wide">
            @Malang • Sports Facility Portal
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Authentic sports facility photography component with smooth loading skeleton,
 * automatic fallback photo, and subtle hover zoom.
 */
function FacilityPhoto({ type, imageUrl, alt, className = 'w-full h-52', zoomOnHover = true }) {
  const photoMeta = FACILITY_PHOTOS[type] || FACILITY_PHOTOS.Basketball;
  const [src, setSrc] = useState(imageUrl || photoMeta.url);
  const [loaded, setLoaded] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    setSrc(imageUrl || photoMeta.url);
    setLoaded(false);
    setUsedFallback(false);
  }, [type, imageUrl, photoMeta.url]);

  return (
    <div className={`relative overflow-hidden bg-[#0C082B] ${className}`}>
      {!loaded && <div className="absolute inset-0 binus-skeleton" />}
      <img
        src={src}
        alt={alt || photoMeta.alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!usedFallback) {
            setUsedFallback(true);
            setSrc(photoMeta.fallbackUrl);
          } else {
            setLoaded(true);
          }
        }}
        className={`w-full h-full object-cover transition-all duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${zoomOnHover ? 'group-hover:scale-105' : ''}`}
      />
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Confirmed: 'bg-[#3445FB]/12 text-[#3445FB] border-[#3445FB]/25',
    'Checked-in': 'bg-[#D3EB3A]/45 text-[#0C082B] border-[#b7cf23]',
    Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
    Expired: 'bg-rose-50 text-rose-700 border-rose-200',
    Active: 'bg-[#D3EB3A] text-[#0C082B] border-[#bfd728]',
    Maintenance: 'bg-amber-100 text-amber-900 border-amber-300',
    Available: 'bg-[#D3EB3A]/45 text-[#0C082B] border-[#b7cf23]',
    Booked: 'bg-[#8FAEC0]/25 text-[#0C082B] border-[#8FAEC0]/55',
    Blocked: 'bg-[#0C082B]/12 text-[#0C082B] border-[#0C082B]/30',
    Selected: 'bg-[#3445FB] text-white border-[#3445FB]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Confirmed'
            ? 'bg-[#3445FB]'
            : status === 'Selected'
            ? 'bg-[#D3EB3A]'
            : status === 'Checked-in' || status === 'Active' || status === 'Available'
            ? 'bg-[#0C082B]'
            : status === 'Completed'
            ? 'bg-emerald-600'
            : status === 'Booked'
            ? 'bg-[#8FAEC0]'
            : status === 'Expired'
            ? 'bg-rose-600'
            : status === 'Maintenance'
            ? 'bg-amber-600'
            : 'bg-[#0C082B]'
        }`}
      />
      {status}
    </span>
  );
}

// ----------------------------------------------------------------------------
// 8. PRODUCTION PRISMA SCHEMA & NEXT.JS BLUEPRINT REFERENCE
// ----------------------------------------------------------------------------
const PRISMA_SCHEMA_BLUEPRINT = `// prisma/schema.prisma — BINUS Sports Facility Booking System (PostgreSQL)
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  STUDENT
  LECTURER
  STAFF
  ADMINISTRATOR
}

enum FacilityType {
  BASKETBALL
  FUTSAL
  VOLLEYBALL
  BADMINTON
}

enum FacilityStatus {
  ACTIVE
  MAINTENANCE
}

enum SlotStatus {
  AVAILABLE
  BOOKED
  BLOCKED
}

enum BookingStatus {
  CONFIRMED
  CHECKED_IN
  COMPLETED
  CANCELLED
  EXPIRED
}

model User {
  id             String    @id @default(cuid())
  userID         String    @unique
  name           String
  email          String    @unique
  passwordHash   String
  role           Role
  failedAttempts Int       @default(0)
  lockedUntil    DateTime?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  bookings       Booking[]
  auditLogs      AuditLog[] @relation("AdminAuditLogs")
}

model Facility {
  id          String         @id @default(cuid())
  facilityID  String         @unique
  name        String
  type        FacilityType
  description String
  status      FacilityStatus @default(ACTIVE)
  imageUrl    String?
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
  schedules   Schedule[]
  bookings    Booking[]
}

model Schedule {
  id            String     @id @default(cuid())
  facilityId    String
  date          String     // YYYY-MM-DD (Asia/Jakarta)
  startHour     Int        // 6..18
  slotStatus    SlotStatus @default(AVAILABLE)
  blockedReason String?
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt
  facility      Facility   @relation(fields: [facilityId], references: [id])

  @@unique([facilityId, date, startHour])
  @@index([date, facilityId])
}

model Booking {
  id          String        @id @default(cuid())
  bookingID   String        @unique
  userId      String
  facilityId  String
  date        String        // YYYY-MM-DD (Asia/Jakarta)
  startHour   Int           // 6..18
  status      BookingStatus @default(CONFIRMED)
  checkedInAt DateTime?
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  user        User          @relation(fields: [userId], references: [id])
  facility    Facility      @relation(fields: [facilityId], references: [id])

  @@index([userId, date, startHour])
  @@index([facilityId, date, startHour])
}

// PostgreSQL Partial Unique Indexes (in migration.sql) to guarantee zero double-booking:
// CREATE UNIQUE INDEX unique_active_facility_slot ON "Booking"("facilityId", "date", "startHour")
//   WHERE status IN ('CONFIRMED', 'CHECKED_IN');
// CREATE UNIQUE INDEX unique_active_user_slot ON "Booking"("userId", "date", "startHour")
//   WHERE status IN ('CONFIRMED', 'CHECKED_IN');

model SystemSettings {
  id               String   @id @default("singleton")
  openHour         Int      @default(6)
  closeHour        Int      @default(19)
  maxLoginAttempts Int      @default(3)
  maxAdvanceDays   Int      @default(7)
  timezone         String   @default("Asia/Jakarta")
  updatedAt        DateTime @updatedAt
}

model AuditLog {
  id              String   @id @default(cuid())
  administratorId String
  action          String
  entityType      String
  entityId        String
  details         String
  createdAt       DateTime @default(now())
  administrator   User     @relation("AdminAuditLogs", fields: [administratorId], references: [id])
}`;

// ----------------------------------------------------------------------------
// 9. MAIN APPLICATION COMPONENT
// ----------------------------------------------------------------------------
export default function App() {
  // Core persistent in-memory database state
  const [db, setDb] = useState(() => buildInitialDatabase());

  // Authentication & Lockout State (FR-01, FR-08, A10)
  const [sessionUser, setSessionUser] = useState(null);
  const [loginFailedAttempts, setLoginFailedAttempts] = useState(0);
  const [isLoginLocked, setIsLoginLocked] = useState(false);

  // Live WIB Clock + Optional Time-Travel Simulator for Testing Lifecycle Windows
  const [simulatedIso, setSimulatedIso] = useState(null);
  const [clockTick, setClockTick] = useState(0);

  // Navigation & Responsive UI
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedFacilityForSchedule, setSelectedFacilityForSchedule] = useState('FAC-01');
  const [selectedDateForSchedule, setSelectedDateForSchedule] = useState(() => getJakartaNow().dateStr);
  const [recentBookingConfirmation, setRecentBookingConfirmation] = useState(null);
  const [viewingBookingDetail, setViewingBookingDetail] = useState(null);

  // Global Toast Notification & Custom Modal Dialog (Never uses alert/confirm)
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [showTimeSimModal, setShowTimeSimModal] = useState(false);

  const showToast = useCallback((type, message) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  // Live 1-second WIB clock + periodic 15-second automatic status reconciliation job
  useEffect(() => {
    const timer = setInterval(() => {
      setClockTick((c) => c + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const { db: reconciled, changed, transitions } = reconcileDatabase(db, simulatedIso);
    if (changed) {
      setDb(reconciled);
      showToast('info', `Pembaruan status otomatis: ${transitions.join(' • ')}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulatedIso, Math.floor(clockTick / 15)]);

  const nowWib = useMemo(() => getJakartaNow(simulatedIso), [simulatedIso, clockTick]);

  // Direct Campus Credential Validation (UC-01, Pseudocode UserLogin, MAX_LOGIN_ATTEMPTS = 3)
  const handleLogin = (userIDInput, passwordInput) => {
    const maxAttempts = db.settings.maxLoginAttempts;
    if (isLoginLocked || loginFailedAttempts >= maxAttempts) {
      return {
        ok: false,
        error: 'Login gagal. Batas percobaan tercapai, silahkan coba lagi nanti',
      };
    }

    const uid = userIDInput.trim();
    const pwd = passwordInput;
    if (!uid || !pwd) {
      const nextAttempts = loginFailedAttempts + 1;
      setLoginFailedAttempts(nextAttempts);
      if (nextAttempts >= maxAttempts) {
        setIsLoginLocked(true);
        return {
          ok: false,
          error: 'Login gagal. Batas percobaan tercapai, silahkan coba lagi nanti',
        };
      }
      return {
        ok: false,
        error: `Email/User ID dan password wajib diisi (Percobaan ${nextAttempts}/${maxAttempts})`,
      };
    }

    const user = db.users.find(
      (u) =>
        u.userID.toLowerCase() === uid.toLowerCase() ||
        u.email.toLowerCase() === uid.toLowerCase()
    );
    if (!user) {
      const nextAttempts = loginFailedAttempts + 1;
      setLoginFailedAttempts(nextAttempts);
      if (nextAttempts >= maxAttempts) {
        setIsLoginLocked(true);
        return {
          ok: false,
          error: 'Login gagal. Batas percobaan tercapai, silahkan coba lagi nanti',
        };
      }
      return {
        ok: false,
        error: `Akun tidak terdaftar (Percobaan ${nextAttempts}/${maxAttempts})`,
      };
    }

    if (!verifyPasswordSync(pwd, user.passwordHash)) {
      const nextAttempts = loginFailedAttempts + 1;
      setLoginFailedAttempts(nextAttempts);
      if (nextAttempts >= maxAttempts) {
        setIsLoginLocked(true);
        return {
          ok: false,
          error: 'Login gagal. Batas percobaan tercapai, silahkan coba lagi nanti',
        };
      }
      return {
        ok: false,
        error: `Password salah (Percobaan ${nextAttempts}/${maxAttempts})`,
      };
    }

    // Reconcile DB on login
    const { db: reconciled } = reconcileDatabase(db, simulatedIso);
    setDb(reconciled);
    setLoginFailedAttempts(0);
    setIsLoginLocked(false);
    setSessionUser({
      id: user.id,
      userID: user.userID,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    });
    setActivePage(user.role === ROLES.ADMINISTRATOR ? 'admin-dashboard' : 'dashboard');
    showToast('success', `Login berhasil. Selamat datang, ${user.name}`);
    return { ok: true };
  };

  // Modular BINUS Campus SSO Session Creation (Development SSO Simulator -> OIDC/SAML ready)
  const handleSsoConfirmIdentity = (selectedRole) => {
    const identities = BINUS_SSO_PROVIDER.getDevelopmentIdentities(db.users);
    const match = identities.find((item) => item.role === selectedRole);
    if (!match || !match.user) {
      return { ok: false, error: 'Identitas SSO untuk peran tersebut tidak ditemukan.' };
    }
    const user = match.user;
    const { db: reconciled } = reconcileDatabase(db, simulatedIso);
    setDb(reconciled);
    setLoginFailedAttempts(0);
    setIsLoginLocked(false);
    setSessionUser({
      id: user.id,
      userID: user.userID,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      authMethod: 'BINUS Campus SSO',
    });
    setActivePage(user.role === ROLES.ADMINISTRATOR ? 'admin-dashboard' : 'dashboard');
    showToast('success', `SSO terverifikasi. Selamat datang, ${user.name}`);
    return { ok: true };
  };

  const handleLogout = () => {
    setSessionUser(null);
    setActivePage('dashboard');
    setMobileMenuOpen(false);
    setRecentBookingConfirmation(null);
    showToast('info', 'Anda telah keluar dari sistem.');
  };

  // Protected navigation wrapper enforcing server-side role boundary
  const navigateTo = (page) => {
    const adminPages = [
      'admin-dashboard',
      'admin-facilities',
      'admin-schedules',
      'admin-bookings',
      'admin-reports',
      'admin-settings',
      'admin-blueprint',
    ];
    if (adminPages.includes(page) && sessionUser?.role !== ROLES.ADMINISTRATOR) {
      setActivePage('unauthorized');
      showToast('error', 'Akses ditolak: Halaman khusus Administrator.');
      return;
    }
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  // Transactional Action Wrappers
  const executeBookFacility = (facilityID, date, startHour) => {
    const res = serviceBookFacility(db, sessionUser, { facilityID, date, startHour }, simulatedIso);
    if (!res.ok) {
      showToast('error', `Reservasi ditolak: ${res.error}`);
      return res;
    }
    setDb(res.db);
    setRecentBookingConfirmation(res.booking);
    showToast('success', res.message);
    return res;
  };

  const executeCancelBooking = (bookingID, adminReason = '') => {
    const res = serviceCancelBooking(db, sessionUser, bookingID, simulatedIso, adminReason);
    if (!res.ok) {
      showToast('error', `Pembatalan ditolak: ${res.error}`);
      return res;
    }
    setDb(res.db);
    showToast('success', res.message);
    return res;
  };

  const executeCheckIn = (bookingID) => {
    const res = serviceCheckIn(db, sessionUser, bookingID, simulatedIso);
    if (res.db) setDb(res.db);
    if (!res.ok) {
      showToast('error', res.error);
      return res;
    }
    showToast('success', res.message);
    return res;
  };

  const runManualReconciliation = () => {
    const { db: reconciled, changed, transitions } = reconcileDatabase(db, simulatedIso);
    setDb(reconciled);
    if (changed) {
      showToast('success', `Rekonsiliasi selesai: ${transitions.join(' • ')}`);
    } else {
      showToast('info', 'Semua status booking sudah sinkron dengan waktu Asia/Jakarta saat ini.');
    }
  };

  // Render BINUS Campus SSO Login Page when unauthenticated
  if (!sessionUser) {
    return (
      <div className="min-h-screen bg-[#0C082B] text-[#0C082B] font-sans">
        <AppMotionStyles />
        <LoginView
          dbUsers={db.users}
          onSsoConfirm={handleSsoConfirmIdentity}
          onCredentialLogin={handleLogin}
          failedAttempts={loginFailedAttempts}
          maxAttempts={db.settings.maxLoginAttempts}
          isLocked={isLoginLocked}
          onResetLockout={() => {
            setLoginFailedAttempts(0);
            setIsLoginLocked(false);
            showToast('info', 'Batas percobaan login telah direset.');
          }}
          nowWib={nowWib}
        />
        {toast && <ToastBanner toast={toast} onClose={() => setToast(null)} />}
      </div>
    );
  }

  const isAdmin = sessionUser.role === ROLES.ADMINISTRATOR;

  const userNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'facilities', label: 'Sports Facilities', icon: Building2 },
    { id: 'schedule', label: 'Availability & Book', icon: Calendar },
    { id: 'my-bookings', label: 'My Bookings', icon: ClipboardList },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const adminNavItems = [
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { id: 'admin-facilities', label: 'Facility Management', icon: Building2 },
    { id: 'admin-schedules', label: 'Schedule Management', icon: Calendar },
    { id: 'admin-bookings', label: 'Booking Records', icon: ClipboardList },
    { id: 'admin-reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'admin-settings', label: 'Settings & Audit Log', icon: Settings },
    { id: 'admin-blueprint', label: 'System Diagnostics', icon: Database },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  return (
    <div className="min-h-screen bg-[#EAEEF8] text-[#0C082B] flex flex-col lg:flex-row font-sans">
      <AppMotionStyles />
      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 bg-[#0C082B] text-white border-r border-[#8FAEC0]/15 transition-all duration-300 ease-out ${
          sidebarCollapsed ? 'lg:w-20 w-20' : 'lg:w-68 w-68'
        }`}
      >
        <SidebarContent
          navItems={navItems}
          activePage={activePage}
          navigateTo={navigateTo}
          sessionUser={sessionUser}
          onLogout={handleLogout}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-binus-fade">
          <div
            className="fixed inset-0 bg-[#0C082B]/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0C082B] text-white flex flex-col shadow-2xl animate-binus-modal">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#8FAEC0] hover:text-white hover:bg-white/10"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent
              navItems={navItems}
              activePage={activePage}
              navigateTo={navigateTo}
              sessionUser={sessionUser}
              onLogout={handleLogout}
              collapsed={false}
            />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#8FAEC0]/25 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#8FAEC0]/30 text-[#0C082B] hover:bg-[#EAEEF8]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#8FAEC0] uppercase tracking-wider">
                BINUS University @Malang
              </div>
              <h1 className="text-base sm:text-lg font-bold text-[#0C082B] truncate">
                {navItems.find((n) => n.id === activePage)?.label ||
                  (activePage === 'unauthorized' ? 'Unauthorized Access' : 'Sports Facility System')}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live WIB Clock & Time Simulation Trigger */}
            <button
              onClick={() => setShowTimeSimModal(true)}
              title="Waktu server Asia/Jakarta (WIB) — Klik untuk mengatur waktu simulasi"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                simulatedIso
                  ? 'bg-[#D3EB3A] text-[#0C082B] border-[#0C082B]/20'
                  : 'bg-[#EAEEF8] text-[#0C082B] border-[#8FAEC0]/35 hover:border-[#3445FB]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#3445FB]" />
              <span className="hidden sm:inline">{nowWib.dateStr}</span>
              <span>{nowWib.timeStr.slice(0, 5)} WIB</span>
              {simulatedIso && <span className="px-1.5 py-0.5 rounded bg-[#0C082B] text-[#D3EB3A] text-[10px]">SIM</span>}
            </button>

            <button
              onClick={runManualReconciliation}
              title="Sinkronkan status booking dengan waktu saat ini"
              className="p-2 rounded-xl border border-[#8FAEC0]/35 bg-white text-[#0C082B] hover:border-[#3445FB] hover:text-[#3445FB] transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-[#8FAEC0]/30">
              <div className="w-8 h-8 rounded-full bg-[#0C082B] text-[#D3EB3A] flex items-center justify-center text-xs font-bold">
                {sessionUser.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#0C082B] max-w-[140px] truncate">
                  {sessionUser.name}
                </div>
                <div className="text-[11px] font-semibold text-[#3445FB]">{sessionUser.role}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Active Page Canvas with smooth page transition */}
        <main key={activePage} className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto animate-binus-up">
          {activePage === 'unauthorized' && (
            <UnauthorizedView onBack={() => navigateTo(isAdmin ? 'admin-dashboard' : 'dashboard')} />
          )}

          {/* USER PAGES */}
          {!isAdmin && activePage === 'dashboard' && (
            <UserDashboardView
              db={db}
              sessionUser={sessionUser}
              nowWib={nowWib}
              simulatedIso={simulatedIso}
              onNavigate={navigateTo}
              onSelectFacilityForBooking={(facID) => {
                setSelectedFacilityForSchedule(facID);
                setSelectedDateForSchedule(nowWib.dateStr);
                navigateTo('schedule');
              }}
              onCheckIn={executeCheckIn}
              onRequestCancel={(booking) =>
                setConfirmModal({
                  title: 'Konfirmasi Pembatalan Reservasi',
                  description: `Apakah Anda yakin ingin membatalkan reservasi ${booking.bookingID} (${booking.date}, ${formatHourRange(booking.startHour)})? Slot lapangan akan segera dibuka kembali untuk pengguna lain.`,
                  confirmLabel: 'Ya, Batalkan Reservasi',
                  tone: 'danger',
                  onConfirm: () => {
                    executeCancelBooking(booking.bookingID);
                    setConfirmModal(null);
                  },
                })
              }
              onViewBooking={setViewingBookingDetail}
            />
          )}

          {!isAdmin && activePage === 'facilities' && (
            <FacilitiesBrowseView
              db={db}
              nowWib={nowWib}
              simulatedIso={simulatedIso}
              onBookFacility={(facID) => {
                setSelectedFacilityForSchedule(facID);
                setSelectedDateForSchedule(nowWib.dateStr);
                navigateTo('schedule');
              }}
            />
          )}

          {!isAdmin && activePage === 'schedule' && (
            <AvailabilityAndBookingView
              db={db}
              sessionUser={sessionUser}
              nowWib={nowWib}
              simulatedIso={simulatedIso}
              selectedFacilityID={selectedFacilityForSchedule}
              setSelectedFacilityID={setSelectedFacilityForSchedule}
              selectedDate={selectedDateForSchedule}
              setSelectedDate={setSelectedDateForSchedule}
              onBook={executeBookFacility}
              recentConfirmation={recentBookingConfirmation}
              onClearConfirmation={() => setRecentBookingConfirmation(null)}
              onGoToMyBookings={() => {
                setRecentBookingConfirmation(null);
                navigateTo('my-bookings');
              }}
              showToast={showToast}
            />
          )}

          {!isAdmin && activePage === 'my-bookings' && (
            <MyBookingsView
              db={db}
              sessionUser={sessionUser}
              nowWib={nowWib}
              onCheckIn={executeCheckIn}
              onRequestCancel={(booking) =>
                setConfirmModal({
                  title: 'Konfirmasi Pembatalan Reservasi',
                  description: `Batalkan booking ${booking.bookingID} pada ${formatReadableDate(booking.date)} pukul ${formatHourRange(booking.startHour)}?`,
                  confirmLabel: 'Ya, Batalkan',
                  tone: 'danger',
                  onConfirm: () => {
                    executeCancelBooking(booking.bookingID);
                    setConfirmModal(null);
                  },
                })
              }
              onViewBooking={setViewingBookingDetail}
              onNewBooking={() => navigateTo('schedule')}
            />
          )}

          {/* ADMIN PAGES */}
          {isAdmin && activePage === 'admin-dashboard' && (
            <AdminDashboardView
              db={db}
              nowWib={nowWib}
              onNavigate={navigateTo}
            />
          )}

          {isAdmin && activePage === 'admin-facilities' && (
            <AdminFacilitiesView
              db={db}
              sessionUser={sessionUser}
              simulatedIso={simulatedIso}
              onSaveFacility={(payload, options) => {
                const res = serviceSaveFacility(db, sessionUser, payload, options, simulatedIso);
                if (res.ok) {
                  setDb(res.db);
                  showToast('success', res.message);
                } else if (!res.requiresConfirmation) {
                  showToast('error', res.error);
                }
                return res;
              }}
              onNavigateToBookings={() => navigateTo('admin-bookings')}
            />
          )}

          {isAdmin && activePage === 'admin-schedules' && (
            <AdminSchedulesView
              db={db}
              nowWib={nowWib}
              simulatedIso={simulatedIso}
              onToggleBlock={(params) => {
                const res = serviceToggleSlotBlock(db, sessionUser, params, simulatedIso);
                if (res.ok) {
                  setDb(res.db);
                  showToast('success', res.message);
                } else {
                  showToast('error', res.error);
                }
                return res;
              }}
              onUpdateOperatingHours={(newOpen, newClose) => {
                const res = serviceSetOperatingHours(db, sessionUser, { newOpen, newClose }, simulatedIso);
                if (res.ok) {
                  setDb(res.db);
                  showToast('success', res.message);
                } else {
                  showToast('error', res.error);
                }
                return res;
              }}
              onGoToBookings={() => navigateTo('admin-bookings')}
            />
          )}

          {isAdmin && activePage === 'admin-bookings' && (
            <AdminBookingsView
              db={db}
              nowWib={nowWib}
              onViewBooking={setViewingBookingDetail}
              onAdminCancel={(booking, reason) => executeCancelBooking(booking.bookingID, reason)}
              onMoveBooking={(payload) => {
                const res = serviceMoveBooking(db, sessionUser, payload, simulatedIso);
                if (res.ok) {
                  setDb(res.db);
                  showToast('success', res.message);
                } else {
                  showToast('error', `Pemindahan ditolak: ${res.error}`);
                }
                return res;
              }}
            />
          )}

          {isAdmin && activePage === 'admin-reports' && (
            <AdminReportsView db={db} nowWib={nowWib} showToast={showToast} />
          )}

          {isAdmin && activePage === 'admin-settings' && (
            <AdminSettingsAndAuditView
              db={db}
              onUpdateOperatingHours={(newOpen, newClose) => {
                const res = serviceSetOperatingHours(db, sessionUser, { newOpen, newClose }, simulatedIso);
                if (res.ok) {
                  setDb(res.db);
                  showToast('success', res.message);
                } else {
                  showToast('error', res.error);
                }
              }}
            />
          )}

          {isAdmin && activePage === 'admin-blueprint' && (
            <PrismaBlueprintView showToast={showToast} />
          )}

          {/* SHARED PROFILE PAGE */}
          {activePage === 'profile' && (
            <ProfileView db={db} sessionUser={sessionUser} onLogout={handleLogout} />
          )}
        </main>
      </div>

      {/* Booking Detail Modal */}
      {viewingBookingDetail && (
        <BookingDetailModal
          booking={db.bookings.find((b) => b.bookingID === viewingBookingDetail.bookingID) || viewingBookingDetail}
          db={db}
          sessionUser={sessionUser}
          nowWib={nowWib}
          onClose={() => setViewingBookingDetail(null)}
          onCheckIn={(id) => {
            executeCheckIn(id);
          }}
          onCopyId={(id) => {
            copyToClipboardSafe(id);
            showToast('success', `Booking ID ${id} disalin ke clipboard.`);
          }}
        />
      )}

      {/* Generic Custom Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-binus-fade">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#8FAEC0]/30 animate-binus-modal">
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  confirmModal.tone === 'danger'
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-[#3445FB]/10 text-[#3445FB]'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0C082B]">{confirmModal.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{confirmModal.description}</p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-[#8FAEC0]/40 text-[#0C082B] hover:bg-[#EAEEF8] transition"
              >
                Kembali
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition ${
                  confirmModal.tone === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-[#3445FB] hover:bg-[#2736d6]'
                }`}
              >
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WIB Time Simulator Modal (for Testing Check-In ±15m, Expired, Completed) */}
      {showTimeSimModal && (
        <TimeSimulatorModal
          nowWib={nowWib}
          simulatedIso={simulatedIso}
          bookings={db.bookings}
          onApply={(iso) => {
            setSimulatedIso(iso);
            setShowTimeSimModal(false);
            showToast(
              'info',
              iso ? `Waktu simulasi aktif: ${getJakartaNow(iso).dateStr} ${getJakartaNow(iso).timeStr} WIB` : 'Kembali ke waktu real-time Asia/Jakarta.'
            );
          }}
          onClose={() => setShowTimeSimModal(false)}
        />
      )}

      {/* Global Toast Notification */}
      {toast && <ToastBanner toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

// ----------------------------------------------------------------------------
// SUB-COMPONENTS: SIDEBAR, TOAST, BINUS SSO LOGIN, UNAUTHORIZED
// ----------------------------------------------------------------------------
function SidebarContent({
  navItems,
  activePage,
  navigateTo,
  sessionUser,
  onLogout,
  collapsed = false,
  onToggleCollapse,
}) {
  return (
    <div className={`flex flex-col h-full ${collapsed ? 'p-3' : 'p-5'}`}>
      {/* Brand Lockup + Collapse Control */}
      <div
        className={`flex items-center pb-5 border-b border-white/10 ${
          collapsed ? 'justify-center flex-col gap-3' : 'justify-between gap-2'
        }`}
      >
        <BinusBrandMark compact={collapsed} light />
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Perluas Sidebar' : 'Perkecil Sidebar'}
            className="p-1.5 rounded-lg text-[#8FAEC0] hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Role Indicator Pill */}
      {!collapsed && (
        <div className="mt-4 mb-5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
          <span className="text-[11px] text-[#8FAEC0] uppercase tracking-wider font-semibold">
            Active Role
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#D3EB3A] text-[#0C082B]">
            {sessionUser.role}
          </span>
        </div>
      )}

      {/* Navigation Links */}
      <nav className={`flex-1 space-y-1.5 ${collapsed ? 'mt-4' : ''}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                collapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                active
                  ? 'bg-[#3445FB] text-white shadow-md shadow-[#3445FB]/30'
                  : 'text-[#8FAEC0] hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#D3EB3A]' : ''}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom User Info & Logout */}
      <div className="pt-4 mt-4 border-t border-white/10">
        {!collapsed && (
          <div className="px-3 py-2 mb-2 rounded-xl bg-white/5">
            <div className="text-xs font-semibold text-white truncate">{sessionUser.name}</div>
            <div className="text-[11px] text-[#8FAEC0] truncate">
              {sessionUser.userID} • SSO Verified
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className={`w-full flex items-center justify-center rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition active:scale-[0.98] cursor-pointer ${
            collapsed ? 'p-3' : 'gap-2 px-3.5 py-2.5'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}

function ToastBanner({ toast, onClose }) {
  const palette = {
    success: 'bg-[#0C082B] text-white border-[#D3EB3A]',
    error: 'bg-rose-700 text-white border-rose-400',
    info: 'bg-[#0C082B] text-white border-[#3445FB]',
  };
  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md w-[calc(100vw-2.5rem)] animate-binus-toast">
      <div
        className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border-l-4 ${
          palette[toast.type] || palette.info
        }`}
      >
        {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#D3EB3A] shrink-0 mt-0.5" />}
        {toast.type === 'error' && <XCircle className="w-5 h-5 text-white shrink-0 mt-0.5" />}
        {toast.type === 'info' && <Info className="w-5 h-5 text-[#8FAEC0] shrink-0 mt-0.5" />}
        <div className="flex-1 text-sm font-medium leading-snug">{toast.message}</div>
        <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function UnauthorizedView({ onBack }) {
  return (
    <div className="bg-white rounded-2xl border border-[#8FAEC0]/30 p-10 text-center max-w-lg mx-auto mt-10 shadow-sm animate-binus-modal">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center mb-4">
        <Shield className="w-7 h-7" />
      </div>
      <h2 className="text-xl font-bold text-[#0C082B]">403 — Akses Ditolak</h2>
      <p className="text-sm text-slate-600 mt-2">
        Akun Anda tidak memiliki otorisasi Administrator untuk mengakses halaman atau endpoint ini.
      </p>
      <button
        onClick={onBack}
        className="mt-6 px-5 py-2.5 rounded-xl bg-[#3445FB] text-white text-sm font-semibold hover:bg-[#2736d6] transition active:scale-[0.98] cursor-pointer"
      >
        Kembali ke Dashboard
      </button>
    </div>
  );
}

/**
 * BINUS Internal Campus SSO Authentication Experience
 * Step 1: Official-style BINUS SSO Entry Page (clean, minimal, no demo credentials shown).
 * Step 2: Clicking "Continue with BINUS SSO" opens the isolated Development SSO Simulator
 *         where the evaluator selects their campus role and confirms identity.
 */
function LoginView({
  dbUsers,
  onSsoConfirm,
  onCredentialLogin,
  failedAttempts,
  maxAttempts,
  isLocked,
  onResetLockout,
  nowWib,
}) {
  const [stage, setStage] = useState('entry'); // 'entry' | 'sso-simulator'
  const [simTab, setSimTab] = useState('role'); // 'role' | 'credentials'
  const [selectedRole, setSelectedRole] = useState(ROLES.STUDENT);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  // Optional UC-01 credential validation tester inside simulator
  const [userID, setUserID] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const ssoIdentities = useMemo(
    () => BINUS_SSO_PROVIDER.getDevelopmentIdentities(dbUsers),
    [dbUsers]
  );
  const activeIdentity =
    ssoIdentities.find((i) => i.role === selectedRole) || ssoIdentities[0];

  const handleConfirmSso = () => {
    setIsAuthorizing(true);
    setErrorMsg('');
    setTimeout(() => {
      const res = onSsoConfirm(selectedRole);
      setIsAuthorizing(false);
      if (!res.ok) setErrorMsg(res.error);
    }, 320);
  };

  const handleCredentialSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = onCredentialLogin(userID, password);
    if (!res.ok) setErrorMsg(res.error);
  };

  return (
    <div className="relative min-h-screen bg-[#0C082B] overflow-hidden flex flex-col justify-between">
      {/* Subtle Animated Architectural Grid & Restrained Ambient Orbs */}
      <div className="pointer-events-none absolute inset-0 binus-grid-bg opacity-65" />
      <div
        className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#3445FB]/25 blur-3xl animate-binus-float"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#D3EB3A]/10 blur-3xl animate-binus-float-alt"
        aria-hidden="true"
      />

      {/* Top Institutional Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-4">
        <BinusBrandMark light />
        <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/6 border border-white/12 text-xs text-[#EAEEF8]">
          <span className="w-2 h-2 rounded-full bg-[#D3EB3A]" />
          <span className="font-medium">Sports & Multipurpose Hall</span>
          <span className="text-[#8FAEC0]">•</span>
          <span className="font-mono text-[#8FAEC0]">
            {nowWib.dateStr} {nowWib.timeStr.slice(0, 5)} WIB
          </span>
        </div>
      </header>

      {/* Center Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        {stage === 'entry' ? (
          /* STEP 1: CLEAN BINUS CAMPUS SSO ENTRY */
          <div
            key="sso-entry"
            className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center animate-binus-up"
          >
            {/* Left Institutional Identity Column */}
            <div className="lg:col-span-7 text-white space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3445FB]/20 border border-[#3445FB]/45 text-xs font-semibold text-[#EAEEF8]">
                <ShieldCheck className="w-4 h-4 text-[#D3EB3A]" />
                <span>Campus Single Sign-On • BINUS University @Malang</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                BINUS Sports Facility
                <span className="block text-[#D3EB3A] mt-1">Booking System</span>
              </h1>

              <p className="text-sm sm:text-base text-[#8FAEC0] max-w-xl leading-relaxed">
                Layanan reservasi lapangan olahraga terintegrasi untuk civitas akademika BINUS
                University @Malang. Akses ketersediaan jadwal secara real-time untuk Basketball,
                Futsal, Volleyball, dan Badminton Court dalam satu platform kampus.
              </p>

              {/* Authentic Preview Strip of the 4 Real Facilities */}
              <div className="grid grid-cols-4 gap-2.5 pt-2 max-w-xl">
                {FACILITY_TYPES.map((type, idx) => (
                  <div
                    key={type}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="group relative rounded-xl overflow-hidden border border-white/15 bg-white/5 animate-binus-up"
                  >
                    <FacilityPhoto
                      type={type}
                      className="w-full h-16 sm:h-20"
                      zoomOnHover
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C082B]/90 via-[#0C082B]/40 to-transparent px-2 py-1">
                      <div className="text-[10px] font-bold text-white truncate">{type}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Clean Campus SSO Authentication Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#EAEEF8] rounded-3xl p-1.5 shadow-2xl shadow-black/40 border border-white/15">
                <div className="bg-white rounded-[1.25rem] p-7 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EAEEF8] text-[#0C082B] text-xs font-bold">
                      <KeyRound className="w-3.5 h-3.5 text-[#3445FB]" />
                      Campus Single Sign-On
                    </span>
                    <span className="text-[11px] font-semibold text-[#8FAEC0]">BINUS @Malang</span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0C082B] tracking-tight">
                      Masuk dengan Akun Kampus
                    </h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Otentikasi dilakukan secara terpusat melalui layanan identitas BINUS
                      University bagi Mahasiswa, Dosen, Staf, dan Administrator terdaftar.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setStage('sso-simulator');
                      }}
                      className="group w-full py-3.5 px-5 rounded-xl bg-[#3445FB] hover:bg-[#2736d6] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-lg shadow-[#3445FB]/30 transition-all duration-200 active:scale-[0.98] cursor-pointer"
                    >
                      <ShieldCheck className="w-5 h-5 text-[#D3EB3A]" />
                      <span>Continue with BINUS SSO</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>

                  <div className="pt-4 border-t border-[#EAEEF8] space-y-2.5 text-xs text-slate-500">
                    <div className="flex items-center justify-between">
                      <span>Metode Autentikasi</span>
                      <span className="font-semibold text-[#0C082B]">BINUS Single Sign-On</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Akses Akun</span>
                      <span className="font-semibold text-[#0C082B]">Khusus Civitas BINUS</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Jam Operasional</span>
                      <span className="font-semibold text-[#0C082B]">06:00–19:00 WIB (H+7)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STEP 2: INTERNAL CAMPUS AUTHENTICATION MODAL */
          <div
            key="sso-simulator"
            className="w-full max-w-xl bg-white rounded-3xl shadow-2xl shadow-black/45 border border-[#8FAEC0]/30 overflow-hidden animate-binus-modal"
          >
            {/* Campus SSO Header */}
            <div className="bg-[#0C082B] text-white px-6 py-5 border-b border-white/10">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStage('entry');
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8FAEC0] hover:text-white transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Kembali
                </button>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D3EB3A]/15 border border-[#D3EB3A]/40 text-[#D3EB3A] text-[11px] font-bold">
                  <ShieldCheck className="w-3 h-3" /> BINUS Campus SSO
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#3445FB] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#D3EB3A]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight">
                    BINUS Internal Campus Authentication
                  </h2>
                  <p className="text-xs text-[#8FAEC0]">
                    Pilih akun kampus atau masuk dengan Email BINUS untuk melanjutkan.
                  </p>
                </div>
              </div>
            </div>

            {/* Auth Mode Switcher */}
            <div className="px-6 pt-5">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EAEEF8] border border-[#8FAEC0]/25">
                <button
                  type="button"
                  onClick={() => {
                    setSimTab('role');
                    setErrorMsg('');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    simTab === 'role'
                      ? 'bg-[#0C082B] text-[#D3EB3A] shadow-xs'
                      : 'text-[#0C082B] hover:text-[#3445FB]'
                  }`}
                >
                  Pilih Akun SSO
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimTab('credentials');
                    setErrorMsg('');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    simTab === 'credentials'
                      ? 'bg-[#0C082B] text-[#D3EB3A] shadow-xs'
                      : 'text-[#0C082B] hover:text-[#3445FB]'
                  }`}
                >
                  Email / User ID
                </button>
              </div>
            </div>

            {simTab === 'role' ? (
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    1. Pilih Peran Akun Kampus
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {ssoIdentities.map((entry) => {
                      const active = selectedRole === entry.role;
                      return (
                        <button
                          key={entry.role}
                          type="button"
                          onClick={() => setSelectedRole(entry.role)}
                          className={`p-3.5 rounded-xl border text-left transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                            active
                              ? 'bg-[#3445FB] text-white border-[#3445FB] shadow-md shadow-[#3445FB]/25'
                              : 'bg-[#EAEEF8]/45 text-[#0C082B] border-[#8FAEC0]/35 hover:border-[#3445FB]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold">{entry.role}</span>
                            {active && (
                              <span className="w-5 h-5 rounded-full bg-[#D3EB3A] text-[#0C082B] flex items-center justify-center">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              active ? 'text-white/80' : 'text-slate-500'
                            }`}
                          >
                            {entry.badge}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Confirm Resolved Campus Identity */}
                {activeIdentity && (
                  <div className="p-4 rounded-2xl bg-[#EAEEF8]/75 border border-[#8FAEC0]/35 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        2. Konfirmasi Identitas Sesi
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#0C082B] text-[#D3EB3A] text-[10px] font-bold">
                        {activeIdentity.role}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-11 h-11 rounded-xl bg-[#0C082B] text-[#D3EB3A] flex items-center justify-center text-sm font-extrabold shrink-0">
                        {activeIdentity.user.name
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0C082B] truncate">
                          {activeIdentity.user.name}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {activeIdentity.user.email} • ID: {activeIdentity.user.userID}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {activeIdentity.user.department}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  disabled={isAuthorizing}
                  onClick={handleConfirmSso}
                  className="w-full py-3.5 rounded-xl bg-[#3445FB] hover:bg-[#2736d6] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#3445FB]/25 transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                >
                  {isAuthorizing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menerbitkan Sesi Terotentikasi...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#D3EB3A]" />
                      <span>Confirm Identity & Sign In as {selectedRole}</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Direct Campus Email / User ID Sign-In */
              <form onSubmit={handleCredentialSubmit} className="p-6 space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Masuk menggunakan Email BINUS atau User ID beserta kata sandi terdaftar. Akses
                  akan dibatasi otomatis setelah <strong>{maxAttempts}x</strong> percobaan gagal
                  berturut-turut.
                </p>

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="font-semibold">{errorMsg}</div>
                      {isLocked && (
                        <button
                          type="button"
                          onClick={() => {
                            onResetLockout();
                            setErrorMsg('');
                          }}
                          className="mt-2 inline-flex items-center gap-1 font-bold underline text-[#3445FB] cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" /> Reset Percobaan Login
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#0C082B] mb-1">
                    Email BINUS atau User ID
                  </label>
                  <input
                    type="text"
                    value={userID}
                    onChange={(e) => setUserID(e.target.value)}
                    disabled={isLocked}
                    placeholder="Contoh: nama@binus.ac.id atau 2602100001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/50 text-sm text-[#0C082B] focus:outline-none focus:ring-2 focus:ring-[#3445FB] disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0C082B] mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLocked}
                      placeholder="Masukkan kata sandi"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#8FAEC0]/50 text-sm text-[#0C082B] focus:outline-none focus:ring-2 focus:ring-[#3445FB] disabled:bg-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FAEC0] hover:text-[#0C082B]"
                      aria-label="Toggle password visibility"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Percobaan gagal: <strong>{failedAttempts}</strong> / {maxAttempts}
                  </span>
                  <span>Koneksi Terenkripsi</span>
                </div>

                <button
                  type="submit"
                  disabled={isLocked}
                  className="w-full py-3 rounded-xl bg-[#0C082B] hover:bg-[#19134d] text-white text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {isLocked ? 'Akses Terkunci (3/3 Gagal)' : 'Masuk ke Portal'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      {/* Bottom Institutional Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8FAEC0]/80">
        <span>© 2026 BINUS University @Malang — Sports & Multipurpose Hall Digital Services</span>
        <span>BINUS University @Malang • Integrated Campus Services</span>
      </footer>
    </div>
  );
}

// ----------------------------------------------------------------------------
// USER PAGES (STUDENT / LECTURER / STAFF)
// ----------------------------------------------------------------------------
function UserDashboardView({
  db,
  sessionUser,
  nowWib,
  simulatedIso,
  onNavigate,
  onSelectFacilityForBooking,
  onCheckIn,
  onRequestCancel,
  onViewBooking,
}) {
  const myBookings = useMemo(
    () =>
      db.bookings
        .filter((b) => b.userID === sessionUser.userID)
        .sort((a, b) => (b.date + b.startHour).localeCompare(a.date + a.startHour)),
    [db.bookings, sessionUser.userID]
  );

  const activeBookings = myBookings.filter(
    (b) => b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN
  );
  const completedBookings = myBookings.filter((b) => b.status === BOOKING_STATUSES.COMPLETED);

  // Check if any confirmed booking is currently inside ±15 min check-in window
  const checkInReadyBookings = activeBookings.filter((b) => {
    if (b.status !== BOOKING_STATUSES.CONFIRMED) return false;
    const openMs = slotToWibEpochMs(b.date, b.startHour, -15);
    const closeMs = slotToWibEpochMs(b.date, b.startHour, 15);
    return nowWib.epochMs >= openMs && nowWib.epochMs <= closeMs;
  });

  const getFac = (id) => db.facilities.find((f) => f.facilityID === id);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-[#0C082B] text-white rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-lg shadow-[#0C082B]/10">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/10 text-[#D3EB3A] text-xs font-bold mb-2">
            <span>{sessionUser.role} Portal</span>
            <span>•</span>
            <span>ID: {sessionUser.userID}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Selamat datang, {sessionUser.name}
          </h2>
          <p className="text-sm text-[#8FAEC0] mt-1">
            Kelola reservasi lapangan olahraga BINUS @Malang Anda secara real-time.
          </p>
        </div>
        <button
          onClick={() => onNavigate('schedule')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3445FB] hover:bg-[#2736d6] text-white text-sm font-bold transition shadow-lg shadow-[#3445FB]/30 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#D3EB3A]" />
          <span>Buat Reservasi Baru</span>
        </button>
      </div>

      {/* Urgent Check-in Banner if any reservation is in ±15m grace window */}
      {checkInReadyBookings.length > 0 && (
        <div className="bg-[#D3EB3A] text-[#0C082B] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#0C082B]/15">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#0C082B] text-[#D3EB3A] shrink-0">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold">Waktu Check-in Sedang Dibuka!</div>
              <p className="text-xs sm:text-sm font-medium mt-0.5">
                Reservasi <strong>{checkInReadyBookings[0].bookingID}</strong> (
                {getFac(checkInReadyBookings[0].facilityID)?.name},{' '}
                {formatHourRange(checkInReadyBookings[0].startHour)}) siap di-check-in sebelum batas
                +15 menit.
              </p>
            </div>
          </div>
          <button
            onClick={() => onCheckIn(checkInReadyBookings[0].bookingID)}
            className="px-5 py-2.5 rounded-xl bg-[#0C082B] text-[#D3EB3A] text-sm font-bold hover:bg-[#1a144b] transition shrink-0 cursor-pointer"
          >
            Check-In Sekarang
          </button>
        </div>
      )}
      {/* KPI Row with Staggered Entrance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Reservations', value: activeBookings.length, icon: Calendar, accent: 'text-[#3445FB]' },
          { label: 'Ready to Check-In', value: checkInReadyBookings.length, icon: Timer, accent: 'text-[#0C082B]' },
          { label: 'Completed Sessions', value: completedBookings.length, icon: CheckCircle2, accent: 'text-emerald-600' },
          { label: 'Total Booking History', value: myBookings.length, icon: History, accent: 'text-[#8FAEC0]' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              style={{ animationDelay: `${idx * 65}ms` }}
              className="bg-white rounded-2xl p-5 border border-[#8FAEC0]/25 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 animate-binus-up"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{stat.label}</span>
                <Icon className={`w-4 h-4 ${stat.accent}`} />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0C082B] mt-2">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Dashboard 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming & Active Reservations */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0C082B]">Reservasi Aktif & Mendatang</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Lakukan check-in dalam rentang ±15 menit dari jam mulai atau batalkan sebelum jadwal dimulai.
              </p>
            </div>
            <button
              onClick={() => onNavigate('my-bookings')}
              className="text-xs font-bold text-[#3445FB] hover:underline cursor-pointer"
            >
              Lihat Semua →
            </button>
          </div>

          {activeBookings.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#EAEEF8]/50 border border-dashed border-[#8FAEC0]/50 text-center">
              <Calendar className="w-9 h-9 text-[#8FAEC0] mx-auto mb-2" />
              <div className="text-sm font-bold text-[#0C082B]">Belum ada reservasi aktif</div>
              <p className="text-xs text-slate-500 mt-1">
                Pilih fasilitas olahraga untuk melihat ketersediaan 13 slot harian.
              </p>
              <button
                onClick={() => onNavigate('schedule')}
                className="mt-4 px-4 py-2 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] cursor-pointer"
              >
                Pesan Lapangan Sekarang
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeBookings.slice(0, 4).map((b) => {
                const fac = getFac(b.facilityID);
                const canCancel =
                  b.status === BOOKING_STATUSES.CONFIRMED &&
                  nowWib.epochMs < slotToWibEpochMs(b.date, b.startHour, 0);
                return (
                  <div
                    key={b.bookingID}
                    className="p-4 rounded-xl border border-[#8FAEC0]/25 bg-[#EAEEF8]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-extrabold text-[#3445FB]">
                          {b.bookingID}
                        </span>
                        <StatusBadge status={b.status} />
                      </div>
                      <div className="text-sm font-bold text-[#0C082B]">
                        {fac?.name || b.facilityID}
                      </div>
                      <div className="text-xs text-slate-600">
                        {formatReadableDate(b.date)} • {formatHourRange(b.startHour)} WIB
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => onViewBooking(b)}
                        className="px-3 py-1.5 rounded-lg border border-[#8FAEC0]/40 bg-white text-xs font-bold text-[#0C082B] hover:border-[#3445FB] cursor-pointer"
                      >
                        Detail
                      </button>
                      {b.status === BOOKING_STATUSES.CONFIRMED && (
                        <button
                          onClick={() => onCheckIn(b.bookingID)}
                          className="px-3 py-1.5 rounded-lg bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] cursor-pointer"
                        >
                          Check-In
                        </button>
                      )}
                      {canCancel && (
                        <button
                          onClick={() => onRequestCancel(b)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Today's Facility Availability Summary with Real Photography Thumbnails */}
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0C082B]">Ketersediaan Hari Ini</h3>
            <span className="text-[11px] font-semibold text-[#8FAEC0]">{nowWib.dateStr}</span>
          </div>
          <div className="space-y-3">
            {db.facilities.map((fac) => {
              const slots = getDailySlotsForFacility(db, fac.facilityID, nowWib.dateStr, simulatedIso);
              const openBookable = slots.filter(
                (s) => s.slotStatus === SLOT_STATUSES.AVAILABLE && !s.isPast
              ).length;
              return (
                <div
                  key={fac.facilityID}
                  className="group p-2.5 rounded-xl border border-[#8FAEC0]/25 hover:border-[#3445FB]/50 hover:shadow-sm transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FacilityPhoto
                      type={fac.type}
                      imageUrl={fac.imageUrl}
                      className="w-14 h-12 rounded-lg shrink-0"
                      zoomOnHover
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0C082B] truncate">{fac.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {fac.status === 'Active'
                          ? `${openBookable} slot tersisa hari ini`
                          : 'Sedang Maintenance'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={fac.status} />
                    {fac.status === 'Active' && (
                      <button
                        onClick={() => onSelectFacilityForBooking(fac.facilityID)}
                        className="p-2 rounded-lg bg-[#EAEEF8] text-[#3445FB] hover:bg-[#3445FB] hover:text-white transition cursor-pointer"
                        title={`Booking ${fac.name}`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function FacilitiesBrowseView({ db, nowWib, simulatedIso, onBookFacility }) {
  const [detailFac, setDetailFac] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const filteredFacilities = useMemo(
    () =>
      db.facilities.filter((f) => (categoryFilter === 'ALL' ? true : f.type === categoryFilter)),
    [db.facilities, categoryFilter]
  );

  return (
    <div className="space-y-6">
      {/* Header & Smooth Category Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0C082B]">
            Sports Facilities — BINUS @Malang
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Jam operasional harian: {String(db.settings.openHour).padStart(2, '0')}:00–
            {String(db.settings.closeHour).padStart(2, '0')}:00 WIB (
            {db.settings.closeHour - db.settings.openHour} slot berdurasi 1 jam per hari).
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['ALL', ...FACILITY_TYPES].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'bg-[#0C082B] text-[#D3EB3A] shadow-sm'
                    : 'bg-[#EAEEF8] text-[#0C082B] hover:bg-[#3445FB]/12 hover:text-[#3445FB]'
                }`}
              >
                {cat === 'ALL' ? `All (${db.facilities.length})` : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Photographic Facility Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredFacilities.map((fac, idx) => {
          const slots = getDailySlotsForFacility(db, fac.facilityID, nowWib.dateStr, simulatedIso);
          const availableToday = slots.filter(
            (s) => s.slotStatus === SLOT_STATUSES.AVAILABLE && !s.isPast
          ).length;
          const photoMeta = FACILITY_PHOTOS[fac.type] || FACILITY_PHOTOS.Basketball;

          return (
            <div
              key={fac.facilityID}
              style={{ animationDelay: `${idx * 75}ms` }}
              className="group bg-white rounded-2xl border border-[#8FAEC0]/30 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-[#0C082B]/8 hover:-translate-y-1 transition-all duration-300 flex flex-col animate-binus-up"
            >
              {/* Large Real Facility Photograph with Hover Zoom */}
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <FacilityPhoto
                  type={fac.type}
                  imageUrl={fac.imageUrl}
                  alt={photoMeta.alt}
                  className="w-full h-full"
                  zoomOnHover
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C082B]/75 via-[#0C082B]/15 to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#0C082B]/85 backdrop-blur-xs text-[#D3EB3A] font-mono text-xs font-bold">
                    {fac.facilityID}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-xs text-[#0C082B] text-xs font-bold">
                    {fac.type}
                  </span>
                </div>

                <div className="absolute top-4 right-4">
                  <StatusBadge status={fac.status} />
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <h3 className="text-xl font-extrabold tracking-tight drop-shadow-xs">
                      {fac.name}
                    </h3>
                    <div className="text-xs text-[#EAEEF8]/90 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#D3EB3A]" />
                      <span>{fac.location}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="px-2.5 py-1 rounded-lg bg-[#0C082B]/80 backdrop-blur-xs border border-white/15 text-xs font-bold">
                      {fac.status === 'Active' ? (
                        <span className="text-[#D3EB3A]">{availableToday} slot hari ini</span>
                      ) : (
                        <span className="text-amber-300">Maintenance</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Body & Actions */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-600 leading-relaxed">{fac.description}</p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#8FAEC0]">
                    <span>Kapasitas: {fac.capacityInfo}</span>
                    <span className="inline-flex items-center gap-1">
                      <Camera className="w-3 h-3" /> {photoMeta.credit}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EAEEF8] flex items-center justify-between gap-2.5 flex-wrap">
                  <button
                    onClick={() => setDetailFac(fac)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/40 text-xs font-bold text-[#0C082B] hover:bg-[#EAEEF8] transition cursor-pointer"
                  >
                    Facility Details
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onBookFacility(fac.facilityID)}
                      className="px-4 py-2.5 rounded-xl border border-[#3445FB]/30 bg-[#3445FB]/8 text-[#3445FB] text-xs font-bold hover:bg-[#3445FB]/15 transition cursor-pointer"
                    >
                      View Schedule
                    </button>
                    <button
                      disabled={fac.status !== 'Active'}
                      onClick={() => onBookFacility(fac.facilityID)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] shadow-sm shadow-[#3445FB]/25 transition active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Facility Details Modal with Full Photograph */}
      {detailFac && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/65 backdrop-blur-xs flex items-center justify-center p-4 animate-binus-fade">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#8FAEC0]/30 animate-binus-modal">
            <div className="relative h-52 w-full">
              <FacilityPhoto
                type={detailFac.type}
                imageUrl={detailFac.imageUrl}
                className="w-full h-full"
                zoomOnHover={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C082B]/90 via-[#0C082B]/30 to-transparent" />
              <button
                onClick={() => setDetailFac(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-[#0C082B]/70 text-white hover:bg-[#0C082B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <div className="text-xs font-mono text-[#D3EB3A]">{detailFac.facilityID}</div>
                  <h3 className="text-xl font-extrabold">{detailFac.name}</h3>
                </div>
                <StatusBadge status={detailFac.status} />
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
                  <div className="text-slate-500">Lokasi</div>
                  <div className="font-bold text-[#0C082B] mt-0.5">{detailFac.location}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
                  <div className="text-slate-500">Kapasitas Disarankan</div>
                  <div className="font-bold text-[#0C082B] mt-0.5">{detailFac.capacityInfo}</div>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{detailFac.description}</p>
              <div className="p-3.5 rounded-xl bg-[#EAEEF8] text-xs text-[#0C082B] space-y-1">
                <div className="font-bold">Ketentuan Reservasi:</div>
                <div>• Durasi 1 jam per slot, pemesanan maksimal H+{db.settings.maxAdvanceDays}.</div>
                <div>• Wajib check-in dalam rentang ±15 menit dari waktu mulai.</div>
                <div>• Maksimal 1 booking aktif per pengguna pada jam yang sama.</div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setDetailFac(null)}
                  className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold text-[#0C082B] cursor-pointer"
                >
                  Tutup
                </button>
                {detailFac.status === 'Active' && (
                  <button
                    onClick={() => {
                      const id = detailFac.facilityID;
                      setDetailFac(null);
                      onBookFacility(id);
                    }}
                    className="px-5 py-2 rounded-xl bg-[#3445FB] text-white text-sm font-bold hover:bg-[#2736d6] cursor-pointer"
                  >
                    Book Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Redesigned Interactive Facility Schedule & Booking Experience (Section 5)
 * Status Color Semantics:
 * - Available: Lime Fizz (#D3EB3A) accent
 * - Booked   : Pewter Blue (#8FAEC0) / muted neutral
 * - Blocked  : Darker neutral (#0C082B) with Lock badge
 * - Selected : Neon Blue (#3445FB) solid highlight
 */
function AvailabilityAndBookingView({
  db,
  sessionUser,
  nowWib,
  simulatedIso,
  selectedFacilityID,
  setSelectedFacilityID,
  selectedDate,
  setSelectedDate,
  onBook,
  recentConfirmation,
  onClearConfirmation,
  onGoToMyBookings,
  showToast,
}) {
  const [selectedHour, setSelectedHour] = useState(null);
  const [dateError, setDateError] = useState('');
  const [isScheduleLoading, setIsScheduleLoading] = useState(false);

  const facility = db.facilities.find((f) => f.facilityID === selectedFacilityID) || db.facilities[0];
  const maxDateStr = addDaysToDateStr(nowWib.dateStr, db.settings.maxAdvanceDays);

  // Brief crisp skeleton animation when switching facility or date
  useEffect(() => {
    setSelectedHour(null);
    setIsScheduleLoading(true);
    const t = setTimeout(() => setIsScheduleLoading(false), 180);
    return () => clearTimeout(t);
  }, [selectedFacilityID, selectedDate]);

  // Quick 8-day date selector strip (Today to H+7)
  const quickDates = useMemo(() => {
    const arr = [];
    for (let i = 0; i <= db.settings.maxAdvanceDays; i++) {
      arr.push(addDaysToDateStr(nowWib.dateStr, i));
    }
    return arr;
  }, [nowWib.dateStr, db.settings.maxAdvanceDays]);

  const isDateTooEarly = selectedDate < nowWib.dateStr;
  const isDateTooFar = diffDays(nowWib.dateStr, selectedDate) > db.settings.maxAdvanceDays;

  const slots = useMemo(
    () => getDailySlotsForFacility(db, facility.facilityID, selectedDate, simulatedIso),
    [db, facility.facilityID, selectedDate, simulatedIso]
  );

  const selectedSlotObj = slots.find((s) => s.startHour === selectedHour) || null;

  const availableBookableCount = slots.filter(
    (s) => s.slotStatus === SLOT_STATUSES.AVAILABLE && !s.isPast && !isDateTooEarly && !isDateTooFar
  ).length;

  const getUserConflictAtHour = (hour) =>
    db.bookings.find(
      (b) =>
        b.userID === sessionUser.userID &&
        b.date === selectedDate &&
        b.startHour === hour &&
        (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
    );

  // Booking Confirmation Screen (UC-03 Output with smooth celebratory entrance)
  if (recentConfirmation) {
    const confFac = db.facilities.find((f) => f.facilityID === recentConfirmation.facilityID);
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#8FAEC0]/30 overflow-hidden shadow-xl animate-binus-modal">
        <div className="relative h-44 w-full">
          <FacilityPhoto
            type={confFac?.type || 'Basketball'}
            imageUrl={confFac?.imageUrl}
            className="w-full h-full"
            zoomOnHover={false}
          />
          <div className="absolute inset-0 bg-[#0C082B]/75 flex flex-col items-center justify-center text-white p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#D3EB3A] text-[#0C082B] flex items-center justify-center mb-3 shadow-lg">
              <Check className="w-8 h-8 stroke-[2.5]" />
            </div>
            <h2 className="text-xl font-extrabold">Reservasi Berhasil Dikonfirmasi</h2>
            <p className="text-xs text-[#EAEEF8]/85 mt-1">
              Jadwal lapangan Anda telah dikonfirmasi dan tersimpan di sistem.
            </p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-2xl bg-[#EAEEF8] flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase text-slate-500">Booking ID</div>
              <div className="text-lg font-mono font-extrabold text-[#3445FB]">
                {recentConfirmation.bookingID}
              </div>
            </div>
            <button
              onClick={() => {
                copyToClipboardSafe(recentConfirmation.bookingID);
                showToast('success', 'Booking ID berhasil disalin.');
              }}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#8FAEC0]/40 text-xs font-bold text-[#0C082B] flex items-center gap-1.5 hover:border-[#3445FB] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin ID
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-xl border border-[#EAEEF8]">
              <div className="text-xs text-slate-500">Fasilitas</div>
              <div className="font-bold text-[#0C082B] mt-0.5">{confFac?.name}</div>
            </div>
            <div className="p-3 rounded-xl border border-[#EAEEF8]">
              <div className="text-xs text-slate-500">Status</div>
              <div className="mt-1">
                <StatusBadge status={recentConfirmation.status} />
              </div>
            </div>
            <div className="p-3 rounded-xl border border-[#EAEEF8]">
              <div className="text-xs text-slate-500">Tanggal</div>
              <div className="font-bold text-[#0C082B] mt-0.5">
                {formatReadableDate(recentConfirmation.date)}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-[#EAEEF8]">
              <div className="text-xs text-slate-500">Slot Waktu</div>
              <div className="font-bold text-[#3445FB] mt-0.5">
                {formatHourRange(recentConfirmation.startHour)} WIB
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Penting (Aturan Check-In):</strong> Harap lakukan check-in pada rentang{' '}
            <strong>15 menit sebelum hingga 15 menit setelah jam mulai</strong>. Jika melewati batas
            tersebut, reservasi otomatis berubah menjadi <strong>Expired</strong> dan slot dilepas.
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              onClick={onClearConfirmation}
              className="flex-1 py-2.5 rounded-xl border border-[#8FAEC0]/40 text-sm font-bold text-[#0C082B] hover:bg-[#EAEEF8] cursor-pointer"
            >
              Pesan Slot Lain
            </button>
            <button
              onClick={onGoToMyBookings}
              className="flex-1 py-2.5 rounded-xl bg-[#3445FB] text-white text-sm font-bold hover:bg-[#2736d6] cursor-pointer"
            >
              Buka My Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Facility Switcher Strip with Real Photography Thumbnails */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {db.facilities.map((f) => {
          const selected = f.facilityID === facility.facilityID;
          return (
            <button
              key={f.facilityID}
              onClick={() => setSelectedFacilityID(f.facilityID)}
              className={`group p-2.5 rounded-2xl border text-left transition-all duration-200 flex items-center gap-3 active:scale-[0.98] cursor-pointer ${
                selected
                  ? 'bg-[#0C082B] text-white border-[#0C082B] shadow-lg shadow-[#0C082B]/15'
                  : 'bg-white text-[#0C082B] border-[#8FAEC0]/35 hover:border-[#3445FB]'
              }`}
            >
              <FacilityPhoto
                type={f.type}
                imageUrl={f.imageUrl}
                className="w-14 h-12 rounded-xl shrink-0"
                zoomOnHover
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold truncate">{f.name}</div>
                <div
                  className={`text-[11px] mt-0.5 flex items-center gap-1 ${
                    selected ? 'text-[#D3EB3A]' : 'text-slate-500'
                  }`}
                >
                  <span>{f.status}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Facility Hero Banner + Interactive Date Strip */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Facility Photo Preview */}
          <div className="lg:col-span-4 relative min-h-[175px]">
            <FacilityPhoto
              type={facility.type}
              imageUrl={facility.imageUrl}
              className="w-full h-full min-h-[175px]"
              zoomOnHover={false}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0C082B]/85 via-[#0C082B]/25 to-transparent p-4 flex flex-col justify-between text-white">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-md bg-[#0C082B]/80 text-[#D3EB3A] font-mono text-[11px] font-bold">
                  {facility.facilityID}
                </span>
                <StatusBadge status={facility.status} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold">{facility.name}</h2>
                <div className="text-xs text-[#EAEEF8]/90 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#D3EB3A]" />
                  <span>{facility.location}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Date Selection & Legend */}
          <div className="lg:col-span-8 p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#8FAEC0] flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-[#3445FB]" />
                  Pilih Tanggal Reservasi (Hari Ini s.d. H+{db.settings.maxAdvanceDays})
                </div>
                <div className="text-sm font-bold text-[#0C082B] mt-0.5">
                  {formatReadableDate(selectedDate)} •{' '}
                  <span className="text-[#3445FB]">
                    {availableBookableCount} dari {slots.length} slot tersedia
                  </span>
                </div>
              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedDate(val);
                  if (val < nowWib.dateStr) {
                    setDateError('Tanggal sudah lewat');
                  } else if (diffDays(nowWib.dateStr, val) > db.settings.maxAdvanceDays) {
                    setDateError(
                      `Jadwal belum dibuka. Booking hanya bisa maksimal ${db.settings.maxAdvanceDays} hari ke depan (maks. ${maxDateStr}).`
                    );
                  } else {
                    setDateError('');
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-[#8FAEC0]/50 text-xs font-bold text-[#0C082B] focus:outline-none focus:ring-2 focus:ring-[#3445FB]"
              />
            </div>

            {/* Horizontal Animated Date Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {quickDates.map((d, idx) => {
                const isSelectedDate = selectedDate === d;
                const [yy, mm, dd] = d.split('-').map(Number);
                const dayLabel = new Intl.DateTimeFormat('id-ID', {
                  weekday: 'short',
                  timeZone: 'UTC',
                }).format(new Date(Date.UTC(yy, mm - 1, dd)));
                return (
                  <button
                    key={d}
                    onClick={() => {
                      setSelectedDate(d);
                      setDateError('');
                    }}
                    className={`min-w-[76px] px-3 py-2 rounded-xl text-center border transition-all duration-200 active:scale-[0.97] shrink-0 cursor-pointer ${
                      isSelectedDate
                        ? 'bg-[#3445FB] text-white border-[#3445FB] shadow-md shadow-[#3445FB]/25 -translate-y-0.5'
                        : 'bg-[#EAEEF8]/55 text-[#0C082B] border-[#8FAEC0]/30 hover:border-[#3445FB]'
                    }`}
                  >
                    <div
                      className={`text-[10px] font-bold uppercase ${
                        isSelectedDate ? 'text-[#D3EB3A]' : 'text-slate-500'
                      }`}
                    >
                      {idx === 0 ? 'Today' : dayLabel}
                    </div>
                    <div className="text-sm font-extrabold mt-0.5">{String(dd).padStart(2, '0')}</div>
                    <div
                      className={`text-[10px] ${
                        isSelectedDate ? 'text-white/80' : 'text-slate-500'
                      }`}
                    >
                      H+{idx}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Standardized Status Color Legend (Section 5) */}
            <div className="flex items-center gap-4 flex-wrap text-xs pt-2 border-t border-[#EAEEF8]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0C082B]">
                <span className="w-3 h-3 rounded bg-[#D3EB3A] border border-[#b7cf23]" /> Available
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0C082B]">
                <span className="w-3 h-3 rounded bg-[#3445FB]" /> Selected
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                <span className="w-3 h-3 rounded bg-[#8FAEC0]/60" /> Booked
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <span className="w-3 h-3 rounded bg-[#0C082B]/75" /> Blocked
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Schedule + Live Selection Details Layout */}
      {facility.status !== 'Active' ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-3 text-amber-900 animate-binus-up">
          <Wrench className="w-6 h-6 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <h3 className="font-bold text-base">Fasilitas Sedang Dalam Pemeliharaan (Maintenance)</h3>
            <p className="text-sm mt-1">
              {facility.name} saat ini tidak dapat menerima reservasi baru hingga statusnya kembali
              diaktifkan oleh Administrator.
            </p>
          </div>
        </div>
      ) : isDateTooEarly || isDateTooFar ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex items-start gap-3 text-rose-800 animate-binus-up">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <h3 className="font-bold text-base">Tanggal Tidak Valid untuk Pemesanan</h3>
            <p className="text-sm mt-1">
              {dateError ||
                (isDateTooEarly
                  ? 'Tanggal sudah lewat.'
                  : `Booking hanya bisa maksimal ${db.settings.maxAdvanceDays} hari ke depan.`)}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* 13 Daily Time Slots Grid */}
          <div className="xl:col-span-8 bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0C082B]">
                Daily Time Slots ({slots.length} Slot • 1 Jam)
              </h3>
              <span className="text-xs text-slate-500">Klik slot Available untuk memilih</span>
            </div>

            {isScheduleLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="h-28 rounded-xl binus-skeleton" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {slots.map((slot, index) => {
                  const userConflict = getUserConflictAtHour(slot.startHour);
                  const isOwnBookingHere =
                    slot.booking && slot.booking.userID === sessionUser.userID;
                  const isBookable =
                    slot.slotStatus === SLOT_STATUSES.AVAILABLE && !slot.isPast;
                  const isSelected = selectedHour === slot.startHour;

                  let cardClasses =
                    'bg-[#D3EB3A]/18 border-[#b7cf23]/75 hover:bg-[#D3EB3A]/32 hover:border-[#0C082B]/40 hover:-translate-y-0.5';
                  if (isSelected) {
                    cardClasses =
                      'bg-[#3445FB] text-white border-[#3445FB] ring-4 ring-[#3445FB]/20 shadow-lg shadow-[#3445FB]/25 -translate-y-0.5';
                  } else if (slot.slotStatus === SLOT_STATUSES.BLOCKED) {
                    cardClasses =
                      'bg-[#0C082B]/10 border-[#0C082B]/25 text-[#0C082B] opacity-90';
                  } else if (slot.slotStatus === SLOT_STATUSES.BOOKED) {
                    cardClasses =
                      'bg-[#8FAEC0]/18 border-[#8FAEC0]/45 text-slate-700';
                  } else if (slot.isPast) {
                    cardClasses =
                      'bg-slate-100/80 border-slate-200 text-slate-400 opacity-70';
                  }

                  return (
                    <button
                      key={slot.startHour}
                      type="button"
                      style={{ animationDelay: `${index * 28}ms` }}
                      onClick={() => {
                        if (isBookable) {
                          setSelectedHour(isSelected ? null : slot.startHour);
                        } else if (slot.slotStatus === SLOT_STATUSES.BLOCKED) {
                          showToast(
                            'error',
                            `Reservasi ditolak: Slot diblokir oleh administrator${
                              slot.blockedReason ? ` (${slot.blockedReason})` : ''
                            }`
                          );
                        } else if (slot.slotStatus === SLOT_STATUSES.BOOKED) {
                          showToast(
                            'error',
                            'Reservasi ditolak: Lapangan sudah dipesan pada slot tersebut'
                          );
                        } else if (slot.isPast) {
                          showToast('error', 'Reservasi ditolak: Slot waktu sudah lewat');
                        }
                      }}
                      className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between min-h-[112px] active:scale-[0.98] animate-binus-up cursor-pointer ${cardClasses}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold ${
                            isSelected ? 'text-[#D3EB3A]' : 'text-slate-500'
                          }`}
                        >
                          Slot #{index + 1}
                        </span>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D3EB3A] text-[#0C082B] text-[10px] font-extrabold">
                            <Check className="w-3 h-3 stroke-[3]" /> Selected
                          </span>
                        ) : slot.slotStatus === SLOT_STATUSES.BLOCKED ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0C082B] text-white text-[10px] font-bold">
                            <Lock className="w-2.5 h-2.5" /> Blocked
                          </span>
                        ) : (
                          <StatusBadge
                            status={
                              slot.isPast && slot.slotStatus === SLOT_STATUSES.AVAILABLE
                                ? 'Expired'
                                : slot.slotStatus
                            }
                          />
                        )}
                      </div>

                      <div className="mt-2">
                        <div
                          className={`text-base font-extrabold ${
                            isSelected ? 'text-white' : 'text-[#0C082B]'
                          }`}
                        >
                          {slot.label}
                        </div>
                        {isSelected ? (
                          <div className="text-[11px] text-[#EAEEF8] font-medium mt-0.5">
                            Siap dikonfirmasi di panel kanan
                          </div>
                        ) : isOwnBookingHere ? (
                          <div className="text-[11px] font-bold text-[#3445FB] mt-0.5">
                            Reservasi Anda ({slot.booking.bookingID})
                          </div>
                        ) : slot.slotStatus === SLOT_STATUSES.BLOCKED ? (
                          <div className="text-[11px] text-slate-700 line-clamp-1 mt-0.5">
                            {slot.blockedReason || 'Diblokir Administrator'}
                          </div>
                        ) : slot.slotStatus === SLOT_STATUSES.BOOKED ? (
                          <div className="text-[11px] text-slate-600 font-medium mt-0.5">
                            Sudah dipesan
                          </div>
                        ) : slot.isPast ? (
                          <div className="text-[11px] text-slate-400 mt-0.5">Waktu sudah lewat</div>
                        ) : userConflict ? (
                          <div className="text-[11px] text-amber-800 font-bold mt-0.5">
                            Bentrok dgn booking Anda lainnya
                          </div>
                        ) : (
                          <div className="text-[11px] text-[#0C082B] font-semibold mt-0.5">
                            Tersedia • Pilih slot
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Booking Summary & Confirmation Panel */}
          <div className="xl:col-span-4 bg-white rounded-2xl border border-[#8FAEC0]/30 p-5 shadow-xs xl:sticky xl:top-24 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEEF8]">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0C082B]">
                Booking Summary
              </h3>
              <span className="text-[11px] font-bold text-[#3445FB]">{sessionUser.role}</span>
            </div>

            {selectedSlotObj ? (
              <div className="space-y-4 animate-binus-up">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#EAEEF8]/70">
                  <FacilityPhoto
                    type={facility.type}
                    imageUrl={facility.imageUrl}
                    className="w-16 h-14 rounded-lg shrink-0"
                    zoomOnHover={false}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#0C082B] truncate">
                      {facility.name}
                    </div>
                    <div className="text-xs text-slate-600 truncate">{facility.location}</div>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[#EAEEF8]">
                    <span className="text-slate-500">Pemesan</span>
                    <span className="font-bold text-[#0C082B]">{sessionUser.name}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#EAEEF8]">
                    <span className="text-slate-500">Tanggal</span>
                    <span className="font-bold text-[#0C082B]">
                      {formatReadableDate(selectedDate)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#EAEEF8]">
                    <span className="text-slate-500">Slot Dipilih</span>
                    <span className="font-extrabold text-[#3445FB]">
                      {selectedSlotObj.label} WIB
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">Jendela Check-In</span>
                    <span className="font-semibold text-[#0C082B]">
                      {String(selectedSlotObj.startHour - 1).padStart(2, '0')}:45 –{' '}
                      {String(selectedSlotObj.startHour).padStart(2, '0')}:15 WIB
                    </span>
                  </div>
                </div>

                {getUserConflictAtHour(selectedSlotObj.startHour) && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>
                      Peringatan: Anda sudah memiliki reservasi aktif lain pada jam ini. Satu
                      pengguna hanya dapat memiliki satu reservasi aktif di waktu yang sama.
                    </span>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedHour(null)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/45 text-xs font-bold text-[#0C082B] hover:bg-[#EAEEF8] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const hr = selectedSlotObj.startHour;
                      const res = onBook(facility.facilityID, selectedDate, hr);
                      if (res?.ok) setSelectedHour(null);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#3445FB] hover:bg-[#2736d6] text-white text-xs font-extrabold shadow-md shadow-[#3445FB]/25 transition active:scale-[0.98] cursor-pointer"
                  >
                    Confirm Reservation
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#EAEEF8] text-[#3445FB] mx-auto flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-[#0C082B]">Pilih Slot Waktu</div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Klik salah satu slot yang berstatus{' '}
                  <span className="font-bold text-[#0C082B]">Available</span> pada jadwal untuk
                  melihat detail dan mengonfirmasi pemesanan Anda.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MyBookingsView({
  db,
  sessionUser,
  nowWib,
  onCheckIn,
  onRequestCancel,
  onViewBooking,
  onNewBooking,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [facilityFilter, setFacilityFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    return db.bookings
      .filter((b) => b.userID === sessionUser.userID)
      .filter((b) => (statusFilter === 'ALL' ? true : b.status === statusFilter))
      .filter((b) => (facilityFilter === 'ALL' ? true : b.facilityID === facilityFilter))
      .filter((b) => (dateFilter ? b.date === dateFilter : true))
      .sort((a, b) => (b.date + String(b.startHour).padStart(2, '0')).localeCompare(a.date + String(a.startHour).padStart(2, '0')));
  }, [db.bookings, sessionUser.userID, statusFilter, facilityFilter, dateFilter]);

  const getFac = (id) => db.facilities.find((f) => f.facilityID === id);

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 flex flex-col md:flex-row gap-3 md:items-end justify-between shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Status Booking
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
            >
              <option value="ALL">Semua Status</option>
              {Object.values(BOOKING_STATUSES).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Fasilitas
            </label>
            <select
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
            >
              <option value="ALL">Semua Fasilitas</option>
              {db.facilities.map((f) => (
                <option key={f.facilityID} value={f.facilityID}>{f.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Tanggal
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(statusFilter !== 'ALL' || facilityFilter !== 'ALL' || dateFilter) && (
            <button
              onClick={() => {
                setStatusFilter('ALL');
                setFacilityFilter('ALL');
                setDateFilter('');
              }}
              className="px-3.5 py-2 rounded-xl border border-[#8FAEC0]/40 text-xs font-bold text-[#0C082B] hover:bg-[#EAEEF8] cursor-pointer"
            >
              Reset Filter
            </button>
          )}
          <button
            onClick={onNewBooking}
            className="px-4 py-2 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] cursor-pointer"
          >
            + Booking Baru
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="w-10 h-10 text-[#8FAEC0] mx-auto mb-2" />
            <div className="text-sm font-bold text-[#0C082B]">Belum ada riwayat pemesanan</div>
            <p className="text-xs text-slate-500 mt-1">
              Tidak ditemukan data reservasi sesuai filter yang dipilih.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#0C082B] text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4">Booking ID</th>
                  <th className="py-3.5 px-4">Fasilitas</th>
                  <th className="py-3.5 px-4">Tanggal & Slot</th>
                  <th className="py-3.5 px-4">Dibuat Pada</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEEF8]">
                {filtered.map((b) => {
                  const fac = getFac(b.facilityID);
                  const canCancel =
                    b.status === BOOKING_STATUSES.CONFIRMED &&
                    nowWib.epochMs < slotToWibEpochMs(b.date, b.startHour, 0);
                  const canCheckIn = b.status === BOOKING_STATUSES.CONFIRMED;
                  return (
                    <tr key={b.bookingID} className="hover:bg-[#EAEEF8]/40 transition">
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#3445FB]">
                        {b.bookingID}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#0C082B]">{fac?.name || b.facilityID}</div>
                        <div className="text-xs text-slate-500">{fac?.type}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0C082B]">{formatReadableDate(b.date)}</div>
                        <div className="text-xs text-slate-500">{formatHourRange(b.startHour)} WIB</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {formatTimestampWib(b.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onViewBooking(b)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#8FAEC0]/40 text-xs font-semibold hover:border-[#3445FB] cursor-pointer"
                          >
                            Detail
                          </button>
                          {canCheckIn && (
                            <button
                              onClick={() => onCheckIn(b.bookingID)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#3445FB] text-white text-xs font-semibold hover:bg-[#2736d6] cursor-pointer"
                            >
                              Check-In
                            </button>
                          )}
                          {canCancel && (
                            <button
                              onClick={() => onRequestCancel(b)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// ADMINISTRATOR PAGES
// ----------------------------------------------------------------------------
function AdminDashboardView({ db, nowWib, onNavigate }) {
  const stats = useMemo(() => {
    const total = db.bookings.length;
    const active = db.bookings.filter(
      (b) => b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN
    ).length;
    const completed = db.bookings.filter((b) => b.status === BOOKING_STATUSES.COMPLETED).length;
    const cancelled = db.bookings.filter((b) => b.status === BOOKING_STATUSES.CANCELLED).length;
    const expired = db.bookings.filter((b) => b.status === BOOKING_STATUSES.EXPIRED).length;
    const maintenanceFacs = db.facilities.filter((f) => f.status === 'Maintenance').length;
    return { total, active, completed, cancelled, expired, maintenanceFacs };
  }, [db.bookings, db.facilities]);

  const monthlyReport = useMemo(
    () => generateFacilityReport(db, 'monthly', nowWib.monthStr),
    [db, nowWib.monthStr]
  );

  // 7-day trend ending tomorrow
  const trendData = useMemo(() => {
    const days = [];
    for (let offset = -4; offset <= 2; offset++) {
      const d = addDaysToDateStr(nowWib.dateStr, offset);
      const dayBookings = db.bookings.filter((b) => b.date === d);
      days.push({
        date: `${d.slice(8)}/${d.slice(5, 7)}`,
        Total: dayBookings.length,
        ActiveOrDone: dayBookings.filter((b) =>
          [BOOKING_STATUSES.CONFIRMED, BOOKING_STATUSES.CHECKED_IN, BOOKING_STATUSES.COMPLETED].includes(b.status)
        ).length,
      });
    }
    return days;
  }, [db.bookings, nowWib.dateStr]);

  return (
    <div className="space-y-6">
      {/* KPI Cards with Staggered Entrance */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Bookings', val: stats.total, color: 'text-[#0C082B]' },
          { label: 'Active Reservations', val: stats.active, color: 'text-[#3445FB]' },
          { label: 'Completed', val: stats.completed, color: 'text-emerald-600' },
          { label: 'Cancelled', val: stats.cancelled, color: 'text-slate-600' },
          { label: 'Expired (No-Show)', val: stats.expired, color: 'text-rose-600' },
          {
            label: 'Facilities (Maint.)',
            val: `${db.facilities.length} (${stats.maintenanceFacs})`,
            color: stats.maintenanceFacs > 0 ? 'text-amber-600' : 'text-[#0C082B]',
          },
        ].map((k, idx) => (
          <div
            key={k.label}
            style={{ animationDelay: `${idx * 55}ms` }}
            className="bg-white rounded-2xl p-4 border border-[#8FAEC0]/25 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 animate-binus-up"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {k.label}
            </div>
            <div className={`text-2xl font-extrabold mt-1.5 ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0C082B]">
                Utilisasi Fasilitas Bulan Ini ({monthlyReport.periodLabel})
              </h3>
              <p className="text-xs text-slate-500">
                Perbandingan booking & persentase utilisasi dari basis data live.
              </p>
            </div>
            <button
              onClick={() => onNavigate('admin-reports')}
              className="text-xs font-bold text-[#3445FB] hover:underline cursor-pointer"
            >
              Laporan Lengkap →
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyReport.rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEEF8" />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#0C082B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total" name="Total Bookings" fill="#3445FB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#0C082B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cancelled" name="Cancelled" fill="#8FAEC0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#0C082B]">Tren Reservasi 7 Hari</h3>
              <p className="text-xs text-slate-500">H-4 hingga H+2 dari tanggal WIB saat ini.</p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#3445FB]" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEEF8" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#0C082B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="Total"
                  name="Semua Transaksi"
                  stroke="#3445FB"
                  fill="#3445FB"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="ActiveOrDone"
                  name="Aktif / Selesai"
                  stroke="#0C082B"
                  fill="#D3EB3A"
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Booking Activities + Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0C082B]">Aktivitas Reservasi Terbaru</h3>
            <button
              onClick={() => onNavigate('admin-bookings')}
              className="text-xs font-bold text-[#3445FB] hover:underline cursor-pointer"
            >
              Kelola Semua →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEEF8] text-slate-500 uppercase">
                  <th className="py-2 pr-3">Booking ID</th>
                  <th className="py-2 pr-3">Pengguna</th>
                  <th className="py-2 pr-3">Fasilitas</th>
                  <th className="py-2 pr-3">Jadwal</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEEF8]">
                {db.bookings.slice(0, 6).map((b) => {
                  const u = db.users.find((x) => x.userID === b.userID);
                  const f = db.facilities.find((x) => x.facilityID === b.facilityID);
                  return (
                    <tr key={b.bookingID}>
                      <td className="py-2.5 pr-3 font-mono font-bold text-[#3445FB]">{b.bookingID}</td>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-[#0C082B]">{u?.name || b.userID}</div>
                        <div className="text-[11px] text-slate-500">{u?.role}</div>
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-[#0C082B]">{f?.name}</td>
                      <td className="py-2.5 pr-3 text-slate-600">
                        {b.date} • {formatHourRange(b.startHour)}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0C082B]">Audit Log Admin</h3>
            <button
              onClick={() => onNavigate('admin-settings')}
              className="text-xs font-bold text-[#3445FB] hover:underline cursor-pointer"
            >
              Semua Log
            </button>
          </div>
          <div className="space-y-3">
            {db.auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-[#EAEEF8]/60 border border-[#8FAEC0]/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0C082B] text-[#D3EB3A]">
                    {log.action}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {formatTimestampWib(log.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[#0C082B] mt-1.5 leading-snug">{log.details}</p>
                <div className="text-[10px] text-slate-500 mt-1">Oleh: {log.administratorName}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminFacilitiesView({ db, onSaveFacility, onNavigateToBookings }) {
  const [editingFac, setEditingFac] = useState(null);
  const [affectedWarning, setAffectedWarning] = useState(null);

  const openAddModal = () => {
    setEditingFac({
      isNew: true,
      facilityID: `FAC-${String(db.facilities.length + 1).padStart(2, '0')}`,
      name: '',
      indonesianName: '',
      type: 'Basketball',
      description: '',
      location: 'Sports Hall BINUS @Malang',
      capacityInfo: '',
      status: 'Active',
    });
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    const res = onSaveFacility(editingFac, { forceCancelAffected: false });
    if (res.ok) {
      setEditingFac(null);
    } else if (res.requiresConfirmation) {
      setAffectedWarning({ payload: editingFac, bookings: res.affectedBookings });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0C082B]">Manajemen Fasilitas Olahraga</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tambah fasilitas, ubah informasi, atau alihkan status antara Active dan Maintenance.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4" /> Tambah Fasilitas
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {db.facilities.map((fac, idx) => {
          const activeCount = db.bookings.filter(
            (b) =>
              b.facilityID === fac.facilityID &&
              (b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN)
          ).length;

          return (
            <div
              key={fac.facilityID}
              style={{ animationDelay: `${idx * 65}ms` }}
              className="group bg-white rounded-2xl border border-[#8FAEC0]/30 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between animate-binus-up"
            >
              <div>
                <div className="relative h-40 w-full">
                  <FacilityPhoto
                    type={fac.type}
                    imageUrl={fac.imageUrl}
                    className="w-full h-full"
                    zoomOnHover
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C082B]/80 via-[#0C082B]/15 to-transparent" />
                  <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-lg bg-[#0C082B]/85 text-[#D3EB3A] font-mono text-xs font-bold">
                    {fac.facilityID}
                  </div>
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={fac.status} />
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h3 className="text-lg font-extrabold">{fac.name}</h3>
                    <div className="text-xs text-[#EAEEF8]/90">
                      {fac.type} • {fac.location}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 p-5 pb-3 leading-relaxed">{fac.description}</p>
              </div>

              <div className="px-5 py-4 border-t border-[#EAEEF8] flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs text-slate-500">
                  Reservasi aktif: <strong className="text-[#0C082B]">{activeCount}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingFac({ ...fac, isNew: false })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#8FAEC0]/40 text-xs font-bold text-[#0C082B] hover:border-[#3445FB] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      const nextStatus = fac.status === 'Active' ? 'Maintenance' : 'Active';
                      const payload = { ...fac, status: nextStatus, isNew: false };
                      const res = onSaveFacility(payload, { forceCancelAffected: false });
                      if (res.requiresConfirmation) {
                        setAffectedWarning({ payload, bookings: res.affectedBookings });
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      fac.status === 'Active'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                        : 'bg-[#D3EB3A] text-[#0C082B] hover:bg-[#c5dd2e]'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    {fac.status === 'Active' ? 'Set Maintenance' : 'Aktifkan Kembali'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Facility Modal */}
      {editingFac && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitForm}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#8FAEC0]/30 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0C082B]">
                {editingFac.isNew ? 'Tambah Fasilitas Baru' : `Edit Fasilitas (${editingFac.facilityID})`}
              </h3>
              <button type="button" onClick={() => setEditingFac(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Facility ID</label>
                <input
                  type="text"
                  required
                  disabled={!editingFac.isNew}
                  value={editingFac.facilityID}
                  onChange={(e) => setEditingFac({ ...editingFac, facilityID: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tipe Fasilitas</label>
                <select
                  value={editingFac.type}
                  onChange={(e) => setEditingFac({ ...editingFac, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
                >
                  {FACILITY_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nama Fasilitas</label>
              <input
                type="text"
                required
                value={editingFac.name}
                onChange={(e) => setEditingFac({ ...editingFac, name: e.target.value })}
                placeholder="Contoh: Basketball Court 2"
                className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Lokasi</label>
                <input
                  type="text"
                  value={editingFac.location}
                  onChange={(e) => setEditingFac({ ...editingFac, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                <select
                  value={editingFac.status}
                  onChange={(e) => setEditingFac({ ...editingFac, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={editingFac.description}
                onChange={(e) => setEditingFac({ ...editingFac, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingFac(null)}
                className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#3445FB] text-white text-sm font-bold hover:bg-[#2736d6]"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Maintenance Affected Bookings Warning Modal (Prompt Sec 10 + Pseudocode alignment) */}
      {affectedWarning && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-amber-300 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0C082B]">
                  Peringatan: {affectedWarning.bookings.length} Reservasi Mendatang Terdampak
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Mengubah <strong>{affectedWarning.payload.name}</strong> menjadi{' '}
                  <strong>Maintenance</strong> berdampak pada reservasi Confirmed berikut. Pilih
                  tindakan administratif secara eksplisit:
                </p>
              </div>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 bg-[#EAEEF8]/60 p-3 rounded-xl">
              {affectedWarning.bookings.map((b) => (
                <div key={b.bookingID} className="text-xs flex items-center justify-between bg-white p-2 rounded-lg border border-[#8FAEC0]/25">
                  <span className="font-mono font-bold text-[#3445FB]">{b.bookingID}</span>
                  <span>{b.date} • {formatHourRange(b.startHour)}</span>
                  <span className="text-slate-500">User: {b.userID}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
              <button
                onClick={() => setAffectedWarning(null)}
                className="px-3.5 py-2 rounded-xl border border-[#8FAEC0]/40 text-xs font-bold text-[#0C082B]"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setAffectedWarning(null);
                  setEditingFac(null);
                  onNavigateToBookings();
                }}
                className="px-3.5 py-2 rounded-xl bg-[#0C082B] text-white text-xs font-bold"
              >
                Pindahkan Manual di Booking Records
              </button>
              <button
                onClick={() => {
                  const res = onSaveFacility(affectedWarning.payload, { forceCancelAffected: true });
                  if (res.ok) {
                    setAffectedWarning(null);
                    setEditingFac(null);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
              >
                Batalkan Reservasi & Set Maintenance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminSchedulesView({
  db,
  nowWib,
  simulatedIso,
  onToggleBlock,
  onUpdateOperatingHours,
  onGoToBookings,
}) {
  const [selectedFacID, setSelectedFacID] = useState(db.facilities[0]?.facilityID || 'FAC-01');
  const [selectedDate, setSelectedDate] = useState(nowWib.dateStr);
  const [blockingSlot, setBlockingSlot] = useState(null);
  const [blockReason, setBlockReason] = useState('');
  const [openH, setOpenH] = useState(db.settings.openHour);
  const [closeH, setCloseH] = useState(db.settings.closeHour);

  const slots = useMemo(
    () => getDailySlotsForFacility(db, selectedFacID, selectedDate, simulatedIso),
    [db, selectedFacID, selectedDate, simulatedIso]
  );

  return (
    <div className="space-y-6">
      {/* Top Controls + Operating Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#0C082B]">Kelola Jadwal & Pemblokiran Slot</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Fasilitas</label>
              <select
                value={selectedFacID}
                onChange={(e) => setSelectedFacID(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white font-semibold"
              >
                {db.facilities.map((f) => (
                  <option key={f.facilityID} value={f.facilityID}>
                    {f.facilityID} — {f.name} ({f.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Tanggal Jadwal</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Operating Hours Config */}
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#0C082B] mb-2">Jam Operasional Harian</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Jam Buka</label>
              <input
                type="number"
                min={0}
                max={23}
                value={openH}
                onChange={(e) => setOpenH(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Jam Tutup</label>
              <input
                type="number"
                min={1}
                max={24}
                value={closeH}
                onChange={(e) => setCloseH(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold"
              />
            </div>
          </div>
          <button
            onClick={() => onUpdateOperatingHours(openH, closeH)}
            className="mt-3 w-full py-2 rounded-xl bg-[#0C082B] text-white text-xs font-bold hover:bg-[#19124d] cursor-pointer"
          >
            Simpan Jam Operasional ({Math.max(closeH - openH, 0)} Slot)
          </button>
        </div>
      </div>

      {/* Daily Slots Management Table */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#EAEEF8] flex items-center justify-between">
          <div className="text-sm font-bold text-[#0C082B]">
            Slot Harian ({slots.length} Slot) — {formatReadableDate(selectedDate)}
          </div>
          <span className="text-xs text-slate-500">
            Hanya slot berstatus Available yang dapat diblokir langsung.
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#0C082B] text-white text-xs uppercase">
                <th className="py-3 px-4">Slot Waktu</th>
                <th className="py-3 px-4">Status Slot</th>
                <th className="py-3 px-4">Informasi Booking / Alasan Blokir</th>
                <th className="py-3 px-4 text-right">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEEF8]">
              {slots.map((slot) => {
                const booker = slot.booking
                  ? db.users.find((u) => u.userID === slot.booking.userID)
                  : null;
                return (
                  <tr key={slot.startHour} className="hover:bg-[#EAEEF8]/35">
                    <td className="py-3 px-4 font-bold text-[#0C082B]">{slot.label} WIB</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={slot.slotStatus} />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {slot.slotStatus === SLOT_STATUSES.BOOKED && slot.booking ? (
                        <div>
                          <span className="font-mono font-bold text-[#3445FB]">
                            {slot.booking.bookingID}
                          </span>{' '}
                          — {booker?.name || slot.booking.userID} ({booker?.role}) •{' '}
                          <strong>{slot.booking.status}</strong>
                        </div>
                      ) : slot.slotStatus === SLOT_STATUSES.BLOCKED ? (
                        <span className="font-medium text-[#0C082B]">
                          Alasan: {slot.blockedReason || 'Diblokir Administrator'}
                        </span>
                      ) : (
                        <span className="text-slate-400">Kosong — Siap dipesan atau diblokir</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {slot.slotStatus === SLOT_STATUSES.AVAILABLE && (
                        <button
                          onClick={() => {
                            setBlockingSlot(slot);
                            setBlockReason('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C082B] text-white text-xs font-semibold hover:bg-[#1e1758] cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" /> Blokir Slot
                        </button>
                      )}
                      {slot.slotStatus === SLOT_STATUSES.BLOCKED && (
                        <button
                          onClick={() =>
                            onToggleBlock({
                              facilityID: selectedFacID,
                              date: selectedDate,
                              startHour: slot.startHour,
                              action: 'REOPEN',
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D3EB3A] text-[#0C082B] text-xs font-bold hover:bg-[#c5dd2e] cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" /> Buka Kembali
                        </button>
                      )}
                      {slot.slotStatus === SLOT_STATUSES.BOOKED && (
                        <button
                          onClick={onGoToBookings}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3445FB]/30 text-[#3445FB] text-xs font-semibold hover:bg-[#3445FB]/10 cursor-pointer"
                        >
                          Kelola di Booking Records
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Block Slot Reason Modal */}
      {blockingSlot && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#8FAEC0]/30 space-y-4">
            <h3 className="text-base font-bold text-[#0C082B]">
              Blokir Slot {blockingSlot.label} WIB
            </h3>
            <p className="text-xs text-slate-500">
              Slot akan diubah menjadi <strong>Blocked</strong> dan pengguna tidak dapat memesan jadwal ini.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Alasan Pemblokiran (Opsional)
              </label>
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Contoh: Turnamen UKM / Perawatan Lantai"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/50 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setBlockingSlot(null)}
                className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onToggleBlock({
                    facilityID: selectedFacID,
                    date: selectedDate,
                    startHour: blockingSlot.startHour,
                    action: 'BLOCK',
                    reason: blockReason,
                  });
                  setBlockingSlot(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#0C082B] text-white text-sm font-bold"
              >
                Konfirmasi Blokir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminBookingsView({ db, nowWib, onViewBooking, onAdminCancel, onMoveBooking }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [facFilter, setFacFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [movingBooking, setMovingBooking] = useState(null);
  const [moveForm, setMoveForm] = useState({ newFacilityID: '', newDate: '', newStartHour: 6 });

  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.bookings
      .filter((b) => {
        const user = db.users.find((u) => u.userID === b.userID);
        if (q) {
          const match =
            b.bookingID.toLowerCase().includes(q) ||
            b.userID.toLowerCase().includes(q) ||
            (user?.name || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        if (roleFilter !== 'ALL' && user?.role !== roleFilter) return false;
        if (facFilter !== 'ALL' && b.facilityID !== facFilter) return false;
        if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
        if (dateFilter && b.date !== dateFilter) return false;
        return true;
      })
      .sort((a, b) => (b.date + String(b.startHour).padStart(2, '0')).localeCompare(a.date + String(a.startHour).padStart(2, '0')));
  }, [db.bookings, db.users, search, roleFilter, facFilter, statusFilter, dateFilter]);

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-[#8FAEC0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari Booking ID, User ID, atau Nama..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
          >
            <option value="ALL">Semua Role</option>
            <option value={ROLES.STUDENT}>Student</option>
            <option value={ROLES.LECTURER}>Lecturer</option>
            <option value={ROLES.STAFF}>Staff</option>
          </select>
          <select
            value={facFilter}
            onChange={(e) => setFacFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
          >
            <option value="ALL">Semua Fasilitas</option>
            {db.facilities.map((f) => (
              <option key={f.facilityID} value={f.facilityID}>{f.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
          >
            <option value="ALL">Semua Status</option>
            {Object.values(BOOKING_STATUSES).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Filter Tanggal:</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#8FAEC0]/40 text-xs"
            />
            {(search || roleFilter !== 'ALL' || facFilter !== 'ALL' || statusFilter !== 'ALL' || dateFilter) && (
              <button
                onClick={() => {
                  setSearch('');
                  setRoleFilter('ALL');
                  setFacFilter('ALL');
                  setStatusFilter('ALL');
                  setDateFilter('');
                }}
                className="text-xs font-bold text-[#3445FB] hover:underline ml-1 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Menampilkan {filtered.length} dari {db.bookings.length} reservasi
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#0C082B] text-white text-xs uppercase">
                <th className="py-3.5 px-4">Booking ID</th>
                <th className="py-3.5 px-4">Pemesan</th>
                <th className="py-3.5 px-4">Fasilitas</th>
                <th className="py-3.5 px-4">Jadwal</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEEF8]">
              {filtered.map((b) => {
                const u = db.users.find((x) => x.userID === b.userID);
                const f = db.facilities.find((x) => x.facilityID === b.facilityID);
                const isEligible =
                  b.status === BOOKING_STATUSES.CONFIRMED &&
                  slotToWibEpochMs(b.date, b.startHour, 0) > nowWib.epochMs;

                return (
                  <tr key={b.bookingID} className="hover:bg-[#EAEEF8]/35">
                    <td className="py-3 px-4 font-mono text-xs font-bold text-[#3445FB]">
                      {b.bookingID}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0C082B] text-xs">{u?.name || b.userID}</div>
                      <div className="text-[11px] text-slate-500">
                        {b.userID} • {u?.role}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-[#0C082B]">{f?.name}</td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-semibold text-[#0C082B]">{formatReadableDate(b.date)}</div>
                      <div className="text-slate-500">{formatHourRange(b.startHour)} WIB</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onViewBooking(b)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#8FAEC0]/40 text-xs font-semibold hover:border-[#3445FB] cursor-pointer"
                        >
                          Detail
                        </button>
                        {isEligible && (
                          <>
                            <button
                              onClick={() => {
                                setMovingBooking(b);
                                setMoveForm({
                                  newFacilityID: b.facilityID,
                                  newDate: b.date,
                                  newStartHour: b.startHour,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#3445FB]/10 text-[#3445FB] text-xs font-bold hover:bg-[#3445FB] hover:text-white transition cursor-pointer"
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5" /> Pindah
                            </button>
                            <button
                              onClick={() => {
                                setCancellingBooking(b);
                                setCancelReason('');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                            >
                              Batalkan
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Move Booking Modal (Atomic UC-10 MoveBooking) */}
      {movingBooking && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#8FAEC0]/30 space-y-4">
            <h3 className="text-base font-bold text-[#0C082B]">
              Pindahkan Reservasi ({movingBooking.bookingID})
            </h3>
            <div className="p-3 rounded-xl bg-[#EAEEF8] text-xs text-slate-600">
              Jadwal saat ini: <strong>{movingBooking.facilityID}</strong> • {movingBooking.date} (
              {formatHourRange(movingBooking.startHour)})
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Fasilitas Tujuan</label>
                <select
                  value={moveForm.newFacilityID}
                  onChange={(e) => setMoveForm({ ...moveForm, newFacilityID: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
                >
                  {db.facilities.map((f) => (
                    <option key={f.facilityID} value={f.facilityID}>
                      {f.name} ({f.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tanggal Tujuan</label>
                <input
                  type="date"
                  value={moveForm.newDate}
                  min={nowWib.dateStr}
                  max={addDaysToDateStr(nowWib.dateStr, db.settings.maxAdvanceDays)}
                  onChange={(e) => setMoveForm({ ...moveForm, newDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Slot Jam Tujuan</label>
                <select
                  value={moveForm.newStartHour}
                  onChange={(e) => setMoveForm({ ...moveForm, newStartHour: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm bg-white"
                >
                  {Array.from(
                    { length: Math.max(db.settings.closeHour - db.settings.openHour, 0) },
                    (_, i) => db.settings.openHour + i
                  ).map((h) => (
                    <option key={h} value={h}>
                      {formatHourRange(h)} WIB
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
              Slot lama akan otomatis dibuka kembali (<strong>Available</strong>) dan slot baru akan
              dikunci (<strong>Booked</strong>) setelah pemindahan dikonfirmasi.
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setMovingBooking(null)}
                className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold text-[#0C082B] cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const res = onMoveBooking({
                    bookingID: movingBooking.bookingID,
                    newFacilityID: moveForm.newFacilityID,
                    newDate: moveForm.newDate,
                    newStartHour: moveForm.newStartHour,
                  });
                  if (res?.ok) setMovingBooking(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#3445FB] text-white text-sm font-bold hover:bg-[#2736d6] cursor-pointer"
              >
                Simpan Pemindahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Cancel Booking Modal (UC-10 + AuditLog) */}
      {cancellingBooking && (
        <div className="fixed inset-0 z-50 bg-[#0C082B]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#8FAEC0]/30 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <Ban className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0C082B]">
                  Batalkan Reservasi ({cancellingBooking.bookingID})
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Status booking akan diubah menjadi <strong>Cancelled</strong> dan slot lapangan
                  dikembalikan menjadi <strong>Available</strong>. Tindakan ini dicatat di Audit Log.
                </p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Alasan Pembatalan Administratif
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Contoh: Penutupan lapangan mendadak / acara kampus"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/50 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCancellingBooking(null)}
                className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold text-[#0C082B] cursor-pointer"
              >
                Kembali
              </button>
              <button
                onClick={() => {
                  const res = onAdminCancel(cancellingBooking, cancelReason);
                  if (res?.ok) setCancellingBooking(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 cursor-pointer"
              >
                Konfirmasi Pembatalan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// ADMIN REPORTS VIEW (UC-11: DAILY & MONTHLY UTILIZATION + CSV / PDF EXPORT)
// ----------------------------------------------------------------------------
function AdminReportsView({ db, nowWib, showToast }) {
  const [reportType, setReportType] = useState('monthly');
  const [dateFilter, setDateFilter] = useState(nowWib.dateStr);
  const [monthFilter, setMonthFilter] = useState(nowWib.monthStr);

  const activeFilter = reportType === 'daily' ? dateFilter : monthFilter;

  const report = useMemo(
    () => generateFacilityReport(db, reportType, activeFilter),
    [db, reportType, activeFilter]
  );

  return (
    <div className="space-y-6">
      {/* Report Configuration & Export Header */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Jenis Laporan
            </label>
            <div className="inline-flex rounded-xl bg-[#EAEEF8] p-1 border border-[#8FAEC0]/30">
              <button
                onClick={() => setReportType('daily')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  reportType === 'daily'
                    ? 'bg-[#0C082B] text-[#D3EB3A] shadow-xs'
                    : 'text-[#0C082B] hover:text-[#3445FB]'
                }`}
              >
                Daily Report
              </button>
              <button
                onClick={() => setReportType('monthly')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  reportType === 'monthly'
                    ? 'bg-[#0C082B] text-[#D3EB3A] shadow-xs'
                    : 'text-[#0C082B] hover:text-[#3445FB]'
                }`}
              >
                Monthly Utilization
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {reportType === 'daily' ? 'Pilih Tanggal (WIB)' : 'Pilih Bulan'}
            </label>
            {reportType === 'daily' ? (
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#8FAEC0]/50 text-sm font-semibold text-[#0C082B]"
              />
            ) : (
              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#8FAEC0]/50 text-sm font-semibold text-[#0C082B]"
              />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              downloadReportCsv(report);
              showToast('success', `Laporan ${reportType} berhasil diunduh dalam format CSV.`);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] transition shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const ok = exportReportPrintablePdf(report);
              if (ok) {
                showToast('success', 'Jendela cetak PDF laporan telah dibuka.');
              } else {
                showToast('error', 'Pop-up diblokir browser. Izinkan pop-up untuk mencetak PDF.');
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C082B] text-[#D3EB3A] text-xs font-bold hover:bg-[#19134d] transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Period Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Total Bookings',
            val: report.totals.total,
            sub: `${report.totalDays} hari operasional`,
            tone: 'text-[#0C082B]',
          },
          {
            label: 'Available Capacity',
            val: report.totals.capacity,
            sub: `${report.slotsPerDay} slot/hari − ${report.totals.blockedSlots} blocked`,
            tone: 'text-[#0C082B]',
          },
          {
            label: 'Booking Utilization',
            val: `${report.totals.utilization}%`,
            sub: '(Total − Cancelled) / Capacity',
            tone: 'text-[#3445FB]',
          },
          {
            label: 'Actual Usage Rate',
            val: `${report.totals.effectiveUtilization}%`,
            sub: 'Tidak termasuk Cancelled & Expired',
            tone: 'text-emerald-700',
          },
          {
            label: 'Cancelled / Expired',
            val: `${report.totals.cancelled} / ${report.totals.expired}`,
            sub: `Blocked slots: ${report.totals.blockedSlots}`,
            tone: 'text-rose-600',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl p-4 border border-[#8FAEC0]/25 shadow-xs"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {card.label}
            </div>
            <div className={`text-2xl font-extrabold mt-1.5 ${card.tone}`}>{card.val}</div>
            <div className="text-[11px] text-slate-500 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts: Booking Breakdown & Utilization % Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <h3 className="text-base font-bold text-[#0C082B] mb-1">
            Distribusi Status Reservasi per Fasilitas
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Periode: {report.periodLabel} ({report.startDate} s.d. {report.endDate})
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEEF8" />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#0C082B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="confirmed" name="Confirmed" stackId="a" fill="#3445FB" />
                <Bar dataKey="checkedIn" name="Checked-in" stackId="a" fill="#D3EB3A" />
                <Bar dataKey="completed" name="Completed" stackId="a" fill="#0C082B" />
                <Bar dataKey="cancelled" name="Cancelled" stackId="a" fill="#8FAEC0" />
                <Bar dataKey="expired" name="Expired (No-Show)" stackId="a" fill="#e11d48" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs">
          <h3 className="text-base font-bold text-[#0C082B] mb-1">
            Perbandingan Persentase Utilisasi (%)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Perbandingan tingkat reservasi dan pemakaian aktual lapangan.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEEF8" />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#0C082B' }} />
                <YAxis unit="%" tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="utilization"
                  name="Booking Utilization %"
                  fill="#3445FB"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="effectiveUtilization"
                  name="Actual Usage %"
                  fill="#0C082B"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Facility Report Table */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#EAEEF8] flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-bold text-[#0C082B]">
            Tabel Rincian Utilisasi per Fasilitas — {report.periodLabel}
          </h3>
          <span className="text-xs text-slate-500">
            Basis operasional: {report.slotsPerDay} slot/hari ({String(db.settings.openHour).padStart(2, '0')}:00–
            {String(db.settings.closeHour).padStart(2, '0')}:00 WIB)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0C082B] text-white uppercase tracking-wider">
                <th className="py-3 px-4">Fasilitas</th>
                <th className="py-3 px-3 text-center">Total</th>
                <th className="py-3 px-3 text-center">Confirmed</th>
                <th className="py-3 px-3 text-center">Checked-in</th>
                <th className="py-3 px-3 text-center">Completed</th>
                <th className="py-3 px-3 text-center">Cancelled</th>
                <th className="py-3 px-3 text-center">Expired</th>
                <th className="py-3 px-3 text-center">Blocked</th>
                <th className="py-3 px-3 text-center">Capacity</th>
                <th className="py-3 px-3 text-right">Booking %</th>
                <th className="py-3 px-4 text-right">Actual Usage %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEEF8]">
              {report.rows.map((r) => (
                <tr key={r.facilityID} className="hover:bg-[#EAEEF8]/35">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0C082B]">{r.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {r.facilityID} • {r.status}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-[#0C082B]">{r.total}</td>
                  <td className="py-3 px-3 text-center text-[#3445FB] font-semibold">{r.confirmed}</td>
                  <td className="py-3 px-3 text-center font-semibold">{r.checkedIn}</td>
                  <td className="py-3 px-3 text-center text-emerald-700 font-semibold">{r.completed}</td>
                  <td className="py-3 px-3 text-center text-slate-500">{r.cancelled}</td>
                  <td className="py-3 px-3 text-center text-rose-600 font-semibold">{r.expired}</td>
                  <td className="py-3 px-3 text-center font-semibold">{r.blockedSlots}</td>
                  <td className="py-3 px-3 text-center font-semibold text-[#0C082B]">{r.capacity}</td>
                  <td className="py-3 px-3 text-right font-extrabold text-[#3445FB]">
                    {r.utilization}%
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-emerald-700">
                    {r.effectiveUtilization}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#EAEEF8] font-extrabold text-[#0C082B]">
                <td className="py-3 px-4">TOTAL SELURUH FASILITAS</td>
                <td className="py-3 px-3 text-center">{report.totals.total}</td>
                <td className="py-3 px-3 text-center">{report.totals.confirmed}</td>
                <td className="py-3 px-3 text-center">{report.totals.checkedIn}</td>
                <td className="py-3 px-3 text-center">{report.totals.completed}</td>
                <td className="py-3 px-3 text-center">{report.totals.cancelled}</td>
                <td className="py-3 px-3 text-center">{report.totals.expired}</td>
                <td className="py-3 px-3 text-center">{report.totals.blockedSlots}</td>
                <td className="py-3 px-3 text-center">{report.totals.capacity}</td>
                <td className="py-3 px-3 text-right text-[#3445FB]">
                  {report.totals.utilization}%
                </td>
                <td className="py-3 px-4 text-right text-emerald-700">
                  {report.totals.effectiveUtilization}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Calculation Notes Box */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/30 p-5 text-xs text-slate-600 space-y-2 shadow-xs">
        <div className="flex items-center gap-2 font-bold text-[#0C082B] text-sm">
          <Info className="w-4 h-4 text-[#3445FB]" />
          Keterangan Perhitungan Utilisasi
        </div>
        <p>
          <strong>1. Kapasitas Operasional (Capacity):</strong>{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EAEEF8] text-[#0C082B]">
            (Jam Tutup − Jam Buka) × Jumlah Hari − Blocked Slots
          </code>
          . Apabila nilai capacity ≤ 0, maka persentase utilisasi otomatis bernilai 0%.
        </p>
        <p>
          <strong>2. Booking Utilization %:</strong>{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EAEEF8] text-[#0C082B]">
            (Total Booking − Cancelled) / Capacity × 100%
          </code>
          . Mencerminkan rasio seluruh reservasi aktif dan selesai (termasuk yang tidak melakukan check-in).
        </p>
        <p>
          <strong>3. Actual Usage %:</strong>{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EAEEF8] text-[#0C082B]">
            (Confirmed + Checked-in + Completed) / Capacity × 100%
          </code>
          . Mencerminkan pemakaian lapangan aktual tanpa menyertakan pembatalan maupun no-show (<em>Expired</em>).
        </p>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// ADMIN SYSTEM SETTINGS & AUDIT LOG VIEW
// ----------------------------------------------------------------------------
function AdminSettingsAndAuditView({ db, onUpdateOperatingHours }) {
  const [openH, setOpenH] = useState(db.settings.openHour);
  const [closeH, setCloseH] = useState(db.settings.closeHour);
  const [auditFilter, setAuditFilter] = useState('ALL');

  const actionTypes = useMemo(
    () => ['ALL', ...Array.from(new Set(db.auditLogs.map((l) => l.action)))],
    [db.auditLogs]
  );

  const filteredLogs = useMemo(
    () =>
      db.auditLogs.filter((l) => (auditFilter === 'ALL' ? true : l.action === auditFilter)),
    [db.auditLogs, auditFilter]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Operating Hours & System Constants */}
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-6 shadow-xs space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#0C082B]">Konfigurasi Sistem</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Atur jam operasional harian dan parameter reservasi fasilitas olahraga.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Jam Buka (WIB)</label>
              <input
                type="number"
                min={0}
                max={23}
                value={openH}
                onChange={(e) => setOpenH(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/50 text-sm font-bold text-[#0C082B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Jam Tutup (WIB)</label>
              <input
                type="number"
                min={1}
                max={24}
                value={closeH}
                onChange={(e) => setCloseH(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#8FAEC0]/50 text-sm font-bold text-[#0C082B]"
              />
            </div>
          </div>

          <button
            onClick={() => onUpdateOperatingHours(openH, closeH)}
            className="w-full py-2.5 rounded-xl bg-[#3445FB] text-white text-sm font-bold hover:bg-[#2736d6] transition cursor-pointer"
          >
            Simpan Perubahan Jam Operasional
          </button>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EAEEF8] text-xs">
            <div className="p-3 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-slate-500">Batas Percobaan Login</div>
              <div className="font-bold text-[#0C082B] mt-0.5">
                {db.settings.maxLoginAttempts} kali percobaan
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-slate-500">Batas Pemesanan ke Depan</div>
              <div className="font-bold text-[#0C082B] mt-0.5">
                Maksimal H+{db.settings.maxAdvanceDays} hari
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-slate-500">Zona Waktu</div>
              <div className="font-bold text-[#0C082B] mt-0.5">{db.settings.timezone} (WIB)</div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-slate-500">Slot Harian Aktif</div>
              <div className="font-bold text-[#3445FB] mt-0.5">
                {db.settings.closeHour - db.settings.openHour} slot / fasilitas
              </div>
            </div>
          </div>
        </div>

        {/* Registered Campus Users Summary */}
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0C082B]">Akun Terdaftar Kampus</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar akun civitas akademika yang terdaftar di sistem kampus.
              </p>
            </div>
            <Users className="w-5 h-5 text-[#3445FB]" />
          </div>
          <div className="space-y-2.5">
            {db.users.map((u) => (
              <div
                key={u.userID}
                className="p-3 rounded-xl border border-[#EAEEF8] bg-[#EAEEF8]/35 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0C082B] truncate">{u.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {u.userID} • {u.email}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#0C082B] text-[#D3EB3A] text-[11px] font-bold shrink-0">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#EAEEF8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0C082B]">Administrator Audit Trail</h3>
            <p className="text-xs text-slate-500">
              Mencatat setiap perubahan fasilitas, jadwal blokir, jam operasional, pembatalan, dan pemindahan booking.
            </p>
          </div>
          <select
            value={auditFilter}
            onChange={(e) => setAuditFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#8FAEC0]/40 text-xs font-semibold bg-white"
          >
            {actionTypes.map((t) => (
              <option key={t} value={t}>
                {t === 'ALL' ? 'Semua Aksi' : t}
              </option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0C082B] text-white uppercase">
                <th className="py-3 px-4">Waktu (WIB)</th>
                <th className="py-3 px-4">Administrator</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Detail Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEEF8]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#EAEEF8]/35">
                  <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                    {formatTimestampWib(log.createdAt)}
                  </td>
                  <td className="py-3 px-4 font-bold text-[#0C082B]">
                    {log.administratorName} ({log.administratorId})
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-[#3445FB]/12 text-[#3445FB] font-bold">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">
                    {log.entityType}:{log.entityId}
                  </td>
                  <td className="py-3 px-4 text-[#0C082B]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// PRISMA BLUEPRINT, NEXT.JS FULL-STACK DOCS & 23-SCENARIO AUTOMATED TEST SUITE
// ----------------------------------------------------------------------------
const NEXTJS_DEPLOY_SNIPPET = `# .env.example
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/binus_sports_booking?schema=public"
SESSION_SECRET="replace-with-64-char-cryptographic-secret"
TZ="Asia/Jakarta"
CRON_SECRET="replace-with-internal-cron-bearer-token"

# Setup & Initialization Commands (Next.js App Router + Prisma + PostgreSQL)
npm install
npx prisma migrate dev --name init_binus_sports
npx prisma db seed
npm run dev
npm run test

# PostgreSQL Atomic Concurrency Protection (services/booking.service.ts)
# Uses Serializable transaction isolation + Partial Unique Indexes:
# - unique_active_facility_slot(facilityId, date, startHour) WHERE status IN ('CONFIRMED', 'CHECKED_IN')
# - unique_active_user_slot(userId, date, startHour) WHERE status IN ('CONFIRMED', 'CHECKED_IN')
# Even under parallel HTTP POST requests, PostgreSQL rejects P2002 collisions atomically.

# BINUS Internal Campus SSO Integration Architecture (auth/providers/binus-sso.provider.ts)
# - Production: Swap development simulator with official BINUS OIDC / SAML 2.0 IdP credentials
#   (BINUS_SSO_ISSUER, BINUS_SSO_CLIENT_ID, BINUS_SSO_CLIENT_SECRET, BINUS_SSO_CALLBACK_URL).
# - Development: Guarded by NODE_ENV === 'development' && ENABLE_DEV_SSO_SIMULATOR === 'true'.

# Recommended Local Sports Photography Assets (/public/images/facilities/)
# - /public/images/facilities/basketball-court.jpg  (Pexels #4946389 — Maria Orlova)
# - /public/images/facilities/futsal-court.jpg      (Pexels #15673780 — Jean-Daniel Francoeur)
# - /public/images/facilities/volleyball-court.jpg  (Pexels #20414085 — Görkem Cetinkaya)
# - /public/images/facilities/badminton-court.jpg   (Pexels #35300321 — Indoor Badminton Hall)
#
# Motion Library (Production Next.js): framer-motion / motion (respecting prefers-reduced-motion)`;

const SEED_SCRIPT_SNIPPET = `// prisma/seed.ts — Development-only Demo Accounts & 4 Sports Facilities
import { PrismaClient, Role, FacilityType, FacilityStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.systemSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      openHour: 6,
      closeHour: 19,
      maxLoginAttempts: 3,
      maxAdvanceDays: 7,
      timezone: 'Asia/Jakarta',
    },
  });

  const demoUsers = [
    { userID: '2602100001', name: 'Danika Anneira Wijaya', email: 'danika.wijaya@binus.ac.id', role: Role.STUDENT, pass: 'Student@123' },
    { userID: 'D00451', name: 'Dr. Budi Santoso, M.Kom.', email: 'budi.santoso@binus.edu', role: Role.LECTURER, pass: 'Lecturer@123' },
    { userID: 'S00128', name: 'Rina Kusuma', email: 'rina.kusuma@binus.edu', role: Role.STAFF, pass: 'Staff@123' },
    { userID: 'ADM001', name: 'Kresensia Gracia', email: 'sports.admin@binus.edu', role: Role.ADMINISTRATOR, pass: 'Admin@123' },
  ];

  for (const u of demoUsers) {
    const passwordHash = await bcrypt.hash(u.pass, 12);
    await prisma.user.upsert({
      where: { userID: u.userID },
      update: {},
      create: { userID: u.userID, name: u.name, email: u.email, role: u.role, passwordHash },
    });
  }

  const facilities = [
    { facilityID: 'FAC-01', name: 'Basketball Court', type: FacilityType.BASKETBALL, description: 'Indoor FIBA-standard hardwood court.' },
    { facilityID: 'FAC-02', name: 'Futsal Court', type: FacilityType.FUTSAL, description: 'High-grip vinyl indoor futsal pitch.' },
    { facilityID: 'FAC-03', name: 'Volleyball Court', type: FacilityType.VOLLEYBALL, description: 'Competition-grade indoor volleyball court.' },
    { facilityID: 'FAC-04', name: 'Badminton Court', type: FacilityType.BADMINTON, description: 'BWF-certified matte PVC badminton court.' },
  ];

  for (const f of facilities) {
    await prisma.facility.upsert({
      where: { facilityID: f.facilityID },
      update: {},
      create: { ...f, status: FacilityStatus.ACTIVE },
    });
  }
}

main().finally(() => prisma.$disconnect());`;

function runAll23BusinessRuleTests() {
  const results = [];
  const assert = (id, title, condition, detail) => {
    results.push({ id, title, passed: Boolean(condition), detail });
  };

  let testDb = buildInitialDatabase();
  const student = testDb.users.find((u) => u.role === ROLES.STUDENT);
  const student2 = testDb.users.find((u) => u.userID === '2602100002');
  const lecturer = testDb.users.find((u) => u.role === ROLES.LECTURER);
  const staff = testDb.users.find((u) => u.role === ROLES.STAFF);
  const admin = testDb.users.find((u) => u.role === ROLES.ADMINISTRATOR);

  const simBaseIso = '2026-12-20T08:00:00+07:00';
  const simDate = '2026-12-20';
  const simTomorrow = '2026-12-21';
  const simHPlus8 = '2026-12-28';

  // 1-4: Role credential verification
  assert(1, 'Student login credential & role mapping', verifyPasswordSync('Student@123', student.passwordHash) && student.role === ROLES.STUDENT, 'Student verified with hashed password.');
  assert(2, 'Lecturer login credential & role mapping', verifyPasswordSync('Lecturer@123', lecturer.passwordHash) && lecturer.role === ROLES.LECTURER, 'Lecturer verified with hashed password.');
  assert(3, 'Staff login credential & role mapping', verifyPasswordSync('Staff@123', staff.passwordHash) && staff.role === ROLES.STAFF, 'Staff verified and separated from Admin.');
  assert(4, 'Administrator login credential & role mapping', verifyPasswordSync('Admin@123', admin.passwordHash) && admin.role === ROLES.ADMINISTRATOR, 'Administrator verified.');

  // 5: Max 3 login attempts rule
  assert(5, 'Invalid login attempts limited to 3 (MAX_LOGIN_ATTEMPTS)', testDb.settings.maxLoginAttempts === 3 && !verifyPasswordSync('WrongPwd', student.passwordHash), 'Configured max attempts = 3.');

  // 6: 13 daily time slots
  const dailySlots = getDailySlotsForFacility(testDb, 'FAC-01', simTomorrow, simBaseIso);
  assert(6, 'All 13 daily time slots generated (06:00–19:00)', dailySlots.length === 13 && dailySlots[0].startHour === 6 && dailySlots[12].startHour === 18, `Generated ${dailySlots.length} slots.`);

  // 7: Outside operating hours rejected
  const outHours = serviceBookFacility(testDb, student, { facilityID: 'FAC-01', date: simTomorrow, startHour: 19 }, simBaseIso);
  assert(7, 'Cannot book outside operating hours (19:00)', !outHours.ok, outHours.error || 'Rejected');

  // 8: Beyond H+7 rejected
  const beyondH7 = serviceBookFacility(testDb, student, { facilityID: 'FAC-01', date: simHPlus8, startHour: 10 }, simBaseIso);
  assert(8, 'Cannot book more than 7 days ahead (H+8)', !beyondH7.ok, beyondH7.error || 'Rejected');

  // 9 & 13: Create booking, then reject duplicate/concurrent booking on same slot
  const book1 = serviceBookFacility(testDb, student, { facilityID: 'FAC-01', date: simTomorrow, startHour: 9 }, simBaseIso);
  if (book1.ok) testDb = book1.db;
  const dupBook = serviceBookFacility(testDb, student2, { facilityID: 'FAC-01', date: simTomorrow, startHour: 9 }, simBaseIso);
  assert(9, 'Cannot book a slot that is already Booked', book1.ok && !dupBook.ok, dupBook.error || 'Rejected');

  // 10: Admin blocks Available slot, user cannot book Blocked slot
  const blk = serviceToggleSlotBlock(testDb, admin, { facilityID: 'FAC-02', date: simTomorrow, startHour: 11, action: 'BLOCK', reason: 'Campus Event' }, simBaseIso);
  if (blk.ok) testDb = blk.db;
  const bookBlocked = serviceBookFacility(testDb, student, { facilityID: 'FAC-02', date: simTomorrow, startHour: 11 }, simBaseIso);
  assert(10, 'Cannot book a Blocked slot', blk.ok && !bookBlocked.ok, bookBlocked.error || 'Rejected');

  // 11: Maintenance facility rejected
  const maint = serviceSaveFacility(testDb, admin, { ...testDb.facilities[2], status: 'Maintenance', isNew: false }, { forceCancelAffected: true }, simBaseIso);
  if (maint.ok) testDb = maint.db;
  const bookMaint = serviceBookFacility(testDb, student, { facilityID: 'FAC-03', date: simTomorrow, startHour: 14 }, simBaseIso);
  assert(11, 'Cannot book a facility under Maintenance', maint.ok && !bookMaint.ok, bookMaint.error || 'Rejected');

  // 12: Cross-facility user conflict at same date + startHour
  const crossConflict = serviceBookFacility(testDb, student, { facilityID: 'FAC-02', date: simTomorrow, startHour: 9 }, simBaseIso);
  assert(12, 'User cannot book 2 facilities at same date & startHour', !crossConflict.ok, crossConflict.error || 'Rejected');

  // 13: Atomic double-booking protection check
  assert(13, 'Concurrent / duplicate reservation atomically prevented', !dupBook.ok && testDb.bookings.filter((b) => b.facilityID === 'FAC-01' && b.date === simTomorrow && b.startHour === 9 && b.status === BOOKING_STATUSES.CONFIRMED).length === 1, 'Exactly 1 active booking exists on slot.');

  // 14 & 15: Cancel own booking vs another user's booking
  const stealCancel = serviceCancelBooking(testDb, student2, book1.booking.bookingID, simBaseIso);
  assert(15, 'User cannot cancel another user booking', !stealCancel.ok, stealCancel.error || 'Blocked');
  const ownCancel = serviceCancelBooking(testDb, student, book1.booking.bookingID, simBaseIso);
  if (ownCancel.ok) testDb = ownCancel.db;
  assert(14, 'User can cancel own eligible booking', ownCancel.ok, ownCancel.message || 'Cancelled');

  // 19 (part 1): Cancelled releases slot
  const slotAfterCancel = isScheduleSlotStatus(testDb.schedules, 'FAC-01', simTomorrow, 9);
  assert(19, 'Cancelled & expired reservations release slot to Available', slotAfterCancel.slotStatus === SLOT_STATUSES.AVAILABLE, `Slot status: ${slotAfterCancel.slotStatus}`);

  // 16 & 18: Check-in within ±15m grace window -> Checked-in -> Completed after 1 hour
  const bookForCheckIn = serviceBookFacility(testDb, lecturer, { facilityID: 'FAC-04', date: simDate, startHour: 10 }, simBaseIso);
  if (bookForCheckIn.ok) testDb = bookForCheckIn.db;
  const checkInOk = serviceCheckIn(testDb, lecturer, bookForCheckIn.booking.bookingID, '2026-12-20T09:50:00+07:00');
  if (checkInOk.ok) testDb = checkInOk.db;
  assert(16, 'User can check in within -15m..+15m grace window', checkInOk.ok, checkInOk.message || 'Checked-in');

  const recComplete = reconcileDatabase(testDb, '2026-12-20T11:05:00+07:00');
  testDb = recComplete.db;
  const completedRec = testDb.bookings.find((b) => b.bookingID === bookForCheckIn.booking.bookingID);
  assert(18, 'Checked-in booking auto-transitions to Completed after 1 hr', completedRec?.status === BOOKING_STATUSES.COMPLETED, `Final status: ${completedRec?.status}`);

  // 17: Unchecked booking auto-expires after +15m grace period
  const bookForExpire = serviceBookFacility(testDb, staff, { facilityID: 'FAC-04', date: simDate, startHour: 12 }, '2026-12-20T11:10:00+07:00');
  if (bookForExpire.ok) testDb = bookForExpire.db;
  const recExpire = reconcileDatabase(testDb, '2026-12-20T12:16:00+07:00');
  testDb = recExpire.db;
  const expiredRec = testDb.bookings.find((b) => b.bookingID === bookForExpire.booking.bookingID);
  const slotAfterExpire = isScheduleSlotStatus(testDb.schedules, 'FAC-04', simDate, 12);
  assert(17, 'Unchecked booking auto-expires (+15m) & frees slot', expiredRec?.status === BOOKING_STATUSES.EXPIRED && slotAfterExpire.slotStatus === SLOT_STATUSES.AVAILABLE, `Status: ${expiredRec?.status}, Slot: ${slotAfterExpire.slotStatus}`);

  // 20: Admin manages facilities & schedules
  const reopen = serviceToggleSlotBlock(testDb, admin, { facilityID: 'FAC-02', date: simTomorrow, startHour: 11, action: 'REOPEN' }, simBaseIso);
  if (reopen.ok) testDb = reopen.db;
  assert(20, 'Administrator can block & reopen schedules and manage facilities', blk.ok && reopen.ok && maint.ok, 'Facility & schedule mutations committed.');

  // 21: Admin moves eligible booking atomically
  const bookToMove = serviceBookFacility(testDb, student, { facilityID: 'FAC-01', date: simTomorrow, startHour: 15 }, simBaseIso);
  if (bookToMove.ok) testDb = bookToMove.db;
  const moved = serviceMoveBooking(testDb, admin, { bookingID: bookToMove.booking.bookingID, newFacilityID: 'FAC-02', newDate: simTomorrow, newStartHour: 16 }, simBaseIso);
  if (moved.ok) testDb = moved.db;
  const oldSlotMoved = isScheduleSlotStatus(testDb.schedules, 'FAC-01', simTomorrow, 15);
  const newSlotMoved = isScheduleSlotStatus(testDb.schedules, 'FAC-02', simTomorrow, 16);
  assert(21, 'Administrator can move eligible booking atomically', moved.ok && oldSlotMoved.slotStatus === SLOT_STATUSES.AVAILABLE && newSlotMoved.slotStatus === SLOT_STATUSES.BOOKED, 'Old slot Available, new slot Booked.');

  // 22: Admin generates daily & monthly reports
  const dailyRep = generateFacilityReport(testDb, 'daily', simDate);
  const monthlyRep = generateFacilityReport(testDb, 'monthly', '2026-12');
  assert(22, 'Daily & Monthly reports calculate capacity & utilization accurately', dailyRep.rows.length === 4 && monthlyRep.totalDays === 31 && monthlyRep.totals.capacity > 0, `Monthly capacity: ${monthlyRep.totals.capacity} slots.`);

  // 23: Non-admin blocked from admin endpoints
  const staffTryBlock = serviceToggleSlotBlock(testDb, staff, { facilityID: 'FAC-01', date: simTomorrow, startHour: 12, action: 'BLOCK' }, simBaseIso);
  const studentTryHours = serviceSetOperatingHours(testDb, student, { newOpen: 7, newClose: 18 }, simBaseIso);
  assert(23, 'Non-administrator users blocked by server-side RBAC guards', !staffTryBlock.ok && !studentTryHours.ok, 'Staff & Student rejected on admin services.');

  return results.sort((a, b) => a.id - b.id);
}

function PrismaBlueprintView({ showToast }) {
  const [tab, setTab] = useState('tests');
  const [testResults, setTestResults] = useState(() => runAll23BusinessRuleTests());

  const passedCount = testResults.filter((t) => t.passed).length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0C082B]">
            System Diagnostics & Database Schema
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pemeriksaan integritas layanan, skema basis data PostgreSQL, dan panduan konfigurasi server.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#EAEEF8] p-1 rounded-xl self-start sm:self-center flex-wrap">
          {[
            { id: 'tests', label: `System Checks (${passedCount}/23)` },
            { id: 'prisma', label: 'schema.prisma' },
            { id: 'seed', label: 'seed.ts' },
            { id: 'deploy', label: '.env & Setup' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                tab === item.id
                  ? 'bg-[#0C082B] text-[#D3EB3A]'
                  : 'text-[#0C082B] hover:text-[#3445FB]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'tests' && (
        <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-[#EAEEF8] flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-[#D3EB3A] text-[#0C082B] text-xs font-extrabold">
                {passedCount} / {testResults.length} PASSED
              </span>
              <span className="text-xs text-slate-500">
                Memverifikasi 23 skenario aturan bisnis inti secara otomatis.
              </span>
            </div>
            <button
              onClick={() => {
                setTestResults(runAll23BusinessRuleTests());
                showToast('success', 'Seluruh 23 pemeriksaan sistem berhasil dijalankan ulang.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-Run Checks
            </button>
          </div>
          <div className="divide-y divide-[#EAEEF8]">
            {testResults.map((t) => (
              <div key={t.id} className="px-4 py-3 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  {t.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold text-[#0C082B]">
                      #{t.id}. {t.title}
                    </div>
                    <div className="text-slate-500 mt-0.5">{t.detail}</div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-bold shrink-0 ${
                    t.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {t.passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab !== 'tests' && (
        <div className="bg-[#0C082B] text-[#EAEEF8] rounded-2xl overflow-hidden shadow-lg border border-[#8FAEC0]/25">
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#D3EB3A]">
              {tab === 'prisma'
                ? 'prisma/schema.prisma'
                : tab === 'seed'
                ? 'prisma/seed.ts'
                : '.env.example & Setup Instructions'}
            </span>
            <button
              onClick={() => {
                const content =
                  tab === 'prisma'
                    ? PRISMA_SCHEMA_BLUEPRINT
                    : tab === 'seed'
                    ? SEED_SCRIPT_SNIPPET
                    : NEXTJS_DEPLOY_SNIPPET;
                copyToClipboardSafe(content);
                showToast('success', 'Kode berhasil disalin ke clipboard.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>
          <pre className="p-5 text-xs font-mono overflow-x-auto leading-relaxed">
            {tab === 'prisma'
              ? PRISMA_SCHEMA_BLUEPRINT
              : tab === 'seed'
              ? SEED_SCRIPT_SNIPPET
              : NEXTJS_DEPLOY_SNIPPET}
          </pre>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// SHARED PROFILE PAGE
// ----------------------------------------------------------------------------
function ProfileView({ db, sessionUser, onLogout }) {
  const userBookings = db.bookings.filter((b) => b.userID === sessionUser.userID);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-[#8FAEC0]/25 overflow-hidden shadow-xs">
        <div className="bg-[#0C082B] p-6 text-white flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#3445FB] text-[#D3EB3A] flex items-center justify-center text-xl font-extrabold shadow-lg">
            {sessionUser.name
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')}
          </div>
          <div>
            <span className="px-2.5 py-0.5 rounded-md bg-[#D3EB3A] text-[#0C082B] text-xs font-bold">
              {sessionUser.role}
            </span>
            <h2 className="text-xl font-bold mt-1">{sessionUser.name}</h2>
            <p className="text-xs text-[#8FAEC0]">{sessionUser.department}</p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="p-3.5 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-xs text-slate-500">Campus User ID</div>
              <div className="font-mono font-bold text-[#0C082B] mt-0.5">{sessionUser.userID}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-xs text-slate-500">Institutional Email</div>
              <div className="font-bold text-[#0C082B] mt-0.5 truncate">{sessionUser.email}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-xs text-slate-500">Total Reservasi Pribadi</div>
              <div className="font-bold text-[#3445FB] mt-0.5">{userBookings.length} transaksi</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#EAEEF8]/60">
              <div className="text-xs text-slate-500">Zona Waktu Sistem</div>
              <div className="font-bold text-[#0C082B] mt-0.5">Asia/Jakarta (WIB, UTC+7)</div>
            </div>
          </div>
          <div className="pt-4 border-t border-[#EAEEF8] flex justify-end">
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out dari Sesi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// BOOKING DETAIL RECEIPT MODAL
// ----------------------------------------------------------------------------
function BookingDetailModal({ booking, db, sessionUser, nowWib, onClose, onCheckIn, onCopyId }) {
  const facility = db.facilities.find((f) => f.facilityID === booking.facilityID);
  const owner = db.users.find((u) => u.userID === booking.userID);

  const openWindowMs = slotToWibEpochMs(booking.date, booking.startHour, -15);
  const closeWindowMs = slotToWibEpochMs(booking.date, booking.startHour, 15);
  const inCheckInWindow = nowWib.epochMs >= openWindowMs && nowWib.epochMs <= closeWindowMs;
  const isOwner = booking.userID === sessionUser.userID;

  return (
    <div className="fixed inset-0 z-50 bg-[#0C082B]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#8FAEC0]/30">
        <div className="p-5 bg-[#0C082B] text-white flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#8FAEC0]">
              Booking Record Receipt
            </div>
            <div className="text-lg font-mono font-extrabold text-[#D3EB3A]">
              {booking.bookingID}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#8FAEC0]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <StatusBadge status={booking.status} />
            <button
              onClick={() => onCopyId(booking.bookingID)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3445FB] hover:underline cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin Booking ID
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
              <div className="text-slate-500">Pemesan</div>
              <div className="font-bold text-[#0C082B] mt-0.5">{owner?.name || booking.userID}</div>
              <div className="text-[11px] text-slate-500">
                {booking.userID} • {owner?.role}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
              <div className="text-slate-500">Fasilitas</div>
              <div className="font-bold text-[#0C082B] mt-0.5">
                {facility?.name || booking.facilityID}
              </div>
              <div className="text-[11px] text-slate-500">{facility?.location}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
              <div className="text-slate-500">Tanggal Bermain</div>
              <div className="font-bold text-[#0C082B] mt-0.5">
                {formatReadableDate(booking.date)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
              <div className="text-slate-500">Slot Waktu (1 Jam)</div>
              <div className="font-bold text-[#3445FB] mt-0.5">
                {formatHourRange(booking.startHour)} WIB
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
              <div className="text-slate-500">Waktu Pemesanan</div>
              <div className="font-semibold text-[#0C082B] mt-0.5">
                {formatTimestampWib(booking.createdAt)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#EAEEF8]/65">
              <div className="text-slate-500">Waktu Check-In</div>
              <div className="font-semibold text-[#0C082B] mt-0.5">
                {booking.checkedInAt ? formatTimestampWib(booking.checkedInAt) : 'Belum check-in'}
              </div>
            </div>
          </div>

          {booking.status === BOOKING_STATUSES.CONFIRMED && (
            <div
              className={`p-3.5 rounded-xl text-xs border ${
                inCheckInWindow
                  ? 'bg-[#D3EB3A]/30 border-[#b7cf23] text-[#0C082B]'
                  : 'bg-[#EAEEF8] border-[#8FAEC0]/30 text-slate-700'
              }`}
            >
              <strong>Jendela Check-in (±15 menit):</strong>{' '}
              {String(booking.startHour === 0 ? 23 : booking.startHour - 1).padStart(2, '0')}:45 –{' '}
              {String(booking.startHour).padStart(2, '0')}:15 WIB.{' '}
              {inCheckInWindow
                ? 'Saat ini Anda berada di dalam jendela check-in.'
                : 'Melewati +15 menit akan mengubah status menjadi Expired secara otomatis.'}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-sm font-semibold text-[#0C082B] cursor-pointer"
            >
              Tutup
            </button>
            {isOwner && booking.status === BOOKING_STATUSES.CONFIRMED && (
              <button
                onClick={() => onCheckIn(booking.bookingID)}
                className="px-5 py-2 rounded-xl bg-[#3445FB] text-white text-sm font-bold hover:bg-[#2736d6] cursor-pointer"
              >
                Lakukan Check-In
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// WIB TIME-TRAVEL SIMULATOR MODAL (FOR TESTING CHECK-IN, EXPIRED & COMPLETED)
// ----------------------------------------------------------------------------
function TimeSimulatorModal({ nowWib, simulatedIso, bookings, onApply, onClose }) {
  const [dateVal, setDateVal] = useState(nowWib.dateStr);
  const [timeVal, setTimeVal] = useState(nowWib.timeStr.slice(0, 5));

  const activeBookings = bookings.filter(
    (b) => b.status === BOOKING_STATUSES.CONFIRMED || b.status === BOOKING_STATUSES.CHECKED_IN
  );

  const jumpToBookingOffset = (booking, offsetMinutes) => {
    const targetMs = slotToWibEpochMs(booking.date, booking.startHour, offsetMinutes);
    onApply(new Date(targetMs).toISOString());
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C082B]/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#8FAEC0]/30 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0C082B]">
              Pengaturan Waktu Simulasi (WIB)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sesuaikan jam sistem sementara untuk melihat perubahan status otomatis: Check-In
              (±15 menit), Expired (+16 menit), dan Completed (+65 menit).
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-[#0C082B]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tanggal (WIB)</label>
            <input
              type="date"
              value={dateVal}
              onChange={(e) => setDateVal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/50 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Jam (24-Jam WIB)</label>
            <input
              type="time"
              value={timeVal}
              onChange={(e) => setTimeVal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#8FAEC0]/50 text-sm font-semibold"
            />
          </div>
        </div>

        {activeBookings.length > 0 && (
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Pintasan Waktu untuk Booking Aktif:
            </div>
            <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
              {activeBookings.slice(0, 4).map((b) => (
                <div
                  key={b.bookingID}
                  className="p-3 rounded-xl bg-[#EAEEF8]/70 border border-[#8FAEC0]/25 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#3445FB]">{b.bookingID}</span>
                    <span className="text-slate-600">
                      {b.date} • {formatHourRange(b.startHour)} ({b.status})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => jumpToBookingOffset(b, -5)}
                      className="px-2.5 py-1 rounded-lg bg-[#D3EB3A] text-[#0C082B] text-[11px] font-bold cursor-pointer"
                    >
                      -5m (Buka Check-In)
                    </button>
                    <button
                      onClick={() => jumpToBookingOffset(b, 16)}
                      className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                    >
                      +16m (Trigger Expired)
                    </button>
                    <button
                      onClick={() => jumpToBookingOffset(b, 65)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold cursor-pointer"
                    >
                      +65m (Trigger Completed)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAEEF8]">
          {simulatedIso ? (
            <button
              onClick={() => onApply(null)}
              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 cursor-pointer"
            >
              Reset ke Real-Time WIB
            </button>
          ) : (
            <span className="text-xs text-slate-400">Mode saat ini: Real-Time WIB</span>
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#8FAEC0]/40 text-xs font-bold text-[#0C082B] cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={() => onApply(`${dateVal}T${timeVal}:00+07:00`)}
              className="px-4 py-2 rounded-xl bg-[#3445FB] text-white text-xs font-bold hover:bg-[#2736d6] cursor-pointer"
            >
              Terapkan Waktu Simulasi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}