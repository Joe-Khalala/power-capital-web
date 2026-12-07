import React, { useState, useEffect, useMemo, useCallback } from 'react';

const {
  useState: useAppState,
  useEffect: useAppEffect,
  useMemo: useAppMemo,
  useCallback: useAppCallback
} = React;

function makeIcon(paths, viewBox = '0 0 24 24') {
  return function IconComponent({ className = 'w-4 h-4' }) {
    return (
      <svg
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        {paths}
      </svg>
    );
  };
}

const CheckCircle2 = makeIcon([
  <circle key="c" cx="12" cy="12" r="10" />,
  <path key="p" d="m9 12 2 2 4-4" />
]);
const Phone = makeIcon([
  <path
    key="ph"
    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"
  />
]);
const Mail = makeIcon([
  <rect key="r" width="20" height="16" x="2" y="4" rx="2" />,
  <path key="p" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
]);
const MessageSquare = makeIcon([
  <path key="m" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
]);
const ArrowRight = makeIcon([
  <path key="l" d="M5 12h14" />,
  <path key="a" d="m12 5 7 7-7 7" />
]);
const ArrowLeft = makeIcon([
  <path key="l" d="M19 12H5" />,
  <path key="a" d="m12 19-7-7 7-7" />
]);
const Search = makeIcon([
  <circle key="c" cx="11" cy="11" r="8" />,
  <path key="l" d="m21 21-4.3-4.3" />
]);
const Lock = makeIcon([
  <rect key="r" width="18" height="11" x="3" y="11" rx="2" ry="2" />,
  <path key="p" d="M7 11V7a5 5 0 0 1 10 0v4" />
]);
const LogOut = makeIcon([
  <path key="p1" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />,
  <polyline key="p2" points="16 17 21 12 16 7" />,
  <line key="p3" x1="21" x2="9" y1="12" y2="12" />
]);
const Users = makeIcon([
  <path key="p1" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />,
  <circle key="c1" cx="9" cy="7" r="4" />,
  <path key="p2" d="M22 21v-2a4 4 0 0 0-3-3.87" />,
  <path key="p3" d="M16 3.13a4 4 0 0 1 0 7.75" />
]);
const Briefcase = makeIcon([
  <rect key="r" width="20" height="14" x="2" y="7" rx="2" ry="2" />,
  <path key="p" d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
]);
const Settings = makeIcon([
  <circle key="c" cx="12" cy="12" r="3" />,
  <path
    key="p"
    d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
  />
]);
const History = makeIcon([
  <path key="p1" d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />,
  <path key="p2" d="M3 3v5h5" />,
  <path key="p3" d="M12 7v5l4 2" />
]);
const AlertTriangle = makeIcon([
  <path key="p1" d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />,
  <path key="p2" d="M12 9v4" />,
  <path key="p3" d="M12 17h.01" />
]);
const Eye = makeIcon([
  <path key="p1" d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />,
  <circle key="c" cx="12" cy="12" r="3" />
]);
const EyeOff = makeIcon([
  <path key="p1" d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />,
  <path key="p2" d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />,
  <path key="p3" d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />,
  <line key="l" x1="2" x2="22" y1="2" y2="22" />
]);
const Calculator = makeIcon([
  <rect key="r" width="16" height="20" x="4" y="2" rx="2" />,
  <line key="l1" x1="8" x2="16" y1="6" y2="6" />,
  <line key="l2" x1="16" x2="16" y1="14" y2="18" />,
  <path key="p" d="M16 10h.01" />,
  <path key="p2" d="M12 10h.01" />,
  <path key="p3" d="M8 10h.01" />,
  <path key="p4" d="M12 14h.01" />,
  <path key="p5" d="M8 14h.01" />,
  <path key="p6" d="M12 18h.01" />,
  <path key="p7" d="M8 18h.01" />
]);
const Award = makeIcon([
  <circle key="c" cx="12" cy="8" r="6" />,
  <path key="p1" d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
]);
const Sparkles = makeIcon([
  <path
    key="p1"
    d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"
  />
]);
const Check = makeIcon([<polyline key="p" points="20 6 9 17 4 12" />]);
const RefreshCw = makeIcon([
  <path key="p1" d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />,
  <path key="p2" d="M21 3v5h-5" />,
  <path key="p3" d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />,
  <path key="p4" d="M8 16H3v5" />
]);
const Send = makeIcon([
  <path key="p1" d="m22 2-7 20-4-9-9-4Z" />,
  <path key="p2" d="M22 2 11 13" />
]);
const ChevronRight = makeIcon([<path key="p" d="m9 18 6-6-6-6" />]);
const Download = makeIcon([
  <path key="p1" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />,
  <polyline key="p2" points="7 10 12 15 17 10" />,
  <line key="p3" x1="12" x2="12" y1="15" y2="3" />
]);
const Cloud = makeIcon([
  <path key="p" d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
]);
const Share2 = makeIcon([
  <circle key="c1" cx="18" cy="5" r="3" />,
  <circle key="c2" cx="6" cy="12" r="3" />,
  <circle key="c3" cx="18" cy="19" r="3" />,
  <line key="l1" x1="8.59" x2="15.42" y1="13.51" y2="17.49" />,
  <line key="l2" x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
]);

// ============================================================================
// 0. SUPABASE SHARED CLOUD DATABASE CONFIGURATION (CROSS-DEVICE SYNC)
// ============================================================================

const SUPABASE_URL = 'https://ezthyijhwpeqmahuwqbs.supabase.co';

const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6dGh5aWpod3BlcW1haHV3cWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMDUyNzUsImV4cCI6MjExMTc4MTI3NX0.a0_vPZBIs5saVdluPqcYE4LCQtv-Dmv2wz5XTg2whQQ';
const SUPABASE_TABLE = 'loan_applications';
const STAFF_ROSTER_DOC_ID = 'pc-system-staff-roster-v1';

function isSupabaseConfigured() {
  return (
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_ANON_KEY.includes('PASTE_YOUR_SUPABASE_ANON_PUBLIC_JWT_KEY_HERE')
  );
}

function getSupabaseHeaders() {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };
}

async function fetchSupabaseApplications() {
  if (!isSupabaseConfigured()) return null;
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?select=id,reference_number,status,submitted_at,updated_at,payload&order=submitted_at.desc`,
    {
      method: 'GET',
      headers: getSupabaseHeaders()
    }
  );
  if (!response.ok) {
    throw new Error(`Supabase fetch failed (${response.status})`);
  }
  const rows = await response.json();
  if (!Array.isArray(rows)) return [];
  return rows
    .filter(row => row?.id !== STAFF_ROSTER_DOC_ID)
    .map(row => {
      const payload = row?.payload || {};
      return {
        ...payload,
        id: row.id || payload.id,
        referenceNumber: row.reference_number || payload.referenceNumber,
        status: row.status || payload.status || 'Application Received',
        submittedAt: row.submitted_at || payload.submittedAt,
        updatedAt: row.updated_at || payload.updatedAt
      };
    })
    .filter(item => Boolean(item.id && item.referenceNumber));
}

async function fetchSupabaseStaffRoster() {
  if (!isSupabaseConfigured()) return null;
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(STAFF_ROSTER_DOC_ID)}&select=id,payload`,
    {
      method: 'GET',
      headers: getSupabaseHeaders()
    }
  );
  if (!response.ok) return null;
  const rows = await response.json();
  const roster = rows?.[0]?.payload?.staffMembers;
  return Array.isArray(roster) && roster.length > 0 ? roster : null;
}

async function upsertSupabaseStaffRoster(staffList) {
  if (!isSupabaseConfigured() || !Array.isArray(staffList)) return false;
  const nowIso = new Date().toISOString();
  const body = {
    id: STAFF_ROSTER_DOC_ID,
    reference_number: 'SYSTEM-STAFF-ROSTER',
    status: 'System Config',
    submitted_at: nowIso,
    updated_at: nowIso,
    payload: {
      staffMembers: staffList
    }
  };
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?on_conflict=id`, {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'resolution=merge-duplicates,return=representation'
    },
    body: JSON.stringify(body)
  });
  return response.ok;
}

async function upsertSupabaseApplication(application) {
  if (!isSupabaseConfigured() || !application?.id) return false;
  const body = {
    id: application.id,
    reference_number: application.referenceNumber,
    status: application.status || 'Application Received',
    submitted_at: application.submittedAt || new Date().toISOString(),
    updated_at: application.updatedAt || new Date().toISOString(),
    payload: application
  };
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?on_conflict=id`, {
    method: 'POST',
    headers: {
      ...getSupabaseHeaders(),
      Prefer: 'resolution=merge-duplicates,return=representation'
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    throw new Error(`Supabase save failed (${response.status})`);
  }
  return true;
}

async function deleteSupabaseApplication(applicationId) {
  if (!isSupabaseConfigured() || !applicationId) return false;
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(applicationId)}`,
    {
      method: 'DELETE',
      headers: getSupabaseHeaders()
    }
  );
  if (!response.ok) {
    throw new Error(`Supabase delete failed (${response.status})`);
  }
  return true;
}

// ============================================================================
// 1. CONSTANTS, SEED DATA & WORKFLOW CONFIGURATION
// ============================================================================

const REQUIRED_APPLICATION_STATUSES = [
  'Application Received',
  'Under Review',
  'Additional Information Required',
  'Approved',
  'Rejected',
  'Awaiting Agreement',
  'Awaiting Disbursement',
  'Disbursed',
  'Completed'
];

const GHANA_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Upper East',
  'Upper West',
  'Northern',
  'Savannah',
  'North East',
  'Bono',
  'Bono East',
  'Ahafo',
  'Central',
  'Eastern',
  'Volta',
  'Oti',
  'Western',
  'Western North'
];

const INITIAL_PRODUCTS = [
  {
    id: 'prod-personal',
    name: 'Personal Loans',
    tagline: 'Flexible personal financing for salaried workers and professionals.',
    minAmount: 1000,
    maxAmount: 3000,
    minMonths: 3,
    maxMonths: 3,
    monthlyRate: 5.0,
    processingFeePercent: 1.0,
    features: ['3-month fixed tenor', '5% monthly rate & 1% processing fee', 'GHC 1,000 – GHC 3,000 range']
  },
  {
    id: 'prod-business',
    name: 'Business Loans',
    tagline: 'Working capital and expansion support for businesses across Ghana.',
    minAmount: 3000,
    maxAmount: 10000,
    minMonths: 3,
    maxMonths: 3,
    monthlyRate: 5.0,
    processingFeePercent: 1.0,
    features: ['3-month fixed tenor', '5% monthly rate & 1% processing fee', 'GHC 3,000 – GHC 10,000 range']
  },
  {
    id: 'prod-emergency',
    name: 'Emergency Loans',
    tagline: 'Urgent medical, family, or essential household expense coverage.',
    minAmount: 500,
    maxAmount: 5000,
    minMonths: 3,
    maxMonths: 3,
    monthlyRate: 5.0,
    processingFeePercent: 1.0,
    features: ['3-month fixed tenor', '5% monthly rate & 1% processing fee', 'GHC 500 – GHC 5,000 range']
  },
  {
    id: 'prod-salary',
    name: 'Salary Loans',
    tagline: 'Structured 3-month liquidity support for salaried employees.',
    minAmount: 1000,
    maxAmount: 5000,
    minMonths: 3,
    maxMonths: 3,
    monthlyRate: 5.0,
    processingFeePercent: 1.0,
    features: ['3-month fixed tenor', '5% monthly rate & 1% processing fee', 'GHC 1,000 – GHC 5,000 range']
  },
  {
    id: 'prod-sme',
    name: 'SME Loans',
    tagline: 'Dedicated working capital and growth support for small and medium enterprises.',
    minAmount: 3000,
    maxAmount: 10000,
    minMonths: 3,
    maxMonths: 3,
    monthlyRate: 5.0,
    processingFeePercent: 1.0,
    features: ['3-month fixed tenor', '5% monthly rate & 1% processing fee', 'GHC 3,000 – GHC 10,000 range']
  }
];

const INITIAL_STAFF = [
  {
    id: 'st-1',
    name: 'Abigail Engsaar',
    email: 'powercapitalloans@gmail.com',
    password: 'PCAdminAbigail2026!',
    role: 'Administrator',
    active: true
  },
  {
    id: 'st-2',
    name: 'Yaro Joseph',
    email: 'yaro.joseph@powercapital.com.gh',
    password: 'PCAdminJoseph2026!',
    role: 'Administrator',
    active: true
  },
  {
    id: 'st-3',
    name: 'Kwame Asante',
    email: 'kwame.asante@powercapital.com.gh',
    password: 'PC-Staff#Kwame2026!',
    role: 'Credit Officer',
    active: true
  }
];

const INITIAL_APPLICATIONS = [
  {
    id: 'app-101',
    referenceNumber: 'PC-GH-2026-104905',
    submittedAt: '2026-11-07T11:20:00.000Z',
    updatedAt: '2026-11-09T16:40:00.000Z',
    status: 'Approved',
    assignedOfficer: 'Kwame Asante',
    publicNote: 'Application approved. Please review the Loan Agreement terms prior to disbursement.',
    archived: false,
    emailDeliveries: [],
    smsDeliveries: [],
    whatsappDeliveries: [],
    repaymentLedger: {
      amountPaid: 35000,
      remainingBalance: 0,
      fullPaymentDone: true,
      deadlineDate: '2027-06-15'
    },
    personal: {
      fullName: 'Akosua Serwaa Boateng',
      dob: '1985-09-22',
      gender: 'Female',
      ghanaCard: 'GHA-519034812-1',
      phone: '0551987654',
      whatsapp: '0551987654',
      email: 'akosua.enterprise@example.com',
      address: 'Plot 28, Asafo Market Road',
      region: 'Ashanti',
      town: 'Kumasi',
      maritalStatus: 'Married'
    },
    employment: {
      status: 'Business owner',
      employerName: 'Serwaa Wholesale Ventures',
      occupation: 'Merchant',
      monthlyIncome: 14500,
      monthlyExpenses: 5500,
      yearsInRole: '6'
    },
    loan: {
      productId: 'prod-business',
      productName: 'Business Loans',
      amount: 35000,
      purpose: 'Business expansion',
      repaymentPeriod: 3,
      repaymentFrequency: 'Monthly'
    },
    disbursement: {
      method: 'Bank Account',
      momoNetwork: 'MTN Mobile Money',
      momoNumber: '',
      bankName: 'GCB Bank PLC',
      bankAccountName: 'Serwaa Wholesale Ventures',
      bankAccountNumber: '6011130009482'
    },
    guarantor: {
      fullName: 'Kofi Owusu-Ansah',
      relationship: 'Business Partner',
      phone: '0244881122',
      ghanaCard: 'GHA-612094518-3',
      occupation: 'Distributor',
      address: 'Plot 12, Adum Commercial Area, Kumasi'
    },
    declarations: {
      accurateInfo: true,
      termsAccepted: true,
      noGuaranteeUnderstood: true
    },
    notes: [
      {
        id: 'n-2',
        author: 'Kwame Asante (Credit Officer)',
        timestamp: '2026-11-09T16:40:00.000Z',
        text: 'Strong 6-month bank turnover verified. Approved for GHS 35,000.'
      }
    ],
    history: [
      {
        id: 'h-3',
        from: 'Draft',
        to: 'Application Received',
        by: 'Applicant Portal',
        at: '2026-11-07T11:20:00.000Z',
        note: 'Submitted online.'
      },
      {
        id: 'h-4',
        from: 'Application Received',
        to: 'Approved',
        by: 'Kwame Asante (Credit Officer)',
        at: '2026-11-09T16:40:00.000Z',
        note: 'Approved for GHS 35,000.'
      }
    ]
  },
  {
    id: 'app-102',
    referenceNumber: 'PC-GH-2026-104918',
    submittedAt: '2026-11-18T09:15:00.000Z',
    updatedAt: '2026-11-18T09:15:00.000Z',
    status: 'Under Review',
    assignedOfficer: 'Abigail Engsaar',
    publicNote: 'Application is currently undergoing initial credit verification.',
    archived: false,
    emailDeliveries: [],
    smsDeliveries: [],
    whatsappDeliveries: [],
    repaymentLedger: {
      amountPaid: 0,
      remainingBalance: 15000,
      fullPaymentDone: false,
      deadlineDate: '2027-04-10'
    },
    personal: {
      fullName: 'Daniel Mensah-Bonsu',
      dob: '1991-04-14',
      gender: 'Male',
      ghanaCard: 'GHA-728401923-4',
      phone: '0244778899',
      whatsapp: '0244778899',
      email: 'd.mensahbonsu@example.com',
      address: 'House 14, East Legon',
      region: 'Greater Accra',
      town: 'Accra',
      maritalStatus: 'Single'
    },
    employment: {
      status: 'Salaried Employee',
      employerName: 'Volta Grid Engineering Ltd',
      occupation: 'Electrical Engineer',
      monthlyIncome: 8200,
      monthlyExpenses: 3100,
      yearsInRole: '4'
    },
    loan: {
      productId: 'prod-personal',
      productName: 'Personal Loans',
      amount: 15000,
      purpose: 'Home improvement',
      repaymentPeriod: 3,
      repaymentFrequency: 'Monthly'
    },
    disbursement: {
      method: 'Mobile Money',
      momoNetwork: 'MTN Mobile Money',
      momoNumber: '0244778899',
      bankName: '',
      bankAccountName: '',
      bankAccountNumber: ''
    },
    guarantor: {
      fullName: 'Grace Mensah-Bonsu',
      relationship: 'Spouse / Family Member',
      phone: '0208112233',
      ghanaCard: 'GHA-809123456-7',
      occupation: 'Senior Nurse',
      address: 'House 14, East Legon, Accra'
    },
    declarations: {
      accurateInfo: true,
      termsAccepted: true,
      noGuaranteeUnderstood: true
    },
    notes: [],
    history: [
      {
        id: 'h-5',
        from: 'Draft',
        to: 'Application Received',
        by: 'Applicant Portal',
        at: '2026-11-18T09:15:00.000Z',
        note: 'Submitted online.'
      }
    ]
  }
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'aud-seed-1',
    timestamp: '2026-11-09T16:40:00.000Z',
    actor: 'Kwame Asante (Credit Officer)',
    action: 'STATUS_UPDATE',
    target: 'PC-GH-2026-104905',
    details: 'Updated application status to Approved.'
  }
];

// ============================================================================
// 2. FORMATTING, MESSAGING & GATEWAY HELPERS
// ============================================================================

function formatGHS(value) {
  const num = Number(value || 0);
  return `GHS ${num.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatSubmissionDate(isoString) {
  if (!isoString) return 'N/A';
  try {
    return new Date(isoString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return String(isoString);
  }
}

function formatGhanaPhoneForMessaging(rawPhone = '') {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('233')) return digits;
  if (digits.startsWith('0') && digits.length === 10) {
    return `233${digits.slice(1)}`;
  }
  return digits;
}

function getStatusBadgeClass(status = '') {
  switch (status) {
    case 'Approved':
    case 'Disbursed':
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
    case 'Rejected':
      return 'bg-red-500/15 text-red-300 border border-red-500/30';
    case 'Additional Information Required':
      return 'bg-orange-500/15 text-orange-300 border border-orange-500/30';
    default:
      return 'bg-[#D4AF37]/15 text-[#F5D77F] border border-[#D4AF37]/30';
  }
}

function getStatusNextSteps(status, infoMessage = '') {
  const customInfo = infoMessage ? ` Note: ${infoMessage}.` : '';
  switch (status) {
    case 'Application Received':
      return 'Your application is queued for initial intake and completeness verification. Please note that your loan application is subject to 5 working days before disbursement.';
    case 'Under Review':
      return 'Our credit assessment team is currently reviewing your application and supporting details.';
    case 'Additional Information Required':
      return `Please provide the requested information or supporting documents so we can continue your assessment.${customInfo}`;
    case 'Approved':
      return 'Congratulations! Your loan application has been approved. Our team will contact you with next steps.';
    case 'Rejected':
      return 'After careful review, we are unable to approve this application at this time.';
    case 'Awaiting Agreement':
      return 'Please review and complete the Power Capital Loan Agreement terms before disbursement.';
    case 'Awaiting Disbursement':
      return 'Your loan agreement is being finalized for payout processing.';
    case 'Disbursed':
      return 'Your approved loan funds have been disbursed. Please follow your agreed repayment schedule.';
    case 'Completed':
      return 'Your loan facility has been marked as completed. Thank you for banking with Power Capital.';
    default:
      return 'Please contact Power Capital using your application reference number for assistance.';
  }
}

function buildApplicantDirectMessage(application, customNote = '') {
  const name = application?.personal?.fullName || 'Applicant';
  const ref = application?.referenceNumber || '';
  const status = application?.status || 'Application Received';
  const nextSteps = getStatusNextSteps(status, customNote || application?.publicNote || '');
  return [
    `Hello ${name},`,
    `Update from POWER CAPITAL regarding your loan application (${ref}):`,
    `Current Status: ${status}.`,
    nextSteps,
    `Tel: 0200842320 | WhatsApp: 0598509033.`
  ].join('\n');
}

function sanitizeEmailErrorMessage(rawMessage = '') {
  return String(rawMessage || 'Delivery failed')
    .replace(/GHA-[A-Z0-9-]+/gi, '[REDACTED_ID]')
    .replace(/\b\d{10,16}\b/g, '[REDACTED_NUMBER]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
    .slice(0, 220);
}

function normalizeSmtpRelayUrl(rawUrl) {
  let cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) return '';
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }
  return cleanUrl.replace(/\/+$/, '');
}

function normalizeSmsGatewayUrl(rawUrl) {
  let cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) return '';
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }
  return cleanUrl.replace(/\/+$/, '');
}

function normalizeWhatsAppGatewayUrl(rawUrl) {
  let cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) return '';
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }
  return cleanUrl.replace(/\/+$/, '');
}

async function dispatchAutomaticSms({
  endpointUrl,
  provider = 'custom-webhook',
  senderId = 'PowerCap',
  to,
  message,
  referenceNumber,
  eventType = 'DIRECT_AUTOMATIC_SMS',
  timeoutMs = 25000
}) {
  const cleanUrl = normalizeSmsGatewayUrl(endpointUrl);
  if (!cleanUrl) {
    throw new Error('Automatic SMS Gateway URL is not configured in System & Gateway Config.');
  }
  const intlDigits = formatGhanaPhoneForMessaging(to);
  if (!intlDigits) {
    throw new Error('Recipient phone number is missing or invalid.');
  }
  const cleanMessage = String(message || '').trim();
  if (!cleanMessage) {
    throw new Error('SMS message content is empty.');
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: eventType,
        eventType,
        provider,
        senderId: String(senderId || 'PowerCap').slice(0, 11),
        to: intlDigits,
        phone: intlDigits,
        message: cleanMessage,
        text: cleanMessage,
        referenceNumber: referenceNumber || ''
      }),
      ...(controller ? { signal: controller.signal } : {})
    });

    if (timer) clearTimeout(timer);

    let responseData = {};
    try {
      responseData = await response.json();
    } catch {
      responseData = {};
    }

    if (!response.ok || responseData.ok === false || responseData.success === false) {
      throw new Error(
        responseData.error || responseData.message || `SMS gateway returned HTTP ${response.status}`
      );
    }

    return {
      delivered: true,
      messageId: responseData.messageId || responseData.id || `sms-${Date.now()}`,
      to: intlDigits
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new Error('SMS gateway request timed out.');
    }
    throw new Error(
      sanitizeEmailErrorMessage(err?.message || 'Failed to send automatic SMS via gateway.')
    );
  }
}

async function dispatchAutomaticWhatsApp({
  endpointUrl,
  provider = 'custom-webhook',
  to,
  message,
  referenceNumber,
  eventType = 'DIRECT_AUTOMATIC_WHATSAPP',
  timeoutMs = 25000
}) {
  const cleanUrl = normalizeWhatsAppGatewayUrl(endpointUrl);
  if (!cleanUrl) {
    throw new Error('Automatic WhatsApp Gateway URL is not configured in System & Gateway Config.');
  }
  const intlDigits = formatGhanaPhoneForMessaging(to);
  if (!intlDigits) {
    throw new Error('Recipient WhatsApp/phone number is missing or invalid.');
  }
  const cleanMessage = String(message || '').trim();
  if (!cleanMessage) {
    throw new Error('WhatsApp message content is empty.');
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: eventType,
        eventType,
        provider,
        to: intlDigits,
        phone: intlDigits,
        whatsapp: intlDigits,
        message: cleanMessage,
        text: cleanMessage,
        referenceNumber: referenceNumber || ''
      }),
      ...(controller ? { signal: controller.signal } : {})
    });

    if (timer) clearTimeout(timer);

    let responseData = {};
    try {
      responseData = await response.json();
    } catch {
      responseData = {};
    }

    if (!response.ok || responseData.ok === false || responseData.success === false) {
      throw new Error(
        responseData.error ||
          responseData.message ||
          `WhatsApp gateway returned HTTP ${response.status}`
      );
    }

    return {
      delivered: true,
      messageId: responseData.messageId || responseData.id || `wa-${Date.now()}`,
      to: intlDigits
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new Error('WhatsApp gateway request timed out.');
    }
    throw new Error(
      sanitizeEmailErrorMessage(err?.message || 'Failed to send automatic WhatsApp via gateway.')
    );
  }
}

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildOfficialLogoSvgHtml(className = '') {
  return `<svg viewBox="0 0 64 64" class="${className}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="pcFormGoldMain" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFF0B8" />
        <stop offset="30%" stop-color="#E6BD4A" />
        <stop offset="65%" stop-color="#C9961A" />
        <stop offset="100%" stop-color="#8C6207" />
      </linearGradient>
      <linearGradient id="pcFormGoldDark" x1="14" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#D4AF37" />
        <stop offset="100%" stop-color="#6E4B04" />
      </linearGradient>
    </defs>
    <path d="M37 8C20.5 8 10 19.5 10 33.5C10 47.2 20.8 56.5 36.5 55.8C24.5 53.6 16.5 44.8 16.5 33.5C16.5 21.8 24.8 12.2 37 8Z" fill="url(#pcFormGoldMain)" />
    <path d="M47.5 22.8C45.2 19.5 41.3 17.5 36.8 17.5C29.4 17.5 24 23.2 24 31C24 38.8 29.4 44.5 36.8 44.5C41.8 44.5 45.9 42.1 48 38.2L43.6 35.8C42.2 38.4 39.7 39.9 36.8 39.9C32 39.9 28.8 36.2 28.8 31C28.8 25.8 32 22.1 36.8 22.1C39.6 22.1 42 23.5 43.4 25.8L47.5 22.8Z" fill="url(#pcFormGoldDark)" />
    <path d="M19.5 14.5H31.8C37.6 14.5 41.2 17.7 41.2 22.7C41.2 27.7 37.6 30.9 31.8 30.9H25.8V42.5H28V44.2H19.5V42.5H21.4V16.2H19.5V14.5ZM25.8 28.6H31.2C34.8 28.6 36.8 26.5 36.8 22.7C36.8 18.9 34.8 16.8 31.2 16.8H25.8V28.6Z" fill="url(#pcFormGoldMain)" />
    <rect x="33.5" y="34.2" width="2.3" height="4.8" rx="0.4" fill="url(#pcFormGoldMain)" />
    <rect x="36.8" y="32.2" width="2.3" height="6.8" rx="0.4" fill="url(#pcFormGoldMain)" />
    <rect x="40.1" y="30.0" width="2.3" height="9.0" rx="0.4" fill="url(#pcFormGoldMain)" />
    <rect x="43.4" y="27.6" width="2.3" height="11.4" rx="0.4" fill="url(#pcFormGoldMain)" />
    <path d="M32.5 40.8C39.5 38.8 46.2 34.6 51.5 28.5L49.4 26.8L55.5 25.5L54.4 31.6L52.6 29.9C47.1 36.2 40.2 40.2 32.5 40.8Z" fill="url(#pcFormGoldMain)" />
  </svg>`;
}

function buildHardcopyFormHtml({ personal, products, referenceNumber = '' }) {
  const generatedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const productRowsHtml = (products || [])
    .map(
      p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>GHS ${Number(p.minAmount || 0).toLocaleString()} – GHS ${Number(p.maxAmount || 0).toLocaleString()}</td>
        <td>${p.minMonths} – ${p.maxMonths} Months</td>
        <td>${p.monthlyRate}% / mo</td>
        <td>${p.processingFeePercent}%</td>
      </tr>`
    )
    .join('');

  const headerLogoHtml = buildOfficialLogoSvgHtml('header-logo-svg');
  const watermarkLogoHtml = buildOfficialLogoSvgHtml('watermark-logo-svg');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>POWER CAPITAL — Hardcopy Loan Application Form</title>
<style>
  @page { size: A4; margin: 12mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 14px; background: #ffffff; font-size: 11.5px; line-height: 1.4; }
  .sheet { position: relative; overflow: hidden; max-width: 820px; margin: 0 auto; border: 2px solid #111827; padding: 18px; border-radius: 8px; background: #ffffff; }
  .sheet-content { position: relative; z-index: 2; }
  .bg-watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-18deg); z-index: 1; pointer-events: none; opacity: 0.08; }
  .watermark-logo-svg { width: 420px; height: 420px; }
  .header { display: flex; justify-content: space-between; align-items: center; gap: 14px; border-bottom: 3px solid #D4AF37; margin-bottom: 14px; background: linear-gradient(180deg, #161616 0%, #050505 100%); color: #FFFFFF; padding: 12px 16px; border-radius: 6px; }
  .brand-lockup { display: flex; align-items: center; gap: 12px; }
  .header-logo-badge { width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(180deg, #161616 0%, #050505 100%); border: 1px solid rgba(212, 175, 55, 0.65); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .header-logo-svg { width: 44px; height: 44px; }
  .brand { font-size: 20px; font-weight: 900; letter-spacing: 0.04em; }
  .brand span { color: #D4AF37; }
  .tagline { font-size: 11px; color: #F5D77F; font-style: italic; margin-top: 2px; }
  .meta-right { text-align: right; font-size: 11px; color: #E5E7EB; }
  .ref-box { background: #FFFDF5; border: 1.5px solid #D4AF37; padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
  h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; background: #F3F4F6; border-left: 4px solid #D4AF37; padding: 5px 10px; margin: 13px 0 8px; color: #111827; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; }
  .field { border-bottom: 1px dotted #9CA3AF; padding: 4px 2px; min-height: 19px; }
  .label { font-weight: 700; color: #374151; }
  .val { color: #111827; margin-left: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 11px; }
  th, td { border: 1px solid #D1D5DB; padding: 5px 8px; text-align: left; }
  th { background: #F9FAFB; font-weight: 700; }
  .sig-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin-top: 20px; }
  .sig-line { border-top: 1px solid #111827; padding-top: 5px; font-size: 11px; color: #374151; }
  .footer { margin-top: 14px; padding-top: 8px; border-top: 1px solid #E5E7EB; font-size: 10px; color: #4B5563; display: flex; justify-content: space-between; }
  @media print {
    body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .sheet { border: 1px solid #111827; }
    .bg-watermark { opacity: 0.07; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <div class="bg-watermark" aria-hidden="true">${watermarkLogoHtml}</div>
  <div class="no-print" style="max-width:820px;margin:0 auto 12px;text-align:right;">
    <button onclick="window.print()" style="background:#111827;color:#D4AF37;border:1px solid #D4AF37;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="sheet-content">
      <div class="header">
        <div class="brand-lockup">
          <div class="header-logo-badge">${headerLogoHtml}</div>
          <div>
            <div class="brand">POWER <span>CAPITAL</span></div>
            <div class="tagline">Building Wealth with Trust — Official Loan Application Form</div>
          </div>
        </div>
        <div class="meta-right">
          <div><strong>Date:</strong> ${escapeHtml(generatedDate)}</div>
          <div><strong>Tel:</strong> 0200842320 | <strong>WhatsApp:</strong> 0598509033</div>
          <div><strong>Email:</strong> powercapitalloans@gmail.com</div>
        </div>
      </div>

      <div class="ref-box">
        <div><strong>Application Reference:</strong> ${escapeHtml(referenceNumber || 'To Be Assigned Upon Submission')}</div>
        <div><strong>Standard Terms:</strong> 3 Months Tenor &bull; 5% Monthly Rate &bull; 1% Processing Fee</div>
      </div>

      <h2>Section A: Approved Loan Categories & Terms</h2>
      <table>
        <thead>
          <tr>
            <th>Loan Facility</th>
            <th>Amount Range</th>
            <th>Tenor</th>
            <th>Monthly Rate</th>
            <th>Processing Fee</th>
          </tr>
        </thead>
        <tbody>${productRowsHtml}</tbody>
      </table>

      <h2>Section B: Applicant Personal Information</h2>
      <div class="grid-2">
        <div class="field"><span class="label">Full Legal Name:</span> <span class="val">${escapeHtml(personal?.fullName)}</span></div>
        <div class="field"><span class="label">Gender:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Date of Birth:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Marital Status:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Ghana Card No.:</span> <span class="val">${escapeHtml(personal?.ghanaCard)}</span></div>
        <div class="field"><span class="label">Phone Number:</span> <span class="val">${escapeHtml(personal?.phone)}</span></div>
        <div class="field"><span class="label">Email Address:</span> <span class="val">${escapeHtml(personal?.email)}</span></div>
        <div class="field"><span class="label">Residential Address:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Region:</span> <span class="val"></span></div>
        <div class="field"><span class="label">City / Town:</span> <span class="val"></span></div>
      </div>

      <h2>Section C: Employment & Income Details</h2>
      <div class="grid-2">
        <div class="field"><span class="label">Employment Status:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Employer / Business:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Occupation / Role:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Net Monthly Income (GHS):</span> <span class="val"></span></div>
        <div class="field"><span class="label">Monthly Expenses (GHS):</span> <span class="val"></span></div>
        <div class="field"><span class="label">Years in Role / Business:</span> <span class="val"></span></div>
      </div>

      <h2>Section D: Requested Loan & Disbursement Details</h2>
      <div class="grid-2">
        <div class="field"><span class="label">Loan Facility:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Requested Amount (GHS):</span> <span class="val"></span></div>
        <div class="field"><span class="label">Repayment Period:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Loan Purpose:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Disbursement Method:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Account / MoMo Details:</span> <span class="val"></span></div>
      </div>

      <h2>Section E: Guarantor Details & Undertaking</h2>
      <div class="grid-2">
        <div class="field"><span class="label">Guarantor Full Name:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Relationship to Applicant:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Guarantor Phone Number:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Guarantor Ghana Card No.:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Occupation / Employer:</span> <span class="val"></span></div>
        <div class="field"><span class="label">Residential / Work Address:</span> <span class="val"></span></div>
      </div>
      <div class="sig-grid" style="margin-top:16px;">
        <div class="sig-line">Guarantor Signature &amp; Date</div>
        <div class="sig-line">Guarantor Witness / ID Verified By</div>
      </div>

      <h2>Section F: Applicant Declaration & Signatures</h2>
      <p style="font-size:11px;color:#374151;margin:6px 0 10px;">
        I declare that the information provided above is true and complete to the best of my knowledge, and I understand that submitting this form does not guarantee loan approval.
      </p>
      <div class="sig-grid">
        <div class="sig-line">Applicant Signature &amp; Date</div>
        <div class="sig-line">Power Capital Credit Officer Verification &amp; Stamp</div>
      </div>

      <div class="footer">
        <span>POWER CAPITAL — Building Wealth with Trust</span>
        <span>Hardcopy Form Ref: ${escapeHtml(referenceNumber || 'BLANK-HARDCOPY')}</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function openPrintableHardcopyForm({ personal, products, referenceNumber = '' }) {
  const htmlContent = buildHardcopyFormHtml({ personal, products, referenceNumber });
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) return;
  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    try {
      printWindow.print();
    } catch {}
  }, 250);
}

let pdfLibLoaderPromise = null;

function loadPdfLibLibrary() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('PDF generation requires a browser environment.'));
  }
  if (window.PDFLib) {
    return Promise.resolve(window.PDFLib);
  }
  if (pdfLibLoaderPromise) {
    return pdfLibLoaderPromise;
  }
  pdfLibLoaderPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-pdflib="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.PDFLib));
      existingScript.addEventListener('error', () =>
        reject(new Error('Failed to load PDF library.'))
      );
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';
    script.async = true;
    script.setAttribute('data-pdflib', 'true');
    script.onload = () => {
      if (window.PDFLib) {
        resolve(window.PDFLib);
      } else {
        reject(new Error('PDFLib unavailable after script load.'));
      }
    };
    script.onerror = () => {
      pdfLibLoaderPromise = null;
      reject(new Error('Unable to load pdf-lib from CDN.'));
    };
    document.head.appendChild(script);
  });
  return pdfLibLoaderPromise;
}

async function generateEditableHardcopyPdfBlob({ personal, products, referenceNumber = '' }) {
  const PDFLib = await loadPdfLibLibrary();
  const { PDFDocument, StandardFonts, rgb } = PDFLib;

  const pdfDoc = await PDFDocument.create();
  const form = pdfDoc.getForm();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // Colors
  const cBlack = rgb(0.04, 0.04, 0.04);
  const cGold = rgb(0.83, 0.69, 0.22);
  const cGoldLight = rgb(0.96, 0.84, 0.5);
  const cCream = rgb(1, 0.99, 0.95);
  const cGrayBg = rgb(0.95, 0.96, 0.97);
  const cBorder = rgb(0.75, 0.78, 0.82);
  const cTextDark = rgb(0.08, 0.1, 0.14);
  const cTextMuted = rgb(0.32, 0.35, 0.4);
  const cWhite = rgb(1, 1, 1);

  // A4 Portrait: 595.28 x 841.89 pts
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 32;
  const contentWidth = pageWidth - margin * 2;

  const page1 = pdfDoc.addPage([pageWidth, pageHeight]);
  const generatedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  // Outer border on Page 1
  page1.drawRectangle({
    x: margin - 6,
    y: margin - 6,
    width: contentWidth + 12,
    height: pageHeight - (margin - 6) * 2,
    borderColor: cTextDark,
    borderWidth: 1.2
  });

  // Header Banner
  const headerH = 56;
  const headerY = pageHeight - margin - headerH;
  page1.drawRectangle({
    x: margin,
    y: headerY,
    width: contentWidth,
    height: headerH,
    color: cBlack,
    borderColor: cGold,
    borderWidth: 1.5
  });

  page1.drawText('POWER CAPITAL', {
    x: margin + 14,
    y: headerY + 32,
    size: 16,
    font: fontBold,
    color: cGold
  });
  page1.drawText('Building Wealth with Trust — Editable Loan Application Form', {
    x: margin + 14,
    y: headerY + 15,
    size: 8.5,
    font: fontItalic,
    color: cGoldLight
  });

  page1.drawText(`Date: ${generatedDate}`, {
    x: pageWidth - margin - 165,
    y: headerY + 37,
    size: 8,
    font: fontRegular,
    color: cWhite
  });
  page1.drawText('Tel: 0200842320 | WhatsApp: 0598509033', {
    x: pageWidth - margin - 165,
    y: headerY + 24,
    size: 8,
    font: fontRegular,
    color: cWhite
  });
  page1.drawText('Email: powercapitalloans@gmail.com', {
    x: pageWidth - margin - 165,
    y: headerY + 11,
    size: 8,
    font: fontRegular,
    color: cGoldLight
  });

  // Reference & Terms Strip
  let cursorY = headerY - 28;
  page1.drawRectangle({
    x: margin,
    y: cursorY,
    width: contentWidth,
    height: 22,
    color: cCream,
    borderColor: cGold,
    borderWidth: 1
  });
  page1.drawText(
    `Application Ref: ${referenceNumber || 'To Be Assigned'}   |   Standard Terms: 3 Months Tenor • 5% Monthly Rate • 1% Processing Fee`,
    {
      x: margin + 10,
      y: cursorY + 7.5,
      size: 8.2,
      font: fontBold,
      color: cTextDark
    }
  );

  // Helper to draw section header
  const drawSectionHeader = (page, y, title) => {
    const barH = 18;
    page.drawRectangle({
      x: margin,
      y: y - barH,
      width: contentWidth,
      height: barH,
      color: cGrayBg
    });
    page.drawRectangle({
      x: margin,
      y: y - barH,
      width: 3.5,
      height: barH,
      color: cGold
    });
    page.drawText(title, {
      x: margin + 10,
      y: y - 12.5,
      size: 8.5,
      font: fontBold,
      color: cTextDark
    });
    return y - barH - 8;
  };

  // Helper to add editable text field with label
  const addEditableField = (
    page,
    { fieldName, label, x, y, width, initialValue = '', multiline = false, height = 19 }
  ) => {
    page.drawText(label, {
      x,
      y: y + height + 2.5,
      size: 7.5,
      font: fontBold,
      color: cTextMuted
    });
    const textField = form.createTextField(fieldName);
    if (initialValue) {
      textField.setText(String(initialValue));
    }
    if (multiline) {
      textField.enableMultiline();
    }
    textField.addToPage(page, {
      x,
      y,
      width,
      height,
      textColor: cTextDark,
      backgroundColor: cWhite,
      borderColor: cBorder,
      borderWidth: 0.8,
      font: fontRegular
    });
    textField.setFontSize(8.5);
  };

  // Section A: Approved Loan Categories Table
  cursorY -= 8;
  cursorY = drawSectionHeader(page1, cursorY, 'SECTION A: APPROVED LOAN CATEGORIES & TERMS');

  const colWidths = [130, 145, 85, 85, contentWidth - 445];
  const rowH = 16;
  const headers = ['Loan Facility', 'Amount Range', 'Tenor', 'Monthly Rate', 'Proc. Fee'];

  page1.drawRectangle({
    x: margin,
    y: cursorY - rowH,
    width: contentWidth,
    height: rowH,
    color: cGrayBg,
    borderColor: cBorder,
    borderWidth: 0.6
  });
  let colX = margin;
  headers.forEach((h, i) => {
    page1.drawText(h, {
      x: colX + 5,
      y: cursorY - 11.5,
      size: 7.5,
      font: fontBold,
      color: cTextDark
    });
    colX += colWidths[i];
  });
  cursorY -= rowH;

  (products || []).slice(0, 5).forEach(p => {
    page1.drawRectangle({
      x: margin,
      y: cursorY - rowH,
      width: contentWidth,
      height: rowH,
      color: cWhite,
      borderColor: cBorder,
      borderWidth: 0.5
    });
    const cells = [
      String(p.name || ''),
      `GHS ${Number(p.minAmount || 0).toLocaleString()} - GHS ${Number(p.maxAmount || 0).toLocaleString()}`,
      `${p.minMonths}-${p.maxMonths} Months`,
      `${p.monthlyRate}% / mo`,
      `${p.processingFeePercent}%`
    ];
    let cx = margin;
    cells.forEach((cell, i) => {
      page1.drawText(cell, {
        x: cx + 5,
        y: cursorY - 11.5,
        size: 7.3,
        font: i === 0 ? fontBold : fontRegular,
        color: cTextDark
      });
      cx += colWidths[i];
    });
    cursorY -= rowH;
  });

  // Section B: Applicant Personal Information
  cursorY -= 10;
  cursorY = drawSectionHeader(page1, cursorY, 'SECTION B: APPLICANT PERSONAL INFORMATION (EDITABLE)');

  const halfW = (contentWidth - 14) / 2;
  const col1X = margin;
  const col2X = margin + halfW + 14;
  const fieldStepY = 33;

  cursorY -= 24;
  addEditableField(page1, {
    fieldName: 'personal_fullName',
    label: 'Full Legal Name *',
    x: col1X,
    y: cursorY,
    width: halfW,
    initialValue: personal?.fullName || ''
  });
  addEditableField(page1, {
    fieldName: 'personal_gender',
    label: 'Gender (Male / Female)',
    x: col2X,
    y: cursorY,
    width: halfW,
    initialValue: ''
  });

  cursorY -= fieldStepY;
  addEditableField(page1, {
    fieldName: 'personal_dob',
    label: 'Date of Birth (DD/MM/YYYY) *',
    x: col1X,
    y: cursorY,
    width: halfW,
    initialValue: ''
  });
  addEditableField(page1, {
    fieldName: 'personal_maritalStatus',
    label: 'Marital Status',
    x: col2X,
    y: cursorY,
    width: halfW,
    initialValue: ''
  });

  cursorY -= fieldStepY;
  addEditableField(page1, {
    fieldName: 'personal_ghanaCard',
    label: 'Ghana Card Number *',
    x: col1X,
    y: cursorY,
    width: halfW,
    initialValue: personal?.ghanaCard || ''
  });
  addEditableField(page1, {
    fieldName: 'personal_phone',
    label: 'Primary Phone / WhatsApp Number *',
    x: col2X,
    y: cursorY,
    width: halfW,
    initialValue: personal?.phone || ''
  });

  cursorY -= fieldStepY;
  addEditableField(page1, {
    fieldName: 'personal_email',
    label: 'Email Address *',
    x: col1X,
    y: cursorY,
    width: halfW,
    initialValue: personal?.email || ''
  });
  addEditableField(page1, {
    fieldName: 'personal_region',
    label: 'Region *',
    x: col2X,
    y: cursorY,
    width: halfW,
    initialValue: ''
  });

  cursorY -= fieldStepY;
  addEditableField(page1, {
    fieldName: 'personal_town',
    label: 'City / Town *',
    x: col1X,
    y: cursorY,
    width: halfW,
    initialValue: ''
  });
  addEditableField(page1, {
    fieldName: 'personal_address',
    label: 'Residential Address / GPS *',
    x: col2X,
    y: cursorY,
    width: halfW,
    initialValue: ''
  });

  // Section C: Employment & Income Details
  cursorY -= 14;
  cursorY = drawSectionHeader(page1, cursorY, 'SECTION C: EMPLOYMENT & INCOME DETAILS (EDITABLE)');

  cursorY -= 24;
  addEditableField(page1, {
    fieldName: 'emp_status',
    label: 'Employment Status (Salaried / Business Owner / Trader)',
    x: col1X,
    y: cursorY,
    width: halfW
  });
  addEditableField(page1, {
    fieldName: 'emp_employerName',
    label: 'Employer / Business Name *',
    x: col2X,
    y: cursorY,
    width: halfW
  });

  cursorY -= fieldStepY;
  addEditableField(page1, {
    fieldName: 'emp_occupation',
    label: 'Occupation / Role *',
    x: col1X,
    y: cursorY,
    width: halfW
  });
  addEditableField(page1, {
    fieldName: 'emp_yearsInRole',
    label: 'Years in Role / Business',
    x: col2X,
    y: cursorY,
    width: halfW
  });

  cursorY -= fieldStepY;
  addEditableField(page1, {
    fieldName: 'emp_monthlyIncome',
    label: 'Net Monthly Income (GHS) *',
    x: col1X,
    y: cursorY,
    width: halfW
  });
  addEditableField(page1, {
    fieldName: 'emp_monthlyExpenses',
    label: 'Estimated Monthly Expenses (GHS)',
    x: col2X,
    y: cursorY,
    width: halfW
  });

  // Footer Page 1
  page1.drawText('POWER CAPITAL — Building Wealth with Trust   |   Page 1 of 2 (Editable PDF Form)', {
    x: margin,
    y: margin + 2,
    size: 7.5,
    font: fontRegular,
    color: cTextMuted
  });

  // ==================== PAGE 2 ====================
  const page2 = pdfDoc.addPage([pageWidth, pageHeight]);
  page2.drawRectangle({
    x: margin - 6,
    y: margin - 6,
    width: contentWidth + 12,
    height: pageHeight - (margin - 6) * 2,
    borderColor: cTextDark,
    borderWidth: 1.2
  });

  let p2Y = pageHeight - margin;
  page2.drawText('POWER CAPITAL — Loan Application Form (Continued)', {
    x: margin,
    y: p2Y - 12,
    size: 10,
    font: fontBold,
    color: cTextDark
  });
  page2.drawText(`Ref: ${referenceNumber || 'To Be Assigned'}`, {
    x: pageWidth - margin - 140,
    y: p2Y - 12,
    size: 8.5,
    font: fontBold,
    color: cTextMuted
  });

  // Section D: Requested Loan & Disbursement Details
  p2Y -= 24;
  p2Y = drawSectionHeader(
    page2,
    p2Y,
    'SECTION D: REQUESTED LOAN & DISBURSEMENT DETAILS (EDITABLE)'
  );

  p2Y -= 24;
  addEditableField(page2, {
    fieldName: 'loan_productName',
    label: 'Selected Loan Facility (Personal / Business / Emergency / Salary / SME) *',
    x: col1X,
    y: p2Y,
    width: halfW
  });
  addEditableField(page2, {
    fieldName: 'loan_amount',
    label: 'Requested Loan Amount (GHS) *',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  p2Y -= fieldStepY;
  addEditableField(page2, {
    fieldName: 'loan_repaymentPeriod',
    label: 'Repayment Period (Months)',
    x: col1X,
    y: p2Y,
    width: halfW,
    initialValue: '3 Months'
  });
  addEditableField(page2, {
    fieldName: 'loan_purpose',
    label: 'Purpose of Loan *',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  p2Y -= fieldStepY;
  addEditableField(page2, {
    fieldName: 'disb_method',
    label: 'Disbursement Method (Mobile Money or Bank Account) *',
    x: col1X,
    y: p2Y,
    width: halfW
  });
  addEditableField(page2, {
    fieldName: 'disb_providerOrBank',
    label: 'MoMo Network (MTN/Telecel/AT) or Bank Name *',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  p2Y -= fieldStepY;
  addEditableField(page2, {
    fieldName: 'disb_accountNumber',
    label: 'MoMo Number or Bank Account Number *',
    x: col1X,
    y: p2Y,
    width: halfW
  });
  addEditableField(page2, {
    fieldName: 'disb_accountName',
    label: 'Registered Account / Wallet Name *',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  // Section E: Guarantor Details & Undertaking
  p2Y -= 14;
  p2Y = drawSectionHeader(page2, p2Y, 'SECTION E: GUARANTOR DETAILS & UNDERTAKING (EDITABLE)');

  p2Y -= 24;
  addEditableField(page2, {
    fieldName: 'guar_fullName',
    label: 'Guarantor Full Legal Name *',
    x: col1X,
    y: p2Y,
    width: halfW
  });
  addEditableField(page2, {
    fieldName: 'guar_relationship',
    label: 'Relationship to Applicant *',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  p2Y -= fieldStepY;
  addEditableField(page2, {
    fieldName: 'guar_phone',
    label: 'Guarantor Phone Number *',
    x: col1X,
    y: p2Y,
    width: halfW
  });
  addEditableField(page2, {
    fieldName: 'guar_ghanaCard',
    label: 'Guarantor Ghana Card Number *',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  p2Y -= fieldStepY;
  addEditableField(page2, {
    fieldName: 'guar_occupation',
    label: 'Guarantor Occupation / Employer',
    x: col1X,
    y: p2Y,
    width: halfW
  });
  addEditableField(page2, {
    fieldName: 'guar_address',
    label: 'Guarantor Residential / Work Address',
    x: col2X,
    y: p2Y,
    width: halfW
  });

  // Guarantor Signature Lines
  p2Y -= 36;
  page2.drawLine({
    start: { x: col1X, y: p2Y },
    end: { x: col1X + halfW, y: p2Y },
    thickness: 0.9,
    color: cTextDark
  });
  page2.drawText('Guarantor Signature & Date', {
    x: col1X,
    y: p2Y - 11,
    size: 7.5,
    font: fontRegular,
    color: cTextMuted
  });

  page2.drawLine({
    start: { x: col2X, y: p2Y },
    end: { x: col2X + halfW, y: p2Y },
    thickness: 0.9,
    color: cTextDark
  });
  page2.drawText('Guarantor Witness / ID Verified By', {
    x: col2X,
    y: p2Y - 11,
    size: 7.5,
    font: fontRegular,
    color: cTextMuted
  });

  // Section F: Applicant Declaration & Signatures
  p2Y -= 26;
  p2Y = drawSectionHeader(page2, p2Y, 'SECTION F: APPLICANT DECLARATION & SIGNATURES');

  p2Y -= 16;
  const cb1 = form.createCheckBox('decl_accurateInfo');
  cb1.addToPage(page2, {
    x: margin,
    y: p2Y,
    width: 11,
    height: 11,
    borderColor: cTextDark,
    borderWidth: 0.9
  });
  page2.drawText(
    'I declare that all information provided in this form is accurate and complete to the best of my knowledge.',
    {
      x: margin + 17,
      y: p2Y + 2,
      size: 7.8,
      font: fontRegular,
      color: cTextDark
    }
  );

  p2Y -= 18;
  const cb2 = form.createCheckBox('decl_termsAccepted');
  cb2.addToPage(page2, {
    x: margin,
    y: p2Y,
    width: 11,
    height: 11,
    borderColor: cTextDark,
    borderWidth: 0.9
  });
  page2.drawText(
    'I accept Power Capital loan terms (subject to 5 working days before disbursement) and verification checks.',
    {
      x: margin + 17,
      y: p2Y + 2,
      size: 7.8,
      font: fontRegular,
      color: cTextDark
    }
  );

  p2Y -= 26;
  addEditableField(page2, {
    fieldName: 'decl_applicantTypedName',
    label: 'Applicant Typed Full Name / Digital Sign-Off',
    x: col1X,
    y: p2Y,
    width: halfW,
    initialValue: personal?.fullName || ''
  });
  addEditableField(page2, {
    fieldName: 'decl_dateSigned',
    label: 'Date Signed (DD/MM/YYYY)',
    x: col2X,
    y: p2Y,
    width: halfW,
    initialValue: generatedDate
  });

  p2Y -= 38;
  page2.drawLine({
    start: { x: col1X, y: p2Y },
    end: { x: col1X + halfW, y: p2Y },
    thickness: 0.9,
    color: cTextDark
  });
  page2.drawText('Applicant Signature & Date', {
    x: col1X,
    y: p2Y - 11,
    size: 7.5,
    font: fontRegular,
    color: cTextMuted
  });

  page2.drawLine({
    start: { x: col2X, y: p2Y },
    end: { x: col2X + halfW, y: p2Y },
    thickness: 0.9,
    color: cTextDark
  });
  page2.drawText('Power Capital Credit Officer Verification & Stamp', {
    x: col2X,
    y: p2Y - 11,
    size: 7.5,
    font: fontRegular,
    color: cTextMuted
  });

  page2.drawText(
    `POWER CAPITAL — Building Wealth with Trust   |   Hardcopy Form Ref: ${referenceNumber || 'EDITABLE-PDF'}   |   Page 2 of 2`,
    {
      x: margin,
      y: margin + 2,
      size: 7.5,
      font: fontRegular,
      color: cTextMuted
    }
  );

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function downloadHardcopyFormFile({ personal, products, referenceNumber = '' }) {
  const safeRef = (referenceNumber || personal?.fullName || 'Editable-Form')
    .toString()
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-');

  try {
    const pdfBlob = await generateEditableHardcopyPdfBlob({
      personal,
      products,
      referenceNumber
    });
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Power-Capital-Loan-Form-${safeRef}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch (err) {
    console.error('Editable PDF generation fallback:', err);
    openPrintableHardcopyForm({ personal, products, referenceNumber });
  }
}

function buildPowerCapitalHtmlEmail({ title, badgeText, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#0A0A0A;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#0A0A0A;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D4AF37;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:#050505;padding:20px 24px;border-bottom:3px solid #D4AF37;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <div style="display:inline-block;background-color:#D4AF37;color:#050505;font-weight:800;font-size:12px;padding:4px 10px;border-radius:6px;letter-spacing:0.06em;">POWER CAPITAL</div>
                    <div style="color:#F5D77F;font-size:11px;margin-top:6px;letter-spacing:0.08em;text-transform:uppercase;">Building Wealth with Trust</div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background-color:#1A1A1A;color:#F5D77F;border:1px solid #D4AF37;font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;">${badgeText || 'Official Notice'}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;background-color:#FFFFFF;color:#111827;font-size:14px;line-height:1.6;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#050505;padding:18px 24px;border-top:2px solid #D4AF37;color:#D1D5DB;font-size:12px;line-height:1.5;">
              <div style="color:#F5D77F;font-weight:700;margin-bottom:4px;">Power Capital Financial Solutions</div>
              <div>WhatsApp: <strong style="color:#FFFFFF;">0598509033</strong> | Tel: <strong style="color:#FFFFFF;">0200842320</strong></div>
              <div>Email: <strong style="color:#FFFFFF;">powercapitalloans@gmail.com</strong></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function dispatchGmailSmtpEmail({
  backendUrl,
  to,
  subject,
  html,
  text,
  replyTo = 'powercapitalloans@gmail.com',
  timeoutMs = 30000
}) {
  const cleanUrl = normalizeSmtpRelayUrl(backendUrl);
  if (!cleanUrl) {
    throw new Error('Gmail SMTP relay backend URL is not configured.');
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, html, text, replyTo }),
      ...(controller ? { signal: controller.signal } : {})
    });
    if (timer) clearTimeout(timer);

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }
    if (!response.ok || data.ok === false) {
      throw new Error(data.error || `Relay returned HTTP ${response.status}`);
    }
    return data;
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new Error('Email relay request timed out.');
    }
    throw new Error(sanitizeEmailErrorMessage(err?.message || 'Failed to send email via relay.'));
  }
}

function buildApplicantSubmissionEmail(application) {
  const name = application.personal.fullName || 'Applicant';
  const ref = application.referenceNumber;
  const loanType = application.loan.productName;
  const amount = formatGHS(application.loan.amount);
  const tenor = `${application.loan.repaymentPeriod} Months`;
  const submitted = formatSubmissionDate(application.submittedAt);

  const subject = `Application Received — ${ref} | Power Capital`;
  const text = [
    `Hello ${name},`,
    `Thank you for applying with POWER CAPITAL (Building Wealth with Trust).`,
    `Reference Number: ${ref}`,
    `Loan Facility: ${loanType}`,
    `Requested Amount: ${amount}`,
    `Repayment Period: ${tenor}`,
    `Submitted Date: ${submitted}`,
    `Current Status: ${application.status}`,
    `Please note: Your loan application is subject to 5 working days before disbursement.`
  ].join('\n');

  const bodyHtml = `
    <p style="margin:0 0 14px;">Hello <strong>${escapeHtml(name)}</strong>,</p>
    <p style="margin:0 0 16px;">Thank you for submitting your loan application with <strong>POWER CAPITAL</strong>. We have logged your request and queued it for review. Please note that your loan application is subject to <strong>5 working days before disbursement</strong>.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background:#FFFDF5;border:1px solid #E5C158;border-radius:8px;margin-bottom:16px;font-size:13px;">
      <tr><td><strong>Reference Number:</strong></td><td align="right"><strong>${escapeHtml(ref)}</strong></td></tr>
      <tr><td><strong>Loan Facility:</strong></td><td align="right">${escapeHtml(loanType)}</td></tr>
      <tr><td><strong>Requested Amount:</strong></td><td align="right"><strong>${escapeHtml(amount)}</strong></td></tr>
      <tr><td><strong>Repayment Period:</strong></td><td align="right">${escapeHtml(tenor)}</td></tr>
      <tr><td><strong>Submitted Date:</strong></td><td align="right">${escapeHtml(submitted)}</td></tr>
      <tr><td><strong>Status:</strong></td><td align="right">${escapeHtml(application.status)}</td></tr>
      <tr><td><strong>Processing Timeline:</strong></td><td align="right"><strong>Subject to 5 working days before disbursement</strong></td></tr>
    </table>
    <p style="margin:0;">You can track your application anytime using reference <strong>${escapeHtml(ref)}</strong> in the Track Loan portal.</p>
  `;

  const html = buildPowerCapitalHtmlEmail({
    title: subject,
    badgeText: 'Application Received',
    bodyHtml
  });

  return { to: application.personal.email, subject, html, text };
}

function buildAdminNewApplicationEmail(application, adminEmail) {
  const name = application.personal.fullName || 'Applicant';
  const ref = application.referenceNumber;
  const loanType = application.loan.productName;
  const amount = formatGHS(application.loan.amount);
  const subject = `New Loan Application — ${ref} (${name})`;
  const text = [
    `New loan application submitted:`,
    `Reference: ${ref}`,
    `Applicant: ${name} (${application.personal.phone})`,
    `Facility: ${loanType} — ${amount}`,
    `Guarantor: ${application.guarantor?.fullName || 'N/A'} (${application.guarantor?.phone || 'N/A'})`
  ].join('\n');

  const bodyHtml = `
    <p style="margin:0 0 12px;">A new loan application has been submitted on the <strong>Power Capital</strong> portal:</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;font-size:13px;">
      <tr><td><strong>Reference:</strong></td><td align="right"><strong>${escapeHtml(ref)}</strong></td></tr>
      <tr><td><strong>Applicant:</strong></td><td align="right">${escapeHtml(name)}</td></tr>
      <tr><td><strong>Phone / Email:</strong></td><td align="right">${escapeHtml(application.personal.phone)} / ${escapeHtml(application.personal.email)}</td></tr>
      <tr><td><strong>Loan Facility:</strong></td><td align="right">${escapeHtml(loanType)}</td></tr>
      <tr><td><strong>Amount:</strong></td><td align="right"><strong>${escapeHtml(amount)}</strong></td></tr>
      <tr><td><strong>Guarantor:</strong></td><td align="right">${escapeHtml(application.guarantor?.fullName || 'N/A')} (${escapeHtml(application.guarantor?.phone || 'N/A')})</td></tr>
    </table>
  `;

  const html = buildPowerCapitalHtmlEmail({
    title: subject,
    badgeText: 'New Submission',
    bodyHtml
  });

  return { to: adminEmail, subject, html, text };
}

function buildStatusUpdateEmail(application, nextStatus, noteText = '') {
  const name = application.personal.fullName || 'Applicant';
  const ref = application.referenceNumber;
  const guidance = getStatusNextSteps(nextStatus, noteText);
  const subject = `Application Update (${nextStatus}) — ${ref} | Power Capital`;
  const text = [
    `Hello ${name},`,
    `Your POWER CAPITAL loan application (${ref}) status is now: ${nextStatus}.`,
    guidance
  ].join('\n');

  const bodyHtml = `
    <p style="margin:0 0 14px;">Hello <strong>${escapeHtml(name)}</strong>,</p>
    <p style="margin:0 0 14px;">Your loan application (<strong>${escapeHtml(ref)}</strong>) has been updated to:</p>
    <div style="background:#FFFDF5;border-left:4px solid #D4AF37;padding:12px 14px;border-radius:6px;margin-bottom:14px;">
      <div style="font-weight:800;font-size:15px;color:#111827;">${escapeHtml(nextStatus)}</div>
      <div style="margin-top:6px;color:#374151;font-size:13px;">${escapeHtml(guidance)}</div>
    </div>
  `;

  const html = buildPowerCapitalHtmlEmail({
    title: subject,
    badgeText: nextStatus,
    bodyHtml
  });

  return { to: application.personal.email, subject, html, text };
}

// ============================================================================
// 3. BRAND & UI COMPONENTS
// ============================================================================

function PowerCapitalLogo({ size = 'md', showTagline = true }) {
  const iconBoxClass =
    size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : 'w-11 h-11 rounded-xl';
  const svgClass = size === 'lg' ? 'w-12 h-12' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const titleClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-tight'
      : size === 'sm'
      ? 'text-sm tracking-wide'
      : 'text-base sm:text-lg tracking-wide';

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${iconBoxClass} bg-gradient-to-b from-[#1A1A1A] to-[#050505] border border-[#D4AF37]/60 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(212,175,55,0.2)]`}
        dangerouslySetInnerHTML={{ __html: buildOfficialLogoSvgHtml(svgClass) }}
      />
      <div className="min-w-0">
        <div className={`font-black text-white leading-none ${titleClass}`}>
          POWER <span className="text-[#D4AF37]">CAPITAL</span>
        </div>
        {showTagline && (
          <div className="text-[11px] text-[#F5D77F]/90 italic truncate mt-1">
            Building Wealth with Trust
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [activePage, setActivePage] = useAppState('home');

  // Loan products state
  const [products, setProducts] = useAppState(() => {
    try {
      const saved = localStorage.getItem('pc_products_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_PRODUCTS;
  });

  // Staff accounts state
  const [staffMembers, setStaffMembers] = useAppState(() => {
    try {
      const saved = localStorage.getItem('pc_staff_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_STAFF;
  });

  // Applications state
  const [applications, setApplications] = useAppState(() => {
    try {
      const saved = localStorage.getItem('pc_applications_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_APPLICATIONS;
  });

  // Audit logs state
  const [auditLogs, setAuditLogs] = useAppState(() => {
    try {
      const saved = localStorage.getItem('pc_audit_logs_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_AUDIT_LOGS;
  });

  // Company & Gateway settings state
  const [companySettings, setCompanySettings] = useAppState(() => {
    const defaultSettings = {
      companyName: 'POWER CAPITAL',
      tagline: 'Building Wealth with Trust',
      adminNotificationEmail: 'powercapitalloans@gmail.com',
      emailBackendUrl: 'https://api-send-loan-emailjs-k65i.vercel.app/api/send-loan-email',
      autoSendStatusEmail: true,
      smsGatewayUrl: '',
      smsProvider: 'custom-webhook',
      smsSenderId: 'PowerCap',
      autoSendStatusSms: false,
      whatsappGatewayUrl: '',
      whatsappProvider: 'custom-webhook',
      autoSendStatusWhatsApp: false,
      whatsapp: '0598509033',
      telephone: '0200842320'
    };
    try {
      const saved = localStorage.getItem('pc_settings_v1');
      if (!saved) return defaultSettings;
      const parsed = JSON.parse(saved);
      return {
        ...defaultSettings,
        ...parsed,
        emailBackendUrl: parsed.emailBackendUrl
          ? normalizeSmtpRelayUrl(parsed.emailBackendUrl)
          : defaultSettings.emailBackendUrl,
        smsGatewayUrl: parsed.smsGatewayUrl ? normalizeSmsGatewayUrl(parsed.smsGatewayUrl) : '',
        whatsappGatewayUrl: parsed.whatsappGatewayUrl
          ? normalizeWhatsAppGatewayUrl(parsed.whatsappGatewayUrl)
          : ''
      };
    } catch {
      return defaultSettings;
    }
  });

  // Cloud sync state
  const [cloudSyncStatus, setCloudSyncStatus] = useAppState(
    isSupabaseConfigured() ? 'idle' : 'unconfigured'
  );
  const [cloudSyncError, setCloudSyncError] = useAppState('');
  const [lastSyncedAt, setLastSyncedAt] = useAppState('');

  // Estimator state
  const [estProductId, setEstProductId] = useAppState(INITIAL_PRODUCTS[0].id);
  const [estAmount, setEstAmount] = useAppState(2000);
  const [estMonths, setEstMonths] = useAppState(3);
  const [shareFeedback, setShareFeedback] = useAppState('');

  // Application wizard state
  const [wizardStep, setWizardStep] = useAppState(1);
  const [formPersonal, setFormPersonal] = useAppState({
    fullName: '',
    dob: '',
    gender: 'Female',
    ghanaCard: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    region: 'Greater Accra',
    town: '',
    maritalStatus: 'Single'
  });
  const [formEmployment, setFormEmployment] = useAppState({
    status: 'Salaried Employee',
    employerName: '',
    occupation: '',
    monthlyIncome: '',
    monthlyExpenses: '',
    yearsInRole: ''
  });
  const [formLoan, setFormLoan] = useAppState({
    productId: INITIAL_PRODUCTS[0].id,
    amount: 2000,
    purpose: 'Business expansion',
    repaymentPeriod: 3,
    repaymentFrequency: 'Monthly'
  });
  const [formDisbursement, setFormDisbursement] = useAppState({
    method: 'Mobile Money',
    momoNetwork: 'MTN Mobile Money',
    momoNumber: '',
    bankName: '',
    bankAccountName: '',
    bankAccountNumber: ''
  });
  const [formGuarantor, setFormGuarantor] = useAppState({
    fullName: '',
    relationship: 'Family Member',
    phone: '',
    ghanaCard: '',
    occupation: '',
    address: ''
  });
  const [formDeclarations, setFormDeclarations] = useAppState({
    accurateInfo: false,
    termsAccepted: false,
    noGuaranteeUnderstood: false
  });
  const [formErrors, setFormErrors] = useAppState([]);
  const [isSubmittingApp, setIsSubmittingApp] = useAppState(false);
  const [submittedRecord, setSubmittedRecord] = useAppState(null);

  // Track Loan state
  const [trackQuery, setTrackQuery] = useAppState('');
  const [trackResult, setTrackResult] = useAppState(null);
  const [trackSearched, setTrackSearched] = useAppState(false);

  // Staff portal state
  const [loggedInStaff, setLoggedInStaff] = useAppState(null);
  const [loginEmail, setLoginEmail] = useAppState('');
  const [loginPassword, setLoginPassword] = useAppState('');
  const [showPassword, setShowPassword] = useAppState(false);
  const [loginError, setLoginError] = useAppState('');
  const [staffTab, setStaffTab] = useAppState('applications');
  const [searchFilter, setSearchFilter] = useAppState('');
  const [statusFilter, setStatusFilter] = useAppState('ALL');
  const [selectedAppId, setSelectedAppId] = useAppState(INITIAL_APPLICATIONS[0]?.id || null);

  // Applicant review & messaging controls
  const [nextStatusDraft, setNextStatusDraft] = useAppState('Under Review');
  const [statusNoteDraft, setStatusNoteDraft] = useAppState('');
  const [internalNoteDraft, setInternalNoteDraft] = useAppState('');
  const [smsCustomDraft, setSmsCustomDraft] = useAppState('');
  const [appActionBanner, setAppActionBanner] = useAppState('');
  const [isSendingSms, setIsSendingSms] = useAppState(false);
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useAppState(false);
  const [smsTestStatus, setSmsTestStatus] = useAppState(null);
  const [whatsappTestStatus, setWhatsappTestStatus] = useAppState(null);
  const [emailTestStatus, setEmailTestStatus] = useAppState(null);

  // Repayment ledger draft state
  const [isLedgerOpen, setIsLedgerOpen] = useAppState(false);
  const [ledgerAmountPaidDraft, setLedgerAmountPaidDraft] = useAppState('0');
  const [ledgerDeadlineDraft, setLedgerDeadlineDraft] = useAppState('');
  const [ledgerFullPaymentDone, setLedgerFullPaymentDone] = useAppState(false);
  const [ledgerPaymentMethodDraft, setLedgerPaymentMethodDraft] = useAppState('Mobile Money');
  const [ledgerMomoNetworkDraft, setLedgerMomoNetworkDraft] = useAppState('MTN Mobile Money');
  const [ledgerMomoNumberDraft, setLedgerMomoNumberDraft] = useAppState('');
  const [ledgerBankNameDraft, setLedgerBankNameDraft] = useAppState('');
  const [ledgerBankAccountNameDraft, setLedgerBankAccountNameDraft] = useAppState('');
  const [ledgerBankAccountNumberDraft, setLedgerBankAccountNumberDraft] = useAppState('');
  const [ledgerPaymentDateDraft, setLedgerPaymentDateDraft] = useAppState('');
  const [ledgerTransactionRefDraft, setLedgerTransactionRefDraft] = useAppState('');

  // Add staff form state
  const [newStaffName, setNewStaffName] = useAppState('');
  const [newStaffEmail, setNewStaffEmail] = useAppState('');
  const [newStaffPassword, setNewStaffPassword] = useAppState('');
  const [newStaffRole, setNewStaffRole] = useAppState('Credit Officer');
  const [staffMgmtBanner, setStaffMgmtBanner] = useAppState('');
  const [pendingDeleteConfirm, setPendingDeleteConfirm] = useAppState(null);

  // Persist local copies
  useAppEffect(() => {
    try {
      localStorage.setItem('pc_products_v1', JSON.stringify(products));
    } catch {}
  }, [products]);

  useAppEffect(() => {
    try {
      localStorage.setItem('pc_staff_v1', JSON.stringify(staffMembers));
    } catch {}
  }, [staffMembers]);

  useAppEffect(() => {
    try {
      localStorage.setItem('pc_applications_v1', JSON.stringify(applications));
    } catch {}
  }, [applications]);

  useAppEffect(() => {
    try {
      localStorage.setItem('pc_audit_logs_v1', JSON.stringify(auditLogs));
    } catch {}
  }, [auditLogs]);

  useAppEffect(() => {
    try {
      localStorage.setItem('pc_settings_v1', JSON.stringify(companySettings));
    } catch {}
  }, [companySettings]);

  const appendAuditLog = useAppCallback((actor, action, target, details) => {
    const entry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      target,
      details
    };
    setAuditLogs(prev => [entry, ...prev]);
  }, []);

  const syncWithCloud = useAppCallback(async () => {
    if (!isSupabaseConfigured()) {
      setCloudSyncStatus('unconfigured');
      return;
    }
    setCloudSyncStatus('syncing');
    setCloudSyncError('');
    try {
      const [remoteApps, remoteStaff] = await Promise.all([
        fetchSupabaseApplications(),
        fetchSupabaseStaffRoster()
      ]);
      if (Array.isArray(remoteApps) && remoteApps.length > 0) {
        setApplications(remoteApps);
        if (!selectedAppId) {
          setSelectedAppId(remoteApps[0].id);
        }
      }
      if (Array.isArray(remoteStaff) && remoteStaff.length > 0) {
        setStaffMembers(remoteStaff);
        try {
          localStorage.setItem('pc_staff_v1', JSON.stringify(remoteStaff));
        } catch {}
      }
      setCloudSyncStatus('synced');
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setCloudSyncStatus('error');
      setCloudSyncError(err?.message || 'Unable to sync with Supabase.');
    }
  }, [selectedAppId]);

  useAppEffect(() => {
    if (isSupabaseConfigured()) {
      syncWithCloud();
    }
  }, [syncWithCloud]);

  // Estimator calculations
  const selectedEstProduct = useAppMemo(
    () => products.find(p => p.id === estProductId) || products[0],
    [products, estProductId]
  );

  useAppEffect(() => {
    if (!selectedEstProduct) return;
    setEstAmount(prev => {
      const clamped = Math.min(
        Math.max(Number(prev) || selectedEstProduct.minAmount, selectedEstProduct.minAmount),
        selectedEstProduct.maxAmount
      );
      return clamped;
    });
    setEstMonths(3);
  }, [selectedEstProduct]);

  const estimateSummary = useAppMemo(() => {
    const principal = Number(estAmount) || 0;
    const months = Number(estMonths) || 3;
    const ratePct = Number(selectedEstProduct?.monthlyRate ?? 5);
    const feePct = Number(selectedEstProduct?.processingFeePercent ?? 1);
    const processingFee = principal * (feePct / 100);
    const totalInterest = principal * (ratePct / 100) * months;
    const totalRepayment = principal + totalInterest + processingFee;
    const monthlyInstallment = months > 0 ? totalRepayment / months : totalRepayment;
    return {
      principal,
      months,
      ratePct,
      feePct,
      processingFee,
      totalInterest,
      totalRepayment,
      monthlyInstallment
    };
  }, [estAmount, estMonths, selectedEstProduct]);

  // Selected application in Staff Portal
  const selectedApplication = useAppMemo(
    () => applications.find(a => a.id === selectedAppId) || applications[0] || null,
    [applications, selectedAppId]
  );

  useAppEffect(() => {
    if (!selectedApplication) return;
    setNextStatusDraft(selectedApplication.status || 'Under Review');
    setStatusNoteDraft('');
    setSmsCustomDraft('');
    const ledger = selectedApplication.repaymentLedger || {};
    const disb = selectedApplication.disbursement || {};
    setLedgerAmountPaidDraft(String(ledger.amountPaid ?? 0));
    setLedgerDeadlineDraft(ledger.deadlineDate || '');
    setLedgerFullPaymentDone(Boolean(ledger.fullPaymentDone));
    setLedgerPaymentMethodDraft(ledger.paymentMethod || disb.method || 'Mobile Money');
    setLedgerMomoNetworkDraft(ledger.momoNetwork || disb.momoNetwork || 'MTN Mobile Money');
    setLedgerMomoNumberDraft(ledger.momoNumber || disb.momoNumber || '');
    setLedgerBankNameDraft(ledger.bankName || disb.bankName || '');
    setLedgerBankAccountNameDraft(ledger.bankAccountName || disb.bankAccountName || '');
    setLedgerBankAccountNumberDraft(ledger.bankAccountNumber || disb.bankAccountNumber || '');
    setLedgerPaymentDateDraft(ledger.datePaid || '');
    setLedgerTransactionRefDraft(ledger.transactionRef || '');
  }, [selectedApplication]);

  const filteredApplications = useAppMemo(() => {
    return applications.filter(app => {
      if (app.archived) return false;
      if (statusFilter !== 'ALL' && app.status !== statusFilter) return false;
      if (!searchFilter.trim()) return true;
      const q = searchFilter.toLowerCase();
      return (
        String(app.referenceNumber || '').toLowerCase().includes(q) ||
        String(app.personal?.fullName || '').toLowerCase().includes(q) ||
        String(app.personal?.phone || '').toLowerCase().includes(q) ||
        String(app.personal?.ghanaCard || '').toLowerCase().includes(q) ||
        String(app.loan?.productName || '').toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, searchFilter]);

  // Wizard validation
  const validateWizardStep = step => {
    const errs = [];
    if (step === 1) {
      if (!formPersonal.fullName.trim()) errs.push('Full legal name is required.');
      if (!formPersonal.dob) errs.push('Date of birth is required.');
      if (!formPersonal.ghanaCard.trim()) errs.push('Ghana Card number is required.');
      if (!formPersonal.phone.trim()) errs.push('Primary phone number is required.');
      if (!formPersonal.email.trim()) errs.push('Email address is required.');
      if (!formPersonal.address.trim()) errs.push('Residential address is required.');
      if (!formPersonal.town.trim()) errs.push('City or town is required.');
    } else if (step === 2) {
      if (!formEmployment.employerName.trim()) errs.push('Employer or business name is required.');
      if (!formEmployment.occupation.trim()) errs.push('Occupation or role is required.');
      if (!Number(formEmployment.monthlyIncome) || Number(formEmployment.monthlyIncome) <= 0) {
        errs.push('Net monthly income must be greater than 0.');
      }
    } else if (step === 3) {
      const prod = products.find(p => p.id === formLoan.productId) || products[0];
      const amt = Number(formLoan.amount) || 0;
      if (amt < prod.minAmount || amt > prod.maxAmount) {
        errs.push(
          `${prod.name} amount must be between ${formatGHS(prod.minAmount)} and ${formatGHS(prod.maxAmount)}.`
        );
      }
      if (formDisbursement.method === 'Mobile Money' && !formDisbursement.momoNumber.trim()) {
        errs.push('Mobile Money number is required when Mobile Money is selected.');
      }
      if (
        formDisbursement.method === 'Bank Account' &&
        (!formDisbursement.bankName.trim() || !formDisbursement.bankAccountNumber.trim())
      ) {
        errs.push('Bank name and account number are required when Bank Account is selected.');
      }
    } else if (step === 4) {
      if (!formGuarantor.fullName.trim()) errs.push('Guarantor full name is required.');
      if (!formGuarantor.phone.trim()) errs.push('Guarantor phone number is required.');
      if (!formGuarantor.ghanaCard.trim()) errs.push('Guarantor Ghana Card number is required.');
    } else if (step === 5) {
      if (!formDeclarations.accurateInfo) errs.push('Please confirm that your information is accurate.');
      if (!formDeclarations.termsAccepted) errs.push('Please accept the loan application terms.');
      if (!formDeclarations.noGuaranteeUnderstood) {
        errs.push('Please acknowledge that submission does not guarantee approval.');
      }
    }
    setFormErrors(errs);
    return errs.length === 0;
  };

  const handleSubmitApplication = async e => {
    e.preventDefault();
    if (!validateWizardStep(5)) return;

    setIsSubmittingApp(true);
    const nowIso = new Date().toISOString();
    const randomSix = Math.floor(100000 + Math.random() * 900000);
    const referenceNumber = `PC-GH-2026-${randomSix}`;
    const selectedProd = products.find(p => p.id === formLoan.productId) || products[0];
    const requestedAmount = Number(formLoan.amount) || 0;

    const newApplication = {
      id: `app-${Date.now()}`,
      referenceNumber,
      submittedAt: nowIso,
      updatedAt: nowIso,
      status: 'Application Received',
      assignedOfficer: 'Abigail Engsaar',
      publicNote:
        'Application received online and queued for initial verification. Please note that your loan application is subject to 5 working days before disbursement.',
      archived: false,
      emailDeliveries: [],
      smsDeliveries: [],
      whatsappDeliveries: [],
      repaymentLedger: {
        amountPaid: 0,
        remainingBalance: requestedAmount,
        fullPaymentDone: false,
        deadlineDate: ''
      },
      personal: { ...formPersonal },
      employment: {
        ...formEmployment,
        monthlyIncome: Number(formEmployment.monthlyIncome) || 0,
        monthlyExpenses: Number(formEmployment.monthlyExpenses) || 0
      },
      loan: {
        ...formLoan,
        productName: selectedProd.name,
        amount: requestedAmount,
        repaymentPeriod: 3
      },
      disbursement: { ...formDisbursement },
      guarantor: { ...formGuarantor },
      declarations: { ...formDeclarations },
      notes: [],
      history: [
        {
          id: `h-${Date.now()}`,
          from: 'Draft',
          to: 'Application Received',
          by: 'Applicant Portal',
          at: nowIso,
          note: 'Submitted online.'
        }
      ]
    };

    // 1. Dispatch confirmation & admin notification emails
    const emailLogs = [];
    if (companySettings.emailBackendUrl) {
      const applicantMail = buildApplicantSubmissionEmail(newApplication);
      try {
        await dispatchGmailSmtpEmail({
          backendUrl: companySettings.emailBackendUrl,
          ...applicantMail
        });
        emailLogs.push({
          id: `em-${Date.now()}-1`,
          timestamp: nowIso,
          to: applicantMail.to,
          subject: applicantMail.subject,
          status: 'Sent'
        });
      } catch (err) {
        emailLogs.push({
          id: `em-${Date.now()}-1`,
          timestamp: nowIso,
          to: applicantMail.to,
          subject: applicantMail.subject,
          status: 'Failed',
          error: err.message
        });
      }

      if (companySettings.adminNotificationEmail) {
        const adminMail = buildAdminNewApplicationEmail(
          newApplication,
          companySettings.adminNotificationEmail
        );
        try {
          await dispatchGmailSmtpEmail({
            backendUrl: companySettings.emailBackendUrl,
            ...adminMail
          });
          emailLogs.push({
            id: `em-${Date.now()}-2`,
            timestamp: nowIso,
            to: adminMail.to,
            subject: adminMail.subject,
            status: 'Sent'
          });
        } catch (err) {
          emailLogs.push({
            id: `em-${Date.now()}-2`,
            timestamp: nowIso,
            to: adminMail.to,
            subject: adminMail.subject,
            status: 'Failed',
            error: err.message
          });
        }
      }
    }
    newApplication.emailDeliveries = emailLogs;

    // 2. Optionally dispatch Automatic SMS on submission
    const smsLogs = [];
    if (companySettings.autoSendStatusSms && companySettings.smsGatewayUrl) {
      const targetPhone = formPersonal.phone || formPersonal.whatsapp;
      const welcomeSmsText = buildApplicantDirectMessage(newApplication);
      try {
        const smsRes = await dispatchAutomaticSms({
          endpointUrl: companySettings.smsGatewayUrl,
          provider: companySettings.smsProvider,
          senderId: companySettings.smsSenderId,
          to: targetPhone,
          message: welcomeSmsText,
          referenceNumber,
          eventType: 'APPLICANT_SUBMISSION_SMS'
        });
        smsLogs.push({
          id: `sms-${Date.now()}-1`,
          timestamp: nowIso,
          to: smsRes.to,
          status: 'Sent',
          messageId: smsRes.messageId,
          message: welcomeSmsText
        });
      } catch (err) {
        smsLogs.push({
          id: `sms-${Date.now()}-1`,
          timestamp: nowIso,
          to: targetPhone,
          status: 'Failed',
          error: err.message,
          message: welcomeSmsText
        });
      }
    }
    newApplication.smsDeliveries = smsLogs;

    // 3. Optionally dispatch Automatic WhatsApp on submission
    const whatsappLogs = [];
    if (companySettings.autoSendStatusWhatsApp && companySettings.whatsappGatewayUrl) {
      const targetPhone = formPersonal.whatsapp || formPersonal.phone;
      const welcomeWhatsAppText = buildApplicantDirectMessage(newApplication);
      try {
        const waRes = await dispatchAutomaticWhatsApp({
          endpointUrl: companySettings.whatsappGatewayUrl,
          provider: companySettings.whatsappProvider,
          to: targetPhone,
          message: welcomeWhatsAppText,
          referenceNumber,
          eventType: 'APPLICANT_SUBMISSION_WHATSAPP'
        });
        whatsappLogs.push({
          id: `wa-${Date.now()}-1`,
          timestamp: nowIso,
          to: waRes.to,
          status: 'Sent',
          messageId: waRes.messageId,
          message: welcomeWhatsAppText
        });
      } catch (err) {
        whatsappLogs.push({
          id: `wa-${Date.now()}-1`,
          timestamp: nowIso,
          to: targetPhone,
          status: 'Failed',
          error: err.message,
          message: welcomeWhatsAppText
        });
      }
    }
    newApplication.whatsappDeliveries = whatsappLogs;

    setApplications(prev => [newApplication, ...prev]);
    setSelectedAppId(newApplication.id);
    setSubmittedRecord(newApplication);
    setFormErrors([]);
    appendAuditLog(
      'Applicant Portal',
      'APPLICATION_SUBMITTED',
      referenceNumber,
      `Submitted ${selectedProd.name} application for ${formatGHS(requestedAmount)}.`
    );

    try {
      await upsertSupabaseApplication(newApplication);
      setCloudSyncStatus('synced');
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch {}

    setIsSubmittingApp(false);
  };

  // Track Loan handler
  const handleTrackSearch = e => {
    e.preventDefault();
    const cleaned = trackQuery.trim().toLowerCase();
    setTrackSearched(true);
    if (!cleaned) {
      setTrackResult(null);
      return;
    }
    const found = applications.find(
      a =>
        !a.archived &&
        (String(a.referenceNumber || '').toLowerCase() === cleaned ||
          String(a.personal?.ghanaCard || '').toLowerCase() === cleaned ||
          String(a.personal?.phone || '').replace(/\s+/g, '').toLowerCase() ===
            cleaned.replace(/\s+/g, ''))
    );
    setTrackResult(found || null);
  };

  // Staff login handler
  const handleStaffLogin = e => {
    e.preventDefault();
    const match = staffMembers.find(
      s =>
        s.active &&
        s.email.toLowerCase() === loginEmail.trim().toLowerCase() &&
        s.password === loginPassword
    );
    if (!match) {
      setLoginError('Invalid staff email or password.');
      return;
    }
    setLoggedInStaff(match);
    setLoginError('');
    setLoginPassword('');
    appendAuditLog(`${match.name} (${match.role})`, 'STAFF_LOGIN', match.email, 'Signed into Staff Portal.');
  };

  // Status update handler
  const handleUpdateApplicationStatus = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    const nowIso = new Date().toISOString();
    const nextStatus = nextStatusDraft;
    const updatedNote = statusNoteDraft.trim() || getStatusNextSteps(nextStatus);

    const updatedApp = {
      ...selectedApplication,
      status: nextStatus,
      publicNote: updatedNote,
      updatedAt: nowIso,
      history: [
        {
          id: `h-${Date.now()}`,
          from: selectedApplication.status,
          to: nextStatus,
          by: `${loggedInStaff.name} (${loggedInStaff.role})`,
          at: nowIso,
          note: updatedNote
        },
        ...(selectedApplication.history || [])
      ]
    };

    if (companySettings.autoSendStatusEmail && companySettings.emailBackendUrl) {
      const mail = buildStatusUpdateEmail(updatedApp, nextStatus, updatedNote);
      const newEmailLogs = [...(updatedApp.emailDeliveries || [])];
      try {
        await dispatchGmailSmtpEmail({
          backendUrl: companySettings.emailBackendUrl,
          ...mail
        });
        newEmailLogs.unshift({
          id: `em-${Date.now()}`,
          timestamp: nowIso,
          to: mail.to,
          subject: mail.subject,
          status: 'Sent'
        });
      } catch (err) {
        newEmailLogs.unshift({
          id: `em-${Date.now()}`,
          timestamp: nowIso,
          to: mail.to,
          subject: mail.subject,
          status: 'Failed',
          error: err.message
        });
      }
      updatedApp.emailDeliveries = newEmailLogs;
    }

    if (companySettings.autoSendStatusSms && companySettings.smsGatewayUrl) {
      const smsText = buildApplicantDirectMessage(updatedApp, updatedNote);
      const targetPhone = updatedApp.personal.phone || updatedApp.personal.whatsapp;
      const newSmsLogs = [...(updatedApp.smsDeliveries || [])];
      try {
        const smsRes = await dispatchAutomaticSms({
          endpointUrl: companySettings.smsGatewayUrl,
          provider: companySettings.smsProvider,
          senderId: companySettings.smsSenderId,
          to: targetPhone,
          message: smsText,
          referenceNumber: updatedApp.referenceNumber,
          eventType: `STATUS_UPDATE_${nextStatus.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`
        });
        newSmsLogs.unshift({
          id: `sms-${Date.now()}`,
          timestamp: nowIso,
          to: smsRes.to,
          status: 'Sent',
          messageId: smsRes.messageId,
          message: smsText
        });
      } catch (err) {
        newSmsLogs.unshift({
          id: `sms-${Date.now()}`,
          timestamp: nowIso,
          to: targetPhone,
          status: 'Failed',
          error: err.message,
          message: smsText
        });
      }
      updatedApp.smsDeliveries = newSmsLogs;
    }

    if (companySettings.autoSendStatusWhatsApp && companySettings.whatsappGatewayUrl) {
      const waText = buildApplicantDirectMessage(updatedApp, updatedNote);
      const targetPhone = updatedApp.personal.whatsapp || updatedApp.personal.phone;
      const newWaLogs = [...(updatedApp.whatsappDeliveries || [])];
      try {
        const waRes = await dispatchAutomaticWhatsApp({
          endpointUrl: companySettings.whatsappGatewayUrl,
          provider: companySettings.whatsappProvider,
          to: targetPhone,
          message: waText,
          referenceNumber: updatedApp.referenceNumber,
          eventType: `STATUS_UPDATE_${nextStatus.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`
        });
        newWaLogs.unshift({
          id: `wa-${Date.now()}`,
          timestamp: nowIso,
          to: waRes.to,
          status: 'Sent',
          messageId: waRes.messageId,
          message: waText
        });
      } catch (err) {
        newWaLogs.unshift({
          id: `wa-${Date.now()}`,
          timestamp: nowIso,
          to: targetPhone,
          status: 'Failed',
          error: err.message,
          message: waText
        });
      }
      updatedApp.whatsappDeliveries = newWaLogs;
    }

    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    setStatusNoteDraft('');
    setAppActionBanner(`Status updated to "${nextStatus}" for ${updatedApp.referenceNumber}.`);
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'STATUS_UPDATE',
      updatedApp.referenceNumber,
      `Changed status to ${nextStatus}.`
    );

    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}

    setTimeout(() => setAppActionBanner(''), 5000);
  };

  // Send Automatic SMS handler
  const handleSendAutomaticSmsToApplicant = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    if (!companySettings.smsGatewayUrl) {
      setAppActionBanner('Configure your Automatic SMS Gateway URL in System & Gateway Config first.');
      setTimeout(() => setAppActionBanner(''), 5000);
      return;
    }

    setIsSendingSms(true);
    const nowIso = new Date().toISOString();
    const messageToSend = smsCustomDraft.trim() || buildApplicantDirectMessage(selectedApplication);
    const targetPhone = selectedApplication.personal.phone || selectedApplication.personal.whatsapp;
    const newSmsLogs = [...(selectedApplication.smsDeliveries || [])];

    try {
      const res = await dispatchAutomaticSms({
        endpointUrl: companySettings.smsGatewayUrl,
        provider: companySettings.smsProvider,
        senderId: companySettings.smsSenderId,
        to: targetPhone,
        message: messageToSend,
        referenceNumber: selectedApplication.referenceNumber,
        eventType: 'DIRECT_AUTOMATIC_SMS'
      });
      newSmsLogs.unshift({
        id: `sms-${Date.now()}`,
        timestamp: nowIso,
        to: res.to,
        status: 'Sent',
        messageId: res.messageId,
        message: messageToSend
      });
      setAppActionBanner(
        `Automatic SMS sent to ${selectedApplication.personal.fullName} (${res.to}).`
      );
    } catch (err) {
      newSmsLogs.unshift({
        id: `sms-${Date.now()}`,
        timestamp: nowIso,
        to: targetPhone,
        status: 'Failed',
        error: err.message,
        message: messageToSend
      });
      setAppActionBanner(`Automatic SMS failed: ${err.message}`);
    }

    const updatedApp = {
      ...selectedApplication,
      updatedAt: nowIso,
      smsDeliveries: newSmsLogs
    };
    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'AUTOMATIC_SMS_SENT',
      updatedApp.referenceNumber,
      `Dispatched automatic SMS to ${targetPhone}.`
    );

    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}

    setIsSendingSms(false);
    setTimeout(() => setAppActionBanner(''), 5000);
  };

  // Send Automatic WhatsApp handler
  const handleSendAutomaticWhatsAppToApplicant = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    if (!companySettings.whatsappGatewayUrl) {
      setAppActionBanner('Configure your Automatic WhatsApp Gateway URL in System & Gateway Config first.');
      setTimeout(() => setAppActionBanner(''), 5000);
      return;
    }

    setIsSendingWhatsApp(true);
    const nowIso = new Date().toISOString();
    const messageToSend = smsCustomDraft.trim() || buildApplicantDirectMessage(selectedApplication);
    const targetPhone = selectedApplication.personal.whatsapp || selectedApplication.personal.phone;
    const newWaLogs = [...(selectedApplication.whatsappDeliveries || [])];

    try {
      const res = await dispatchAutomaticWhatsApp({
        endpointUrl: companySettings.whatsappGatewayUrl,
        provider: companySettings.whatsappProvider,
        to: targetPhone,
        message: messageToSend,
        referenceNumber: selectedApplication.referenceNumber,
        eventType: 'DIRECT_AUTOMATIC_WHATSAPP'
      });
      newWaLogs.unshift({
        id: `wa-${Date.now()}`,
        timestamp: nowIso,
        to: res.to,
        status: 'Sent',
        messageId: res.messageId,
        message: messageToSend
      });
      setAppActionBanner(
        `Automatic WhatsApp sent to ${selectedApplication.personal.fullName} (${res.to}).`
      );
    } catch (err) {
      newWaLogs.unshift({
        id: `wa-${Date.now()}`,
        timestamp: nowIso,
        to: targetPhone,
        status: 'Failed',
        error: err.message,
        message: messageToSend
      });
      setAppActionBanner(`Automatic WhatsApp failed: ${err.message}`);
    }

    const updatedApp = {
      ...selectedApplication,
      updatedAt: nowIso,
      whatsappDeliveries: newWaLogs
    };
    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'AUTOMATIC_WHATSAPP_SENT',
      updatedApp.referenceNumber,
      `Dispatched automatic WhatsApp to ${targetPhone}.`
    );

    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}

    setIsSendingWhatsApp(false);
    setTimeout(() => setAppActionBanner(''), 5000);
  };

  // Add internal note handler
  const handleAddInternalNote = async () => {
    if (!selectedApplication || !loggedInStaff || !internalNoteDraft.trim()) return;
    const nowIso = new Date().toISOString();
    const noteObj = {
      id: `n-${Date.now()}`,
      author: `${loggedInStaff.name} (${loggedInStaff.role})`,
      timestamp: nowIso,
      text: internalNoteDraft.trim()
    };
    const updatedApp = {
      ...selectedApplication,
      updatedAt: nowIso,
      notes: [noteObj, ...(selectedApplication.notes || [])]
    };
    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    setInternalNoteDraft('');
    setAppActionBanner('Internal review note saved.');
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'INTERNAL_NOTE_ADDED',
      updatedApp.referenceNumber,
      'Added internal credit note.'
    );
    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}
    setTimeout(() => setAppActionBanner(''), 4000);
  };

  // Save repayment ledger handler
  const handleSaveRepaymentLedger = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    const nowIso = new Date().toISOString();
    const totalLoan = Number(selectedApplication.loan?.amount || 0);
    const paid = Math.max(0, Number(ledgerAmountPaidDraft) || 0);
    const remaining = ledgerFullPaymentDone ? 0 : Math.max(0, totalLoan - paid);
    const paymentChannelSummary =
      ledgerPaymentMethodDraft === 'Bank Account'
        ? `${ledgerBankNameDraft || 'Bank'} (${ledgerBankAccountNumberDraft || 'N/A'})`
        : `${ledgerMomoNetworkDraft || 'Mobile Money'} (${ledgerMomoNumberDraft || 'N/A'})`;

    const updatedApp = {
      ...selectedApplication,
      updatedAt: nowIso,
      repaymentLedger: {
        amountPaid: paid,
        remainingBalance: remaining,
        fullPaymentDone: ledgerFullPaymentDone || remaining === 0,
        deadlineDate: ledgerDeadlineDraft,
        paymentMethod: ledgerPaymentMethodDraft,
        momoNetwork: ledgerMomoNetworkDraft,
        momoNumber: ledgerMomoNumberDraft.trim(),
        bankName: ledgerBankNameDraft.trim(),
        bankAccountName: ledgerBankAccountNameDraft.trim(),
        bankAccountNumber: ledgerBankAccountNumberDraft.trim(),
        datePaid: ledgerPaymentDateDraft,
        transactionRef: ledgerTransactionRefDraft.trim(),
        recordedBy: `${loggedInStaff.name} (${loggedInStaff.role})`,
        recordedAt: nowIso
      }
    };

    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    setAppActionBanner('Repayment ledger & payment method details updated.');
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'REPAYMENT_LEDGER_UPDATED',
      updatedApp.referenceNumber,
      `Paid: ${formatGHS(paid)} via ${paymentChannelSummary}, Date Paid: ${
        ledgerPaymentDateDraft || 'N/A'
      }, Remaining: ${formatGHS(remaining)}.`
    );
    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}
    setTimeout(() => setAppActionBanner(''), 4000);
  };

  // Delete application handler
  const handleDeleteApplication = async appToDelete => {
    if (!appToDelete || !loggedInStaff || loggedInStaff.role !== 'Administrator') return;
    setApplications(prev => prev.filter(a => a.id !== appToDelete.id));
    if (selectedAppId === appToDelete.id) {
      setSelectedAppId(null);
    }
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'APPLICATION_DELETED',
      appToDelete.referenceNumber,
      `Deleted application for ${appToDelete.personal?.fullName || 'Applicant'}.`
    );
    try {
      await deleteSupabaseApplication(appToDelete.id);
    } catch {}
  };

  // Add & Delete Staff handlers
  const handleAddStaffMember = async e => {
    e.preventDefault();
    if (!loggedInStaff || loggedInStaff.role !== 'Administrator') return;
    const cleanName = newStaffName.trim();
    const cleanEmail = newStaffEmail.trim().toLowerCase();
    if (!cleanName || !cleanEmail || !newStaffPassword.trim()) {
      setStaffMgmtBanner('Please enter name, email, and password for the staff member.');
      return;
    }
    if (staffMembers.some(s => s.email.toLowerCase() === cleanEmail)) {
      setStaffMgmtBanner(`A staff account with email "${cleanEmail}" already exists.`);
      return;
    }
    const created = {
      id: `st-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password: newStaffPassword,
      role: newStaffRole,
      active: true
    };
    const updatedRoster = [...staffMembers, created];
    setStaffMembers(updatedRoster);
    try {
      localStorage.setItem('pc_staff_v1', JSON.stringify(updatedRoster));
    } catch {}
    setNewStaffName('');
    setNewStaffEmail('');
    setNewStaffPassword('');
    setStaffMgmtBanner(`Added ${created.name} (${created.role}) — Sign-in email: ${created.email}.`);
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'STAFF_CREATED',
      created.email,
      `Created ${created.role} account for ${created.name}.`
    );
    try {
      await upsertSupabaseStaffRoster(updatedRoster);
    } catch {}
  };

  const requestDeleteStaffMember = staffMember => {
    if (!staffMember || !loggedInStaff || loggedInStaff.role !== 'Administrator') return;
    if (staffMember.id === loggedInStaff.id) {
      setStaffMgmtBanner('You cannot delete your own currently logged-in account.');
      return;
    }
    const adminCount = staffMembers.filter(s => s.role === 'Administrator').length;
    if (staffMember.role === 'Administrator' && adminCount <= 1) {
      setStaffMgmtBanner('At least one Administrator account must remain active.');
      return;
    }
    setPendingDeleteConfirm({
      type: 'staff',
      item: staffMember,
      title: 'Confirm Staff Account Deletion',
      message: `Are you sure you want to permanently delete the staff account for ${staffMember.name} (${staffMember.email})? They will no longer be able to sign in to the Staff Portal.`
    });
  };

  const confirmDeleteAction = async () => {
    if (!pendingDeleteConfirm || !loggedInStaff) return;
    const { type, item } = pendingDeleteConfirm;
    setPendingDeleteConfirm(null);

    if (type === 'staff') {
      const updatedRoster = staffMembers.filter(s => s.id !== item.id);
      setStaffMembers(updatedRoster);
      try {
        localStorage.setItem('pc_staff_v1', JSON.stringify(updatedRoster));
      } catch {}
      setStaffMgmtBanner(`Deleted staff account for ${item.name}.`);
      appendAuditLog(
        `${loggedInStaff.name} (${loggedInStaff.role})`,
        'STAFF_DELETED',
        item.email,
        `Deleted staff account for ${item.name}.`
      );
      try {
        await upsertSupabaseStaffRoster(updatedRoster);
      } catch {}
    } else if (type === 'application') {
      await handleDeleteApplication(item);
    }
  };

  // Gateway test handlers
  const handleTestEmailRelay = async () => {
    if (!companySettings.emailBackendUrl) {
      setEmailTestStatus({ type: 'error', text: 'Enter an Email Relay URL first.' });
      return;
    }
    setEmailTestStatus({ type: 'loading', text: 'Sending test email via relay...' });
    try {
      await dispatchGmailSmtpEmail({
        backendUrl: companySettings.emailBackendUrl,
        to: companySettings.adminNotificationEmail || 'powercapitalloans@gmail.com',
        subject: 'POWER CAPITAL — Email Relay Test',
        html: buildPowerCapitalHtmlEmail({
          title: 'Email Relay Test',
          badgeText: 'System Test',
          bodyHtml: '<p>Your Power Capital Gmail SMTP relay is working properly.</p>'
        }),
        text: 'Your Power Capital Gmail SMTP relay is working properly.'
      });
      setEmailTestStatus({ type: 'success', text: 'Test email dispatched successfully.' });
    } catch (err) {
      setEmailTestStatus({ type: 'error', text: err.message });
    }
  };

  const handleTestSmsGateway = async () => {
    if (!companySettings.smsGatewayUrl) {
      setSmsTestStatus({ type: 'error', text: 'Enter your Automatic SMS Gateway URL first.' });
      return;
    }
    setSmsTestStatus({ type: 'loading', text: 'Sending test SMS via gateway...' });
    try {
      const res = await dispatchAutomaticSms({
        endpointUrl: companySettings.smsGatewayUrl,
        provider: companySettings.smsProvider,
        senderId: companySettings.smsSenderId,
        to: companySettings.telephone || '0200842320',
        message: 'POWER CAPITAL: Automatic SMS gateway test message successful.',
        referenceNumber: 'SMS-TEST',
        eventType: 'TEST_SMS'
      });
      setSmsTestStatus({
        type: 'success',
        text: `Test SMS sent to ${res.to} (ID: ${res.messageId}).`
      });
    } catch (err) {
      setSmsTestStatus({ type: 'error', text: err.message });
    }
  };

  const handleTestWhatsAppGateway = async () => {
    if (!companySettings.whatsappGatewayUrl) {
      setWhatsappTestStatus({
        type: 'error',
        text: 'Enter your Automatic WhatsApp Gateway Webhook URL first.'
      });
      return;
    }
    setWhatsappTestStatus({ type: 'loading', text: 'Sending test WhatsApp via gateway...' });
    try {
      const res = await dispatchAutomaticWhatsApp({
        endpointUrl: companySettings.whatsappGatewayUrl,
        provider: companySettings.whatsappProvider,
        to: companySettings.whatsapp || '0598509033',
        message: 'POWER CAPITAL: Automatic WhatsApp gateway test message successful.',
        referenceNumber: 'WA-TEST',
        eventType: 'TEST_WHATSAPP'
      });
      setWhatsappTestStatus({
        type: 'success',
        text: `Test WhatsApp sent to ${res.to} (ID: ${res.messageId}).`
      });
    } catch (err) {
      setWhatsappTestStatus({ type: 'error', text: err.message });
    }
  };

  // One-click cross-device Share handler (mobile/tablet Web Share API + PC/laptop clipboard fallback)
  const handleShareWebsite = async () => {
    const shareUrl =
      typeof window !== 'undefined' && window.location?.href
        ? window.location.href
        : 'https://power-capital-web.vercel.app';
    const shareTitle = `${companySettings.companyName || 'POWER CAPITAL'} — ${
      companySettings.tagline || 'Building Wealth with Trust'
    }`;
    const shareText =
      'Apply for fast, transparent personal, business, salary, SME, or emergency loans with Power Capital.';

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl
        });
        setShareFeedback('Shared successfully!');
        setTimeout(() => setShareFeedback(''), 3500);
        return;
      }
    } catch (err) {
      // If user cancels the native share sheet, do not show an error banner
      if (err?.name === 'AbortError') return;
    }

    // Fallback for desktop PCs/laptops or browsers without navigator.share: copy link to clipboard
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback('Link copied! Ready to paste & share.');
        setTimeout(() => setShareFeedback(''), 3500);
        return;
      }
    } catch {}

    // Legacy textarea fallback for older browsers
    try {
      const tempInput = document.createElement('textarea');
      tempInput.value = shareUrl;
      tempInput.setAttribute('readonly', '');
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      setShareFeedback('Link copied! Ready to paste & share.');
    } catch {
      setShareFeedback(`Share link: ${shareUrl}`);
    }
    setTimeout(() => setShareFeedback(''), 4000);
  };

  return (
    <div className="min-h-screen bg-[#070707] text-zinc-100 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0B0B]/95 backdrop-blur border-b border-zinc-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => setActivePage('home')}
            className="text-left focus:outline-none"
          >
            <PowerCapitalLogo size="sm" showTagline={true} />
          </button>

          <nav className="flex items-center gap-1 sm:gap-2">
            {[
              { id: 'home', label: 'Home' },
              { id: 'apply', label: 'Apply Now' },
              { id: 'track', label: 'Track Loan' },
              { id: 'staff', label: 'Staff Portal' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                  activePage === item.id
                    ? 'bg-[#D4AF37] text-black shadow-[0_0_16px_rgba(212,175,55,0.35)]'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* HOME PAGE */}
        {activePage === 'home' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
            <section className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#F5D77F] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Trusted Ghanaian Financial Solutions
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
                  Fast, Transparent Loans Built for{' '}
                  <span className="text-[#D4AF37]">Individuals &amp; Businesses</span>
                </h1>
                <p className="text-zinc-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                  Apply online in minutes, receive an instant application reference number, and track
                  your credit review from submission to disbursement.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => {
                      setSubmittedRecord(null);
                      setWizardStep(1);
                      setActivePage('apply');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-sm transition"
                  >
                    Start Loan Application
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActivePage('track')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-sm transition"
                  >
                    Track Application Status
                  </button>
                  <button
                    onClick={() =>
                      downloadHardcopyFormFile({
                        personal: formPersonal,
                        products,
                        referenceNumber: ''
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 font-semibold text-xs sm:text-sm transition"
                  >
                    <Download className="w-4 h-4 text-[#D4AF37]" />
                    Download Hardcopy Form (PDF)
                  </button>
                  <button
                    type="button"
                    onClick={handleShareWebsite}
                    aria-label="Share Power Capital website"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#D4AF37]/50 text-[#F5D77F] font-bold text-xs sm:text-sm transition cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#D4AF37]" />
                    Share
                  </button>
                </div>
                {shareFeedback && (
                  <div
                    role="status"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{shareFeedback}</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-[#101010] shadow-2xl">
                  <img
                    src="/3f361259-83b1-49ec-8888-b776f685292f.jpg"
                    alt="Power Capital business owner in Ghana"
                    className="w-full h-80 sm:h-96 object-cover object-top"
                  />
                  <div className="p-4 border-t border-zinc-800/90 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-extrabold tracking-wider uppercase text-[#D4AF37]">
                        POWER CAPITAL — BUILDING WEALTH WITH TRUST
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        Empowering salaried workers, traders &amp; SMEs across Ghana
                      </div>
                    </div>
                    <Award className="w-5 h-5 text-[#D4AF37] shrink-0" />
                  </div>
                </div>

                {/* Interactive Loan Estimator */}
                <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                      <Calculator className="w-4 h-4" />
                      Interactive Loan Estimator
                    </div>
                    <span className="text-[11px] text-zinc-400">3-Month Fixed Tenor</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-zinc-400 mb-1">Loan Product</label>
                      <select
                        value={estProductId}
                        onChange={e => setEstProductId(e.target.value)}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-white"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">
                        Amount ({formatGHS(selectedEstProduct?.minAmount)} –{' '}
                        {formatGHS(selectedEstProduct?.maxAmount)})
                      </label>
                      <input
                        type="number"
                        min={selectedEstProduct?.minAmount}
                        max={selectedEstProduct?.maxAmount}
                        step={100}
                        value={estAmount}
                        onChange={e => setEstAmount(e.target.value)}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-zinc-950 border border-zinc-800/90 p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-zinc-400">Est. Monthly Repayment</div>
                      <div className="text-lg font-black text-[#D4AF37]">
                        {formatGHS(estimateSummary.monthlyInstallment)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-zinc-400">Total Repayment (3 mos)</div>
                      <div className="text-sm font-extrabold text-white">
                        {formatGHS(estimateSummary.totalRepayment)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Loan Products Grid */}
            <section className="space-y-5">
              <div>
                <h2 className="text-2xl font-black text-white">Loan Facilities</h2>
                <p className="text-sm text-zinc-400">
                  Clear terms across personal, emergency, salary, SME, and business lending.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map(prod => (
                  <div
                    key={prod.id}
                    className="rounded-2xl bg-[#101010] border border-zinc-800 hover:border-[#D4AF37]/50 p-5 flex flex-col justify-between gap-4 transition"
                  >
                    <div className="space-y-2">
                      <div className="text-base font-extrabold text-white">{prod.name}</div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{prod.tagline}</p>
                      <ul className="space-y-1 pt-1 text-xs text-zinc-300">
                        {prod.features.map((f, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      onClick={() => {
                        setFormLoan(prev => ({
                          ...prev,
                          productId: prod.id,
                          amount: prod.minAmount
                        }));
                        setSubmittedRecord(null);
                        setWizardStep(1);
                        setActivePage('apply');
                      }}
                      className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-[#D4AF37] hover:text-black border border-zinc-700 text-xs font-extrabold transition"
                    >
                      Apply for {prod.name}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* APPLY NOW WIZARD */}
        {activePage === 'apply' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
            {submittedRecord ? (
              <div className="rounded-2xl bg-white text-zinc-900 border-2 border-[#D4AF37] shadow-xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3 text-emerald-600">
                  <CheckCircle2 className="w-7 h-7" />
                  <h2 className="text-2xl font-black text-zinc-900">Application Submitted</h2>
                </div>
                <p className="text-sm text-zinc-600">
                  Save your reference number below to track your application status at any time.
                  Please note that your loan application is subject to{' '}
                  <strong>5 working days before disbursement</strong>.
                </p>
                <div className="rounded-xl bg-amber-50 border border-[#D4AF37] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-zinc-500">Reference Number</div>
                    <div className="text-xl font-black text-amber-800">
                      {submittedRecord.referenceNumber}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-zinc-500">Requested Amount</div>
                    <div className="text-lg font-extrabold text-zinc-900">
                      {formatGHS(submittedRecord.loan.amount)}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setTrackQuery(submittedRecord.referenceNumber);
                      setTrackResult(submittedRecord);
                      setTrackSearched(true);
                      setActivePage('track');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-black font-extrabold text-xs"
                  >
                    Track This Application
                  </button>
                  <button
                    onClick={() =>
                      downloadHardcopyFormFile({
                        personal: submittedRecord.personal,
                        products,
                        referenceNumber: submittedRecord.referenceNumber
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-zinc-900 text-white font-bold text-xs"
                  >
                    Download Editable PDF Form
                  </button>
                  <button
                    onClick={() => {
                      setSubmittedRecord(null);
                      setWizardStep(1);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-zinc-100 border border-zinc-300 text-zinc-700 font-bold text-xs"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitApplication}
                className="rounded-2xl bg-white text-zinc-900 border-2 border-[#D4AF37]/70 shadow-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                  <div>
                    <h1 className="text-2xl font-black text-zinc-900">Loan Application</h1>
                    <p className="text-xs text-zinc-500 mt-1">
                      Step {wizardStep} of 5
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map(s => (
                      <span
                        key={s}
                        className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center ${
                          wizardStep === s
                            ? 'bg-[#D4AF37] text-black'
                            : wizardStep > s
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-400'
                            : 'bg-zinc-100 text-zinc-500 border border-zinc-300'
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {formErrors.length > 0 && (
                  <div className="rounded-xl bg-red-50 border border-red-300 p-4 text-xs text-red-700 space-y-1">
                    {formErrors.map((err, i) => (
                      <div key={i}>• {err}</div>
                    ))}
                  </div>
                )}

                {wizardStep === 1 && (
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Full Legal Name *</label>
                      <input
                        type="text"
                        value={formPersonal.fullName}
                        onChange={e =>
                          setFormPersonal({ ...formPersonal, fullName: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        value={formPersonal.dob}
                        onChange={e => setFormPersonal({ ...formPersonal, dob: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Ghana Card Number *</label>
                      <input
                        type="text"
                        placeholder="GHA-XXXXXXXXX-X"
                        value={formPersonal.ghanaCard}
                        onChange={e =>
                          setFormPersonal({ ...formPersonal, ghanaCard: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Primary Phone *</label>
                      <input
                        type="tel"
                        placeholder="024XXXXXXX"
                        value={formPersonal.phone}
                        onChange={e => setFormPersonal({ ...formPersonal, phone: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">WhatsApp Number</label>
                      <input
                        type="tel"
                        value={formPersonal.whatsapp}
                        onChange={e =>
                          setFormPersonal({ ...formPersonal, whatsapp: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Email Address *</label>
                      <input
                        type="email"
                        value={formPersonal.email}
                        onChange={e => setFormPersonal({ ...formPersonal, email: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Region *</label>
                      <select
                        value={formPersonal.region}
                        onChange={e => setFormPersonal({ ...formPersonal, region: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      >
                        {GHANA_REGIONS.map(r => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">City / Town *</label>
                      <input
                        type="text"
                        value={formPersonal.town}
                        onChange={e => setFormPersonal({ ...formPersonal, town: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-zinc-700 mb-1">Residential Address *</label>
                      <input
                        type="text"
                        value={formPersonal.address}
                        onChange={e =>
                          setFormPersonal({ ...formPersonal, address: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Employment Status</label>
                      <select
                        value={formEmployment.status}
                        onChange={e =>
                          setFormEmployment({ ...formEmployment, status: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      >
                        <option value="Salaried Employee">Salaried Employee</option>
                        <option value="Business owner">Business owner</option>
                        <option value="Self-Employed / Trader">Self-Employed / Trader</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Employer / Business Name *</label>
                      <input
                        type="text"
                        value={formEmployment.employerName}
                        onChange={e =>
                          setFormEmployment({ ...formEmployment, employerName: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Occupation / Role *</label>
                      <input
                        type="text"
                        value={formEmployment.occupation}
                        onChange={e =>
                          setFormEmployment({ ...formEmployment, occupation: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Net Monthly Income (GHS) *</label>
                      <input
                        type="number"
                        value={formEmployment.monthlyIncome}
                        onChange={e =>
                          setFormEmployment({ ...formEmployment, monthlyIncome: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Monthly Expenses (GHS)</label>
                      <input
                        type="number"
                        value={formEmployment.monthlyExpenses}
                        onChange={e =>
                          setFormEmployment({ ...formEmployment, monthlyExpenses: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Years in Role / Business</label>
                      <input
                        type="text"
                        value={formEmployment.yearsInRole}
                        onChange={e =>
                          setFormEmployment({ ...formEmployment, yearsInRole: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Loan Product</label>
                      <select
                        value={formLoan.productId}
                        onChange={e => {
                          const nextProd =
                            products.find(p => p.id === e.target.value) || products[0];
                          setFormLoan({
                            ...formLoan,
                            productId: nextProd.id,
                            amount: nextProd.minAmount
                          });
                        }}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatGHS(p.minAmount)} – {formatGHS(p.maxAmount)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Requested Amount (GHS) *</label>
                      <input
                        type="number"
                        value={formLoan.amount}
                        onChange={e => setFormLoan({ ...formLoan, amount: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Loan Purpose</label>
                      <input
                        type="text"
                        value={formLoan.purpose}
                        onChange={e => setFormLoan({ ...formLoan, purpose: e.target.value })}
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Disbursement Method</label>
                      <select
                        value={formDisbursement.method}
                        onChange={e =>
                          setFormDisbursement({ ...formDisbursement, method: e.target.value })
                        }
                        className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                      >
                        <option value="Mobile Money">Mobile Money</option>
                        <option value="Bank Account">Bank Account</option>
                      </select>
                    </div>

                    {formDisbursement.method === 'Mobile Money' ? (
                      <>
                        <div>
                          <label className="block font-semibold text-zinc-700 mb-1">MoMo Network</label>
                          <select
                            value={formDisbursement.momoNetwork}
                            onChange={e =>
                              setFormDisbursement({
                                ...formDisbursement,
                                momoNetwork: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                          >
                            <option value="MTN Mobile Money">MTN Mobile Money</option>
                            <option value="Telecel Cash">Telecel Cash</option>
                            <option value="AT Money">AT Money</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-zinc-700 mb-1">MoMo Number *</label>
                          <input
                            type="tel"
                            value={formDisbursement.momoNumber}
                            onChange={e =>
                              setFormDisbursement({
                                ...formDisbursement,
                                momoNumber: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="block font-semibold text-zinc-700 mb-1">Bank Name *</label>
                          <input
                            type="text"
                            value={formDisbursement.bankName}
                            onChange={e =>
                              setFormDisbursement({ ...formDisbursement, bankName: e.target.value })
                            }
                            className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-zinc-700 mb-1">Account Number *</label>
                          <input
                            type="text"
                            value={formDisbursement.bankAccountNumber}
                            onChange={e =>
                              setFormDisbursement({
                                ...formDisbursement,
                                bankAccountNumber: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {wizardStep === 4 && (
                  <div className="space-y-4 text-xs">
                    <div className="text-sm font-extrabold text-zinc-900">Guarantor Details</div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-zinc-700 mb-1">Guarantor Full Name *</label>
                        <input
                          type="text"
                          value={formGuarantor.fullName}
                          onChange={e =>
                            setFormGuarantor({ ...formGuarantor, fullName: e.target.value })
                          }
                          className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-zinc-700 mb-1">Relationship *</label>
                        <input
                          type="text"
                          value={formGuarantor.relationship}
                          onChange={e =>
                            setFormGuarantor({ ...formGuarantor, relationship: e.target.value })
                          }
                          className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-zinc-700 mb-1">Guarantor Phone *</label>
                        <input
                          type="tel"
                          value={formGuarantor.phone}
                          onChange={e =>
                            setFormGuarantor({ ...formGuarantor, phone: e.target.value })
                          }
                          className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-zinc-700 mb-1">Guarantor Ghana Card *</label>
                        <input
                          type="text"
                          value={formGuarantor.ghanaCard}
                          onChange={e =>
                            setFormGuarantor({ ...formGuarantor, ghanaCard: e.target.value })
                          }
                          className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-zinc-700 mb-1">Occupation</label>
                        <input
                          type="text"
                          value={formGuarantor.occupation}
                          onChange={e =>
                            setFormGuarantor({ ...formGuarantor, occupation: e.target.value })
                          }
                          className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-zinc-700 mb-1">Address</label>
                        <input
                          type="text"
                          value={formGuarantor.address}
                          onChange={e =>
                            setFormGuarantor({ ...formGuarantor, address: e.target.value })
                          }
                          className="w-full rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {wizardStep === 5 && (
                  <div className="space-y-4 text-xs text-zinc-700">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formDeclarations.accurateInfo}
                        onChange={e =>
                          setFormDeclarations({
                            ...formDeclarations,
                            accurateInfo: e.target.checked
                          })
                        }
                        className="mt-0.5 accent-[#D4AF37]"
                      />
                      <span>I confirm that all information provided is accurate and complete.</span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formDeclarations.termsAccepted}
                        onChange={e =>
                          setFormDeclarations({
                            ...formDeclarations,
                            termsAccepted: e.target.checked
                          })
                        }
                        className="mt-0.5 accent-[#D4AF37]"
                      />
                      <span>
                        I accept the Power Capital loan terms (subject to 5 working days before
                        disbursement) and verification process.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formDeclarations.noGuaranteeUnderstood}
                        onChange={e =>
                          setFormDeclarations({
                            ...formDeclarations,
                            noGuaranteeUnderstood: e.target.checked
                          })
                        }
                        className="mt-0.5 accent-[#D4AF37]"
                      />
                      <span>
                        I understand that submitting an application does not guarantee approval.
                      </span>
                    </label>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-zinc-200">
                  {wizardStep > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setFormErrors([]);
                        setWizardStep(s => s - 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 text-xs font-bold"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {wizardStep < 5 ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (validateWizardStep(wizardStep)) {
                          setWizardStep(s => s + 1);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black text-xs font-extrabold"
                    >
                      Continue
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmittingApp}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black text-xs font-extrabold disabled:opacity-50"
                    >
                      {isSubmittingApp ? 'Submitting...' : 'Submit Application'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}

        {/* TRACK LOAN PAGE */}
        {activePage === 'track' && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div className="rounded-2xl bg-white text-zinc-900 border-2 border-[#D4AF37]/70 shadow-xl p-6 space-y-4">
              <h1 className="text-2xl font-black text-zinc-900">Track Your Loan Application</h1>
              <p className="text-xs text-zinc-600">
                Enter your reference number (e.g. PC-GH-2026-104905), Ghana Card, or phone number.
              </p>
              <form onSubmit={handleTrackSearch} className="flex gap-2">
                <input
                  type="text"
                  value={trackQuery}
                  onChange={e => setTrackQuery(e.target.value)}
                  placeholder="PC-GH-2026-XXXXXX or GHA-..."
                  className="flex-1 rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black text-xs font-extrabold"
                >
                  <Search className="w-4 h-4" />
                  Track
                </button>
              </form>
            </div>

            {trackSearched && !trackResult && (
              <div className="rounded-2xl bg-white text-zinc-700 border border-zinc-300 p-6 text-xs">
                No matching application found for &quot;{trackQuery}&quot;.
              </div>
            )}

            {trackResult && (
              <div className="rounded-2xl bg-white text-zinc-900 border-2 border-[#D4AF37]/70 shadow-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-zinc-500">Reference Number</div>
                    <div className="text-lg font-black text-amber-800">
                      {trackResult.referenceNumber}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                    {trackResult.status}
                  </span>
                </div>
                <div className="grid sm:grid-cols-3 gap-3 text-xs bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                  <div>
                    <div className="text-zinc-500">Applicant</div>
                    <div className="font-bold text-zinc-900 mt-0.5">
                      {trackResult.personal?.fullName}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Loan Facility</div>
                    <div className="font-bold text-zinc-900 mt-0.5">
                      {trackResult.loan?.productName}
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Requested Amount</div>
                    <div className="font-bold text-zinc-900 mt-0.5">
                      {formatGHS(trackResult.loan?.amount)}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-zinc-700 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <strong className="text-amber-900">Update Note:</strong> {trackResult.publicNote}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAFF PORTAL */}
        {activePage === 'staff' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            {!loggedInStaff ? (
              <div className="max-w-md mx-auto rounded-2xl bg-[#101010] border border-zinc-800 p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-[#D4AF37]" />
                  <h1 className="text-xl font-black text-white">Staff Portal Sign In</h1>
                </div>

                {loginError && (
                  <div className="rounded-xl bg-red-500/15 border border-red-500/40 p-3 text-xs text-red-300">
                    {loginError}
                  </div>
                )}

                <form onSubmit={handleStaffLogin} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-zinc-400 mb-1">Staff Email</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={e => setLoginEmail(e.target.value)}
                      placeholder="name@powercapital.com.gh"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 pr-10 text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(p => !p)}
                        className="absolute right-3 top-2.5 text-zinc-400 hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-sm transition"
                  >
                    Sign In
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Staff Header & Cloud Sync */}
                <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-zinc-400">Signed in as</div>
                    <div className="text-base font-black text-white">
                      {loggedInStaff.name}{' '}
                      <span className="text-xs font-bold text-[#D4AF37]">
                        ({loggedInStaff.role})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={syncWithCloud}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        cloudSyncStatus === 'synced'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-zinc-900 border-zinc-700 text-zinc-200'
                      }`}
                    >
                      {cloudSyncStatus === 'synced' ? (
                        <Cloud className="w-3.5 h-3.5" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      {cloudSyncStatus === 'synced'
                        ? `Cloud Synced${lastSyncedAt ? ` (${lastSyncedAt})` : ''}`
                        : 'Sync Cloud'}
                    </button>

                    <button
                      onClick={() => setLoggedInStaff(null)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>

                {cloudSyncError && (
                  <div className="rounded-xl bg-red-500/15 border border-red-500/40 p-3 text-xs text-red-300">
                    Cloud Sync Notice: {cloudSyncError}
                  </div>
                )}

                {/* Staff Tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'applications', label: 'Loan Applications', icon: Briefcase },
                    { id: 'staff-roles', label: 'Staff & Roles', icon: Users },
                    { id: 'settings', label: 'System & Gateway Config', icon: Settings },
                    { id: 'audit', label: 'Audit Logs', icon: History }
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setStaffTab(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                          staffTab === tab.id
                            ? 'bg-[#D4AF37] text-black'
                            : 'bg-[#101010] text-zinc-300 border border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: APPLICATIONS */}
                {staffTab === 'applications' && (
                  <div className="grid lg:grid-cols-12 gap-6">
                    {/* Applications List */}
                    <div className="lg:col-span-4 rounded-2xl bg-[#101010] border border-zinc-800 p-4 space-y-3">
                      <input
                        type="text"
                        value={searchFilter}
                        onChange={e => setSearchFilter(e.target.value)}
                        placeholder="Search ref, name, phone, Ghana Card..."
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-white"
                      />
                      <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-white"
                      >
                        <option value="ALL">All Statuses ({applications.length})</option>
                        {REQUIRED_APPLICATION_STATUSES.map(st => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                        {filteredApplications.map(app => (
                          <button
                            key={app.id}
                            onClick={() => setSelectedAppId(app.id)}
                            className={`w-full text-left p-3.5 rounded-xl border transition ${
                              selectedApplication?.id === app.id
                                ? 'bg-[#D4AF37]/10 border-[#D4AF37]'
                                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold text-[#D4AF37]">
                                {app.referenceNumber}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeClass(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <div className="text-sm font-bold text-white mt-1">
                              {app.personal?.fullName}
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5">
                              {app.loan?.productName} • {formatGHS(app.loan?.amount)}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Selected Application Inspection & Messaging */}
                    <div className="lg:col-span-8 rounded-2xl bg-[#101010] border border-zinc-800 p-5 sm:p-6 space-y-5">
                      {!selectedApplication ? (
                        <div className="text-xs text-zinc-400">
                          Select an application from the list to inspect details.
                        </div>
                      ) : (
                        <>
                          {appActionBanner && (
                            <div className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 p-3 text-xs text-[#F5D77F] font-semibold">
                              {appActionBanner}
                            </div>
                          )}

                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                            <div>
                              <div className="text-xs font-extrabold text-[#D4AF37]">
                                {selectedApplication.referenceNumber}
                              </div>
                              <h2 className="text-xl font-black text-white">
                                {selectedApplication.personal?.fullName}
                              </h2>
                              <div className="text-xs text-zinc-400 mt-0.5">
                                {selectedApplication.loan?.productName} •{' '}
                                {formatGHS(selectedApplication.loan?.amount)} • Submitted{' '}
                                {formatSubmissionDate(selectedApplication.submittedAt)}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`https://wa.me/${formatGhanaPhoneForMessaging(
                                  selectedApplication.personal?.whatsapp ||
                                    selectedApplication.personal?.phone
                                )}?text=${encodeURIComponent(
                                  buildApplicantDirectMessage(selectedApplication)
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                WhatsApp Link
                              </a>
                              <button
                                onClick={handleSendAutomaticWhatsAppToApplicant}
                                disabled={isSendingWhatsApp}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-black text-xs font-extrabold disabled:opacity-50"
                              >
                                <Send className="w-3.5 h-3.5" />
                                {isSendingWhatsApp ? 'Sending WA...' : 'Send Auto WhatsApp'}
                              </button>
                              <button
                                onClick={handleSendAutomaticSmsToApplicant}
                                disabled={isSendingSms}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500 text-white text-xs font-extrabold disabled:opacity-50"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {isSendingSms ? 'Sending SMS...' : 'Send Auto SMS'}
                              </button>
                              {loggedInStaff.role === 'Administrator' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingDeleteConfirm({
                                      type: 'application',
                                      item: selectedApplication,
                                      title: 'Confirm Application Deletion',
                                      message: `Are you sure you want to permanently delete application ${selectedApplication.referenceNumber} for ${selectedApplication.personal?.fullName || 'this applicant'}?`
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-bold"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Custom Direct Message Box */}
                          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
                            <label className="block text-[11px] font-bold text-zinc-400">
                              Custom WhatsApp / SMS Message (leave blank to use default status message)
                            </label>
                            <textarea
                              rows={2}
                              value={smsCustomDraft}
                              onChange={e => setSmsCustomDraft(e.target.value)}
                              placeholder={buildApplicantDirectMessage(selectedApplication)}
                              className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-white"
                            />
                          </div>

                          {/* Status Update Controls */}
                          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
                            <div className="text-xs font-extrabold uppercase text-[#D4AF37]">
                              Update Application Status
                            </div>
                            <div className="grid sm:grid-cols-3 gap-3 text-xs">
                              <select
                                value={nextStatusDraft}
                                onChange={e => setNextStatusDraft(e.target.value)}
                                className="rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                              >
                                {REQUIRED_APPLICATION_STATUSES.map(st => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                value={statusNoteDraft}
                                onChange={e => setStatusNoteDraft(e.target.value)}
                                placeholder="Public status note for applicant..."
                                className="sm:col-span-2 rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                              />
                            </div>
                            <button
                              onClick={handleUpdateApplicationStatus}
                              className="px-4 py-2 rounded-xl bg-[#D4AF37] text-black font-extrabold text-xs"
                            >
                              Save Status &amp; Notify Applicant
                            </button>
                          </div>

                          {/* Applicant, Employment, Loan, Disbursement & Guarantor Details */}
                          <div className="grid sm:grid-cols-2 gap-4 text-xs">
                            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-1.5">
                              <div className="font-extrabold text-[#D4AF37] uppercase">
                                1. Personal Details
                              </div>
                              <div>Ghana Card: {selectedApplication.personal?.ghanaCard}</div>
                              <div>Phone: {selectedApplication.personal?.phone}</div>
                              <div>WhatsApp: {selectedApplication.personal?.whatsapp || 'N/A'}</div>
                              <div>Email: {selectedApplication.personal?.email}</div>
                              <div>
                                Address: {selectedApplication.personal?.address},{' '}
                                {selectedApplication.personal?.town} (
                                {selectedApplication.personal?.region})
                              </div>
                            </div>

                            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-1.5">
                              <div className="font-extrabold text-[#D4AF37] uppercase">
                                2. Employment &amp; Income
                              </div>
                              <div>Status: {selectedApplication.employment?.status}</div>
                              <div>Employer: {selectedApplication.employment?.employerName}</div>
                              <div>Occupation: {selectedApplication.employment?.occupation}</div>
                              <div>
                                Monthly Income:{' '}
                                {formatGHS(selectedApplication.employment?.monthlyIncome)}
                              </div>
                            </div>

                            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-1.5">
                              <div className="font-extrabold text-[#D4AF37] uppercase">
                                3. Loan &amp; Disbursement
                              </div>
                              <div>Facility: {selectedApplication.loan?.productName}</div>
                              <div>Amount: {formatGHS(selectedApplication.loan?.amount)}</div>
                              <div>Method: {selectedApplication.disbursement?.method}</div>
                              <div>
                                Account:{' '}
                                {selectedApplication.disbursement?.method === 'Mobile Money'
                                  ? `${selectedApplication.disbursement?.momoNetwork} (${selectedApplication.disbursement?.momoNumber})`
                                  : `${selectedApplication.disbursement?.bankName} (${selectedApplication.disbursement?.bankAccountNumber})`}
                              </div>
                            </div>

                            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-1.5">
                              <div className="font-extrabold text-[#D4AF37] uppercase">
                                4. Guarantor Details
                              </div>
                              <div>Name: {selectedApplication.guarantor?.fullName || 'N/A'}</div>
                              <div>
                                Relationship: {selectedApplication.guarantor?.relationship || 'N/A'}
                              </div>
                              <div>Phone: {selectedApplication.guarantor?.phone || 'N/A'}</div>
                              <div>
                                Ghana Card: {selectedApplication.guarantor?.ghanaCard || 'N/A'}
                              </div>
                              <div>Address: {selectedApplication.guarantor?.address || 'N/A'}</div>
                            </div>
                          </div>

                          {/* Repayment Ledger (Clickable Accordion with Full Repayment Details & Form) */}
                          <div className="rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden text-xs">
                            <button
                              type="button"
                              onClick={() => setIsLedgerOpen(prev => !prev)}
                              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-zinc-900/70 transition"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="font-extrabold uppercase text-[#D4AF37]">
                                  Repayment Ledger
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    selectedApplication.repaymentLedger?.fullPaymentDone
                                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                  }`}
                                >
                                  {selectedApplication.repaymentLedger?.fullPaymentDone
                                    ? 'Paid in Full'
                                    : `Balance: ${formatGHS(
                                        selectedApplication.repaymentLedger?.remainingBalance ??
                                          selectedApplication.loan?.amount ??
                                          0
                                      )}`}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400">
                                {isLedgerOpen ? 'Hide Details' : 'Click to Reveal Full Details'}
                                <ChevronRight
                                  className={`w-4 h-4 text-[#D4AF37] transition-transform ${
                                    isLedgerOpen ? 'rotate-90' : ''
                                  }`}
                                />
                              </span>
                            </button>

                            {isLedgerOpen && (
                              <div className="p-4 pt-0 border-t border-zinc-800/80 space-y-4">
                                {/* Full Repayment Summary Snapshot */}
                                <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 p-3.5 space-y-2.5 mt-3">
                                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#F5D77F]">
                                    Full Applicant Repayment Details
                                  </div>
                                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-zinc-300">
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Principal Loan Amount
                                      </span>
                                      <strong className="text-white">
                                        {formatGHS(selectedApplication.loan?.amount ?? 0)}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Amount Paid
                                      </span>
                                      <strong className="text-emerald-400">
                                        {formatGHS(
                                          selectedApplication.repaymentLedger?.amountPaid ?? 0
                                        )}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Remaining Balance
                                      </span>
                                      <strong className="text-amber-300">
                                        {formatGHS(
                                          selectedApplication.repaymentLedger?.remainingBalance ??
                                            selectedApplication.loan?.amount ??
                                            0
                                        )}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Means of Payment
                                      </span>
                                      <strong className="text-white">
                                        {selectedApplication.repaymentLedger?.paymentMethod ||
                                          selectedApplication.disbursement?.method ||
                                          'Not Recorded'}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Account / MoMo Details
                                      </span>
                                      <strong className="text-white">
                                        {(selectedApplication.repaymentLedger?.paymentMethod ||
                                          selectedApplication.disbursement?.method) ===
                                        'Bank Account'
                                          ? `${
                                              selectedApplication.repaymentLedger?.bankName ||
                                              selectedApplication.disbursement?.bankName ||
                                              'Bank'
                                            } • ${
                                              selectedApplication.repaymentLedger
                                                ?.bankAccountNumber ||
                                              selectedApplication.disbursement
                                                ?.bankAccountNumber ||
                                              'N/A'
                                            }${
                                              selectedApplication.repaymentLedger
                                                ?.bankAccountName ||
                                              selectedApplication.disbursement?.bankAccountName
                                                ? ` (${
                                                    selectedApplication.repaymentLedger
                                                      ?.bankAccountName ||
                                                    selectedApplication.disbursement
                                                      ?.bankAccountName
                                                  })`
                                                : ''
                                            }`
                                          : `${
                                              selectedApplication.repaymentLedger?.momoNetwork ||
                                              selectedApplication.disbursement?.momoNetwork ||
                                              'Mobile Money'
                                            } • ${
                                              selectedApplication.repaymentLedger?.momoNumber ||
                                              selectedApplication.disbursement?.momoNumber ||
                                              'N/A'
                                            }`}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Date Paid
                                      </span>
                                      <strong className="text-white">
                                        {selectedApplication.repaymentLedger?.datePaid
                                          ? formatSubmissionDate(
                                              selectedApplication.repaymentLedger.datePaid
                                            )
                                          : 'Not Paid Yet'}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Repayment Deadline
                                      </span>
                                      <strong className="text-white">
                                        {selectedApplication.repaymentLedger?.deadlineDate
                                          ? formatSubmissionDate(
                                              selectedApplication.repaymentLedger.deadlineDate
                                            )
                                          : 'Not Set'}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Transaction / Receipt Ref
                                      </span>
                                      <strong className="text-white">
                                        {selectedApplication.repaymentLedger?.transactionRef ||
                                          'N/A'}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-zinc-500 block text-[10px]">
                                        Payment Status
                                      </span>
                                      <strong
                                        className={
                                          selectedApplication.repaymentLedger?.fullPaymentDone
                                            ? 'text-emerald-400'
                                            : 'text-amber-300'
                                        }
                                      >
                                        {selectedApplication.repaymentLedger?.fullPaymentDone
                                          ? 'Completed (Full Payment Done)'
                                          : 'Active / Part Payment'}
                                      </strong>
                                    </div>
                                  </div>
                                  {selectedApplication.repaymentLedger?.recordedBy && (
                                    <div className="text-[10px] text-zinc-400 pt-1 border-t border-zinc-800">
                                      Last updated by{' '}
                                      <span className="text-zinc-200">
                                        {selectedApplication.repaymentLedger.recordedBy}
                                      </span>
                                      {selectedApplication.repaymentLedger.recordedAt
                                        ? ` on ${formatSubmissionDate(
                                            selectedApplication.repaymentLedger.recordedAt
                                          )}`
                                        : ''}
                                    </div>
                                  )}
                                </div>

                                {/* Staff & Admin Repayment Entry Form */}
                                <div className="space-y-3">
                                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-300">
                                    Record / Update Repayment &amp; Means of Payment
                                  </div>

                                  <div className="grid sm:grid-cols-3 gap-3">
                                    <div>
                                      <label className="block text-zinc-400 mb-1">
                                        Means of Payment
                                      </label>
                                      <select
                                        value={ledgerPaymentMethodDraft}
                                        onChange={e =>
                                          setLedgerPaymentMethodDraft(e.target.value)
                                        }
                                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                      >
                                        <option value="Mobile Money">Mobile Money</option>
                                        <option value="Bank Account">Bank Account</option>
                                      </select>
                                    </div>

                                    {ledgerPaymentMethodDraft === 'Mobile Money' ? (
                                      <>
                                        <div>
                                          <label className="block text-zinc-400 mb-1">
                                            MoMo Network
                                          </label>
                                          <select
                                            value={ledgerMomoNetworkDraft}
                                            onChange={e =>
                                              setLedgerMomoNetworkDraft(e.target.value)
                                            }
                                            className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                          >
                                            <option value="MTN Mobile Money">
                                              MTN Mobile Money
                                            </option>
                                            <option value="Telecel Cash">Telecel Cash</option>
                                            <option value="AT Money">AT Money</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="block text-zinc-400 mb-1">
                                            MoMo Number Used
                                          </label>
                                          <input
                                            type="tel"
                                            placeholder="024XXXXXXX"
                                            value={ledgerMomoNumberDraft}
                                            onChange={e =>
                                              setLedgerMomoNumberDraft(e.target.value)
                                            }
                                            className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                          />
                                        </div>
                                      </>
                                    ) : (
                                      <>
                                        <div>
                                          <label className="block text-zinc-400 mb-1">
                                            Bank Name
                                          </label>
                                          <input
                                            type="text"
                                            placeholder="e.g. GCB Bank PLC"
                                            value={ledgerBankNameDraft}
                                            onChange={e =>
                                              setLedgerBankNameDraft(e.target.value)
                                            }
                                            className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-zinc-400 mb-1">
                                            Bank Account Number
                                          </label>
                                          <input
                                            type="text"
                                            placeholder="Account number"
                                            value={ledgerBankAccountNumberDraft}
                                            onChange={e =>
                                              setLedgerBankAccountNumberDraft(e.target.value)
                                            }
                                            className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                          />
                                        </div>
                                      </>
                                    )}
                                  </div>

                                  {ledgerPaymentMethodDraft === 'Bank Account' && (
                                    <div>
                                      <label className="block text-zinc-400 mb-1">
                                        Bank Account Name
                                      </label>
                                      <input
                                        type="text"
                                        placeholder="Account holder name"
                                        value={ledgerBankAccountNameDraft}
                                        onChange={e =>
                                          setLedgerBankAccountNameDraft(e.target.value)
                                        }
                                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                      />
                                    </div>
                                  )}

                                  <div className="grid sm:grid-cols-3 gap-3">
                                    <div>
                                      <label className="block text-zinc-400 mb-1">
                                        Amount Paid (GHS)
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={ledgerAmountPaidDraft}
                                        onChange={e => setLedgerAmountPaidDraft(e.target.value)}
                                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-zinc-400 mb-1">Date Paid</label>
                                      <input
                                        type="date"
                                        value={ledgerPaymentDateDraft}
                                        onChange={e => setLedgerPaymentDateDraft(e.target.value)}
                                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-zinc-400 mb-1">
                                        Repayment Deadline
                                      </label>
                                      <input
                                        type="date"
                                        value={ledgerDeadlineDraft}
                                        onChange={e => setLedgerDeadlineDraft(e.target.value)}
                                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid sm:grid-cols-2 gap-3 items-end">
                                    <div>
                                      <label className="block text-zinc-400 mb-1">
                                        Transaction ID / Receipt Reference (Optional)
                                      </label>
                                      <input
                                        type="text"
                                        placeholder="e.g. MoMo Txn ID or Bank Ref"
                                        value={ledgerTransactionRefDraft}
                                        onChange={e =>
                                          setLedgerTransactionRefDraft(e.target.value)
                                        }
                                        className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                                      />
                                    </div>
                                    <div className="pb-1.5">
                                      <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                                        <input
                                          type="checkbox"
                                          checked={ledgerFullPaymentDone}
                                          onChange={e =>
                                            setLedgerFullPaymentDone(e.target.checked)
                                          }
                                          className="accent-[#D4AF37]"
                                        />
                                        <span>Mark Full Payment Done</span>
                                      </label>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
                                    <span className="text-zinc-400">
                                      Calculated Remaining Balance:{' '}
                                      <strong className="text-white">
                                        {formatGHS(
                                          ledgerFullPaymentDone
                                            ? 0
                                            : Math.max(
                                                0,
                                                Number(selectedApplication.loan?.amount || 0) -
                                                  (Number(ledgerAmountPaidDraft) || 0)
                                              )
                                        )}
                                      </strong>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={handleSaveRepaymentLedger}
                                      className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold"
                                    >
                                      Save Repayment Details
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Internal Notes */}
                          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2.5 text-xs">
                            <div className="font-extrabold uppercase text-zinc-300">
                              Internal Credit Notes
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={internalNoteDraft}
                                onChange={e => setInternalNoteDraft(e.target.value)}
                                placeholder="Add internal note..."
                                className="flex-1 rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-white"
                              />
                              <button
                                onClick={handleAddInternalNote}
                                className="px-3.5 py-2 rounded-xl bg-[#D4AF37] text-black font-extrabold"
                              >
                                Add Note
                              </button>
                            </div>
                            <div className="space-y-1.5 max-h-36 overflow-y-auto">
                              {(selectedApplication.notes || []).map(n => (
                                <div
                                  key={n.id}
                                  className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800"
                                >
                                  <div className="text-[10px] text-zinc-400">
                                    {n.author} • {formatSubmissionDate(n.timestamp)}
                                  </div>
                                  <div className="text-zinc-200 mt-0.5">{n.text}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Delivery Logs */}
                          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
                            <div className="text-xs font-extrabold uppercase text-zinc-300">
                              Automatic WhatsApp, SMS &amp; Email Log
                            </div>
                            <div className="space-y-2 max-h-48 overflow-y-auto text-[11px]">
                              {(selectedApplication.whatsappDeliveries || []).map(wa => (
                                <div
                                  key={wa.id}
                                  className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-emerald-400">
                                      WhatsApp → {wa.to}
                                    </span>
                                    {wa.error && (
                                      <div className="text-red-400 text-[10px]">{wa.error}</div>
                                    )}
                                  </div>
                                  <span
                                    className={`font-bold ${
                                      wa.status === 'Sent' ? 'text-emerald-400' : 'text-red-400'
                                    }`}
                                  >
                                    {wa.status}
                                  </span>
                                </div>
                              ))}
                              {(selectedApplication.smsDeliveries || []).map(sms => (
                                <div
                                  key={sms.id}
                                  className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-blue-400">
                                      SMS → {sms.to}
                                    </span>
                                    {sms.error && (
                                      <div className="text-red-400 text-[10px]">{sms.error}</div>
                                    )}
                                  </div>
                                  <span
                                    className={`font-bold ${
                                      sms.status === 'Sent' ? 'text-emerald-400' : 'text-red-400'
                                    }`}
                                  >
                                    {sms.status}
                                  </span>
                                </div>
                              ))}
                              {(selectedApplication.emailDeliveries || []).map(em => (
                                <div
                                  key={em.id}
                                  className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-[#F5D77F]">
                                      Email → {em.to}
                                    </span>
                                    <div className="text-zinc-400 text-[10px]">{em.subject}</div>
                                    {em.error && (
                                      <div className="text-red-400 text-[10px]">{em.error}</div>
                                    )}
                                  </div>
                                  <span
                                    className={`font-bold ${
                                      em.status === 'Sent' ? 'text-emerald-400' : 'text-red-400'
                                    }`}
                                  >
                                    {em.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: STAFF & ROLES */}
                {staffTab === 'staff-roles' && (
                  <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                      <h2 className="text-base font-black text-white">Staff Directory</h2>
                      {staffMgmtBanner && (
                        <div className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 p-3 text-xs text-[#F5D77F]">
                          {staffMgmtBanner}
                        </div>
                      )}
                      <div className="space-y-2.5">
                        {staffMembers.map(st => (
                          <div
                            key={st.id}
                            className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate">{st.name}</div>
                              <div className="text-xs text-zinc-400 truncate">{st.email}</div>
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37]/15 text-[#F5D77F]">
                                {st.role}
                              </span>
                            </div>
                            {loggedInStaff.role === 'Administrator' && (
                              <button
                                onClick={() => requestDeleteStaffMember(st)}
                                className="px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-bold shrink-0"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {loggedInStaff.role === 'Administrator' && (
                      <form
                        onSubmit={handleAddStaffMember}
                        className="lg:col-span-7 rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4 text-xs"
                      >
                        <div>
                          <h2 className="text-base font-black text-white">Add New Staff Account</h2>
                          <p className="text-zinc-400 mt-1 leading-relaxed">
                            Use the staff member&apos;s own active email address (for example{' '}
                            <span className="text-[#F5D77F] font-semibold">
                              firstname.lastname@powercapital.com.gh
                            </span>{' '}
                            or their personal Gmail address) — they will enter this exact email and
                            password on the Staff Portal Sign In screen.
                          </p>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-zinc-400 mb-1">Full Name</label>
                            <input
                              type="text"
                              placeholder="e.g. Ama Boateng"
                              value={newStaffName}
                              onChange={e => setNewStaffName(e.target.value)}
                              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-zinc-400 mb-1">Staff Sign-In Email</label>
                            <input
                              type="email"
                              placeholder="e.g. ama.boateng@powercapital.com.gh"
                              value={newStaffEmail}
                              onChange={e => setNewStaffEmail(e.target.value)}
                              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-zinc-400 mb-1">Password</label>
                            <input
                              type="password"
                              value={newStaffPassword}
                              onChange={e => setNewStaffPassword(e.target.value)}
                              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-zinc-400 mb-1">Role</label>
                            <select
                              value={newStaffRole}
                              onChange={e => setNewStaffRole(e.target.value)}
                              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                            >
                              <option value="Credit Officer">Credit Officer</option>
                              <option value="Administrator">Administrator</option>
                            </select>
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-black font-extrabold"
                        >
                          Create Staff Account
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* TAB 3: SYSTEM & GATEWAY CONFIG */}
                {staffTab === 'settings' && (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Email Relay Config */}
                    <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                      <div className="flex items-center gap-2 text-sm font-black text-white">
                        <Mail className="w-4 h-4 text-[#D4AF37]" />
                        Email Relay Configuration
                      </div>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block text-zinc-400 mb-1">Email Relay URL</label>
                          <input
                            type="url"
                            value={companySettings.emailBackendUrl}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                emailBackendUrl: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1">
                            Admin Notification Email
                          </label>
                          <input
                            type="email"
                            value={companySettings.adminNotificationEmail}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                adminNotificationEmail: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                          <input
                            type="checkbox"
                            checked={Boolean(companySettings.autoSendStatusEmail)}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                autoSendStatusEmail: e.target.checked
                              })
                            }
                            className="accent-[#D4AF37]"
                          />
                          <span>Auto-Email on Status Change</span>
                        </label>
                        <button
                          onClick={handleTestEmailRelay}
                          className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-black font-extrabold text-xs"
                        >
                          Send Test Email
                        </button>
                        {emailTestStatus && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              emailTestStatus.type === 'success'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : emailTestStatus.type === 'error'
                                ? 'bg-red-500/15 text-red-300'
                                : 'bg-zinc-900 text-zinc-300'
                            }`}
                          >
                            {emailTestStatus.text}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Automatic SMS Gateway Config */}
                    <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                      <div className="flex items-center gap-2 text-sm font-black text-white">
                        <Phone className="w-4 h-4 text-blue-400" />
                        Automatic SMS Gateway Configuration
                      </div>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block text-zinc-400 mb-1">SMS Provider</label>
                          <select
                            value={companySettings.smsProvider}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                smsProvider: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          >
                            <option value="custom-webhook">
                              Vercel / Serverless SMS Webhook
                            </option>
                            <option value="arkesel">Arkesel Ghana SMS Relay</option>
                            <option value="hubtel">Hubtel SMS Relay</option>
                            <option value="make-webhook">Make.com SMS Scenario Webhook</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1">
                            SMS Gateway Webhook / API Endpoint URL
                          </label>
                          <input
                            type="url"
                            value={companySettings.smsGatewayUrl}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                smsGatewayUrl: e.target.value
                              })
                            }
                            placeholder="https://your-sms-relay.vercel.app/api/send-sms"
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1">
                            Sender ID (Max 11 chars)
                          </label>
                          <input
                            type="text"
                            maxLength={11}
                            value={companySettings.smsSenderId}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                smsSenderId: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                          <input
                            type="checkbox"
                            checked={Boolean(companySettings.autoSendStatusSms)}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                autoSendStatusSms: e.target.checked
                              })
                            }
                            className="accent-[#D4AF37]"
                          />
                          <span>Auto-SMS on Submission &amp; Status Change</span>
                        </label>
                        <button
                          onClick={handleTestSmsGateway}
                          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs"
                        >
                          Send Test SMS
                        </button>
                        {smsTestStatus && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              smsTestStatus.type === 'success'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : smsTestStatus.type === 'error'
                                ? 'bg-red-500/15 text-red-300'
                                : 'bg-zinc-900 text-zinc-300'
                            }`}
                          >
                            {smsTestStatus.text}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Automatic WhatsApp Gateway Config */}
                    <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                      <div className="flex items-center gap-2 text-sm font-black text-white">
                        <MessageSquare className="w-4 h-4 text-emerald-400" />
                        Automatic WhatsApp Gateway Configuration
                      </div>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block text-zinc-400 mb-1">
                            WhatsApp Gateway Provider
                          </label>
                          <select
                            value={companySettings.whatsappProvider}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                whatsappProvider: e.target.value
                              })
                            }
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          >
                            <option value="custom-webhook">
                              Vercel / Serverless WhatsApp Webhook
                            </option>
                            <option value="meta-cloud-api">Meta WhatsApp Cloud API Relay</option>
                            <option value="twilio-whatsapp">Twilio WhatsApp Relay</option>
                            <option value="make-webhook">Make.com WhatsApp Scenario Webhook</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-zinc-400 mb-1">
                            WhatsApp Gateway Webhook / API Endpoint URL
                          </label>
                          <input
                            type="url"
                            value={companySettings.whatsappGatewayUrl}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                whatsappGatewayUrl: e.target.value
                              })
                            }
                            placeholder="https://your-whatsapp-relay.vercel.app/api/send-whatsapp"
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
                          <input
                            type="checkbox"
                            checked={Boolean(companySettings.autoSendStatusWhatsApp)}
                            onChange={e =>
                              setCompanySettings({
                                ...companySettings,
                                autoSendStatusWhatsApp: e.target.checked
                              })
                            }
                            className="accent-[#D4AF37]"
                          />
                          <span>Auto-WhatsApp on Submission &amp; Status Change</span>
                        </label>
                        <button
                          onClick={handleTestWhatsAppGateway}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs"
                        >
                          Send Test WhatsApp
                        </button>
                        {whatsappTestStatus && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              whatsappTestStatus.type === 'success'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : whatsappTestStatus.type === 'error'
                                ? 'bg-red-500/15 text-red-300'
                                : 'bg-zinc-900 text-zinc-300'
                            }`}
                          >
                            {whatsappTestStatus.text}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: AUDIT LOGS */}
                {staffTab === 'audit' && (
                  <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                    <h2 className="text-base font-black text-white">System &amp; Staff Audit Logs</h2>
                    <div className="space-y-2 max-h-[500px] overflow-y-auto text-xs">
                      {auditLogs.map(log => (
                        <div
                          key={log.id}
                          className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-[#D4AF37]">{log.action}</span>{' '}
                            <span className="text-zinc-400">({log.target})</span>
                            <div className="text-zinc-200 mt-0.5">{log.details}</div>
                          </div>
                          <div className="text-right text-[11px] text-zinc-400">
                            <div>{log.actor}</div>
                            <div>{formatSubmissionDate(log.timestamp)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Custom Confirmation Modal */}
      {pendingDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-zinc-950 border border-[#D4AF37]/60 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-amber-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-black text-white">
                {pendingDeleteConfirm.title}
              </h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {pendingDeleteConfirm.message}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteAction}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-extrabold text-white"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-800/90 bg-[#050505] py-6 px-4 sm:px-6 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <PowerCapitalLogo size="sm" showTagline={false} />
          <div className="text-center sm:text-right">
            <div>WhatsApp: 0598509033 • Tel: 0200842320 • powercapitalloans@gmail.com</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              POWER CAPITAL — Building Wealth with Trust
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
