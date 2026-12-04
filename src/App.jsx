import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Shield,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MessageSquare,
  FileText,
  ArrowRight,
  ArrowLeft,
  Search,
  Lock,
  LogOut,
  LayoutDashboard,
  Users,
  Briefcase,
  Settings,
  History,
  AlertTriangle,
  Eye,
  EyeOff,
  Calculator,
  Building2,
  Award,
  Sparkles,
  Check,
  RefreshCw,
  Send,
  ChevronRight,
  Download,
  Printer,
  Cloud,
  CloudOff
} from 'lucide-react';

// ============================================================================
// 0. SUPABASE SHARED CLOUD DATABASE CONFIGURATION (CROSS-DEVICE SYNC)
// ============================================================================

const SUPABASE_URL = 'https://ezthyijhwpeqmahuwqbs.supabase.co';

const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6dGh5aWpod3BlcW1haHV3cWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMDUyNzUsImV4cCI6MjExMTc4MTI3NX0.a0_vPZBIs5saVdluPqcYE4LCQtv-Dmv2wz5XTg2whQQ'
const SUPABASE_TABLE = 'loan_applications';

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
// 2. EMAIL SECURITY, FORMATTING & GMAIL SMTP DISPATCH HELPERS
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
    `For assistance, reply here or call 0200842320 / WhatsApp 0598509033.`
  ].join('\n');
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

function downloadHardcopyFormFile({ personal, products, referenceNumber = '' }) {
  const htmlContent = buildHardcopyFormHtml({
    personal,
    products,
    referenceNumber
  });
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeRef = (referenceNumber || personal?.fullName || 'Hardcopy-Form')
    .toString()
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-');
  link.href = url;
  link.download = `Power-Capital-Loan-Form-${safeRef}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function openPrintableHardcopyForm({ personal, products, referenceNumber = '' }) {
  const htmlContent = buildHardcopyFormHtml({
    personal,
    products,
    referenceNumber
  });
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

function sanitizeEmailErrorMessage(rawMessage = '') {
  return String(rawMessage || 'Email delivery failed')
    .replace(/GHA-[A-Z0-9-]+/gi, '[REDACTED_ID]')
    .replace(/\b\d{10,16}\b/g, '[REDACTED_NUMBER]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
    .slice(0, 220);
}

function getStatusNextSteps(status, infoMessage = '') {
  const customInfo = infoMessage ? ` Requested details: ${infoMessage}.` : '';
  switch (status) {
    case 'Application Received':
      return 'Your application is queued for initial intake and completeness verification. Our team will notify you as review begins.';
    case 'Under Review':
      return 'Our credit assessment team is currently reviewing your application details and supporting documentation.';
    case 'Additional Information Required':
      return `Please provide the requested information or supporting documents promptly so we can continue your assessment.${customInfo}`;
    case 'Approved':
      return 'Congratulations! Your loan application has been approved. Our team will reach out with agreement and next-step instructions.';
    case 'Rejected':
      return 'After careful assessment, we are unable to approve this application at this time. You may contact our team for general guidance or reapply in the future.';
    case 'Awaiting Agreement':
      return 'Please review and complete the formal Power Capital Loan Agreement terms before disbursement can proceed.';
    case 'Awaiting Disbursement':
      return 'Your loan agreement is being finalized for payout processing in accordance with our disbursement schedule.';
    case 'Disbursed':
      return 'Your approved loan funds have been disbursed. Please keep your reference number handy and follow your agreed repayment schedule.';
    case 'Completed':
      return 'Your loan facility has been marked as completed. Thank you for banking with Power Capital.';
    default:
      return 'Please contact Power Capital using your application reference number for further assistance.';
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Approved':
    case 'Disbursed':
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
    case 'Rejected':
      return 'bg-red-500/15 text-red-300 border border-red-500/30';
    case 'Additional Information Required':
      return 'bg-orange-500/15 text-orange-300 border border-orange-500/30';
    case 'Awaiting Agreement':
    case 'Awaiting Disbursement':
      return 'bg-blue-500/15 text-blue-300 border border-blue-500/30';
    default:
      return 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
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
              <div>WhatsApp: <strong style="color:#FFFFFF;">0598509033</strong> &bull; Telephone: <strong style="color:#FFFFFF;">0200842320</strong></div>
              <div style="color:#9CA3AF;font-size:11px;margin-top:6px;">Automated notification from Power Capital Operations.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildEmailMessageSpec({
  type,
  application,
  status,
  note,
  additionalInfoMessage,
  adminEmail,
  companySettings
}) {
  const ref = application?.referenceNumber || 'N/A';
  const applicantName = application?.personal?.fullName || 'Applicant';
  const phone = application?.personal?.phone || 'Not provided';
  const applicantEmail = (application?.personal?.email || '').trim();
  const loanType = application?.loan?.productName || 'Loan Facility';
  const amountFormatted = `GHS ${Number(application?.loan?.amount || 0).toLocaleString()}`;
  const purpose = application?.loan?.purpose || 'Not specified';
  const submissionDate = formatSubmissionDate(application?.submittedAt);
  const currentStatus = status || application?.status || 'Application Received';
  const staffPortalUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/?portal=staff`
      : 'Staff Operations Dashboard';
  const internalRecipient = companySettings?.internalNotificationEmail || 'powercapitalloans@gmail.com';

  if (type === 'INTERNAL_NEW_APPLICATION') {
    const subject = `NEW LOAN APPLICATION — ${ref}`;
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: 'New Submission',
      bodyHtml: `
        <h2 style="margin:0 0 12px;color:#050505;font-size:18px;">New Loan Application Submitted</h2>
        <p style="margin:0 0 16px;color:#374151;">A new loan application has been saved and is ready for review in the staff dashboard.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" border="0" style="border-collapse:collapse;background-color:#FFFDF5;border:1px solid #E5E7EB;border-radius:8px;">
          <tr><td style="font-weight:700;color:#050505;width:42%;">Applicant Full Name</td><td style="color:#111827;">${applicantName}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Application Reference</td><td style="color:#9A6E09;font-weight:700;">${ref}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Phone Number</td><td style="color:#111827;">${phone}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Email Address</td><td style="color:#111827;">${applicantEmail || 'Not supplied'}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Loan Type</td><td style="color:#111827;">${loanType}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Requested Loan Amount</td><td style="color:#111827;font-weight:700;">${amountFormatted}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Loan Purpose</td><td style="color:#111827;">${purpose}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Submission Date</td><td style="color:#111827;">${submissionDate}</td></tr>
          <tr><td style="font-weight:700;color:#050505;">Application Status</td><td style="color:#111827;">${currentStatus}</td></tr>
        </table>
        <p style="margin:18px 0 6px;"><strong>Staff Dashboard Link:</strong> <a href="${staffPortalUrl}" style="color:#9A6E09;font-weight:700;">${staffPortalUrl}</a></p>
        <p style="margin:12px 0 0;font-size:11px;color:#6B7280;">Sensitive identification numbers, bank/Mobile Money accounts, and credentials are intentionally omitted from email alerts.</p>
      `
    });
    const text = [
      `NEW LOAN APPLICATION — ${ref}`,
      `Applicant Full Name: ${applicantName}`,
      `Application Reference: ${ref}`,
      `Phone Number: ${phone}`,
      `Email Address: ${applicantEmail || 'Not supplied'}`,
      `Loan Type: ${loanType}`,
      `Requested Loan Amount: ${amountFormatted}`,
      `Loan Purpose: ${purpose}`,
      `Submission Date: ${submissionDate}`,
      `Application Status: ${currentStatus}`,
      `Review in Staff Dashboard: ${staffPortalUrl}`
    ].join('\n');
    return { to: internalRecipient, subject, html, text };
  }

  if (type === 'APPLICANT_CONFIRMATION') {
    if (!applicantEmail) return null;
    const subject = 'POWER CAPITAL — YOUR LOAN APPLICATION HAS BEEN RECEIVED';
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: 'Application Received',
      bodyHtml: `
        <p style="margin:0 0 12px;">Dear <strong>${applicantName}</strong>,</p>
        <p style="margin:0 0 12px;">Thank you for submitting your loan application to Power Capital.</p>
        <p style="margin:0 0 14px;">We confirm that your application has been successfully received and is currently pending review.</p>
        <div style="background-color:#050505;color:#FFFFFF;border-left:4px solid #D4AF37;padding:14px 16px;border-radius:8px;margin:0 0 16px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#F5D77F;">Your Application Reference Number</div>
          <div style="font-size:20px;font-weight:800;color:#D4AF37;margin-top:4px;">${ref}</div>
        </div>
        <p style="margin:0 0 6px;"><strong>Loan amount requested:</strong> ${amountFormatted}</p>
        <p style="margin:0 0 6px;"><strong>Loan type:</strong> ${loanType}</p>
        <p style="margin:0 0 14px;"><strong>Submission date:</strong> ${submissionDate}</p>
        <p style="margin:0 0 12px;">You may use your application reference number to track your application through our website.</p>
        <p style="margin:0 0 14px;background-color:#FFFDF5;border:1px solid #FDE68A;padding:12px;border-radius:8px;color:#374151;font-size:13px;">Please note that submitting an application does not guarantee loan approval. Our team will review your application and contact you regarding the next steps.</p>
        <p style="margin:0 0 4px;">If you require assistance, please contact us:</p>
        <p style="margin:0 0 14px;">WhatsApp: <strong>0598509033</strong><br />Telephone: <strong>0200842320</strong></p>
        <p style="margin:0 0 12px;">Thank you for choosing Power Capital.</p>
        <p style="margin:0;font-weight:700;color:#9A6E09;">Building Wealth with Trust.<br /><span style="color:#050505;">Power Capital<br />Financial Solutions</span></p>
      `
    });
    const text = [
      `Dear ${applicantName},`,
      '',
      'Thank you for submitting your loan application to Power Capital.',
      'We confirm that your application has been successfully received and is currently pending review.',
      '',
      'Your application reference number is:',
      ref,
      '',
      `Loan amount requested: ${amountFormatted}`,
      `Loan type: ${loanType}`,
      `Submission date: ${submissionDate}`,
      '',
      'You may use your application reference number to track your application through our website.',
      '',
      'Please note that submitting an application does not guarantee loan approval. Our team will review your application and contact you regarding the next steps.',
      '',
      'If you require assistance, please contact us:',
      'WhatsApp: 0598509033',
      'Telephone: 0200842320',
      '',
      'Thank you for choosing Power Capital.',
      '',
      'Building Wealth with Trust.',
      'Power Capital',
      'Financial Solutions'
    ].join('\n');
    return { to: applicantEmail, subject, html, text };
  }

  if (type === 'STATUS_UPDATE') {
    if (!applicantEmail) return null;
    const nextSteps = getStatusNextSteps(currentStatus, additionalInfoMessage);
    const subject = `POWER CAPITAL — APPLICATION STATUS: ${currentStatus.toUpperCase()} (${ref})`;
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: currentStatus,
      bodyHtml: `
        <p style="margin:0 0 12px;">Dear <strong>${applicantName}</strong>,</p>
        <p style="margin:0 0 14px;">There is an update on your Power Capital loan application.</p>
        <div style="background-color:#FFFDF5;border:1px solid #D4AF37;padding:14px 16px;border-radius:8px;margin:0 0 16px;">
          <div><strong>Application Reference Number:</strong> <span style="color:#9A6E09;font-weight:700;">${ref}</span></div>
          <div style="margin-top:6px;"><strong>Current Status:</strong> <span style="background-color:#050505;color:#D4AF37;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;">${currentStatus}</span></div>
        </div>
        <p style="margin:0 0 10px;"><strong>Next Steps:</strong> ${nextSteps}</p>
        ${note ? `<p style="margin:0 0 12px;"><strong>Officer Note:</strong> ${note}</p>` : ''}
        <p style="margin:14px 0 4px;">Need help? Contact Power Capital:</p>
        <p style="margin:0;">WhatsApp: <strong>0598509033</strong> &bull; Telephone: <strong>0200842320</strong></p>
      `
    });
    const text = [
      `Dear ${applicantName},`,
      `Application Reference Number: ${ref}`,
      `Current Status: ${currentStatus}`,
      `Next Steps: ${nextSteps}`,
      note ? `Officer Note: ${note}` : '',
      'Contact Power Capital: WhatsApp 0598509033 | Telephone 0200842320'
    ]
      .filter(Boolean)
      .join('\n');
    return { to: applicantEmail, subject, html, text };
  }

  if (type === 'ADDITIONAL_INFO_REQUEST') {
    if (!applicantEmail) return null;
    const requestDetails = (
      additionalInfoMessage ||
      note ||
      'Please provide the requested supporting details or documents for your loan application.'
    ).trim();
    const subject = `POWER CAPITAL — ADDITIONAL INFORMATION REQUIRED (${ref})`;
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: 'Action Requested',
      bodyHtml: `
        <p style="margin:0 0 12px;">Dear <strong>${applicantName}</strong>,</p>
        <p style="margin:0 0 12px;">Our review team requires additional information regarding your loan application (<strong>${ref}</strong>) before proceeding.</p>
        <div style="background-color:#FFFDF5;border-left:4px solid #D4AF37;border-top:1px solid #E5E7EB;border-right:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB;padding:14px 16px;border-radius:8px;margin:0 0 16px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#9A6E09;font-weight:700;margin-bottom:6px;">Message from Power Capital</div>
          <div style="color:#111827;white-space:pre-line;">${requestDetails}</div>
        </div>
        <p style="margin:0 0 12px;"><strong>Next Steps:</strong> Please reply or contact our team quoting your reference number <strong>${ref}</strong> so we can complete your review promptly.</p>
        <p style="margin:0;">WhatsApp: <strong>0598509033</strong> &bull; Telephone: <strong>0200842320</strong></p>
      `
    });
    const text = [
      `Dear ${applicantName},`,
      `Additional Information Required for Application ${ref}:`,
      requestDetails,
      'Contact Power Capital: WhatsApp 0598509033 | Telephone 0200842320'
    ].join('\n');
    return { to: applicantEmail, subject, html, text };
  }

  if (type === 'ADMIN_TEST_EMAIL') {
    const targetAdmin = (adminEmail || internalRecipient || 'powercapitalloans@gmail.com').trim();
    const subject = 'POWER CAPITAL — GMAIL SMTP CONNECTION TEST';
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: 'SMTP Test',
      bodyHtml: `
        <h2 style="margin:0 0 10px;color:#050505;font-size:18px;">Gmail SMTP Connection Verified</h2>
        <p style="margin:0 0 12px;">This test email confirms that your Power Capital backend email relay is configured and reachable.</p>
        <p style="margin:0;font-size:12px;color:#4B5563;"><strong>Sender Account:</strong> powercapitalloans@gmail.com (SMTP 587 STARTTLS)</p>
      `
    });
    return {
      to: targetAdmin,
      subject,
      html,
      text: 'Power Capital Gmail SMTP connection test message delivered successfully.'
    };
  }

  return null;
}

function normalizeSmtpRelayUrl(rawUrl) {
  let cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) return '';
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }
  cleanUrl = cleanUrl.replace(/\/+$/, '');
  if (!/\/api\/send-loan-email$/i.test(cleanUrl)) {
    cleanUrl = `${cleanUrl}/api/send-loan-email`;
  }
  return cleanUrl;
}

async function dispatchTransactionalEmail({ endpointUrl, payloadSpec, timeoutMs = 25000 }) {
  const cleanUrl = normalizeSmtpRelayUrl(endpointUrl);
  if (!cleanUrl) {
    throw new Error('Server-Side Gmail SMTP Relay URL is not configured in System & Email Config.');
  }
  if (!payloadSpec || !payloadSpec.to) {
    throw new Error('Recipient email address is missing.');
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'DIRECT_SMTP_EMAIL',
        provider: 'gmail-smtp',
        smtpConfig: {
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          requireTLS: true,
          username: 'powercapitalloans@gmail.com'
        },
        ...payloadSpec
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

    if (!response.ok || responseData.ok === false) {
      throw new Error(responseData.error || responseData.message || `SMTP relay returned HTTP ${response.status}`);
    }

    return {
      delivered: true,
      messageId: responseData.messageId || `smtp-${Date.now()}`,
      provider: 'smtp.gmail.com:587 (STARTTLS)'
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new Error('SMTP mail request timed out.');
    }
    throw new Error(sanitizeEmailErrorMessage(err?.message || 'Failed to deliver email via Gmail SMTP relay.'));
  }
}

// ============================================================================
// 3. REUSABLE UI & FORM COMPONENTS
// ============================================================================

function BrandMark({ size = 'md' }) {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div
      className={`${dims} rounded-xl bg-gradient-to-b from-[#161616] via-[#070707] to-[#020202] border border-[#D4AF37]/65 flex items-center justify-center shadow-lg shrink-0 select-none overflow-hidden`}
      aria-label="POWER CAPITAL Official Monogram"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full p-0.5" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pcGoldMain" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0B8" />
            <stop offset="30%" stopColor="#E6BD4A" />
            <stop offset="65%" stopColor="#C9961A" />
            <stop offset="100%" stopColor="#8C6207" />
          </linearGradient>
          <linearGradient id="pcGoldDark" x1="14" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#6E4B04" />
          </linearGradient>
        </defs>

        {/* Outer Gold Crescent Arc Sweeping Around Left of P */}
        <path
          d="M37 8C20.5 8 10 19.5 10 33.5C10 47.2 20.8 56.5 36.5 55.8C24.5 53.6 16.5 44.8 16.5 33.5C16.5 21.8 24.8 12.2 37 8Z"
          fill="url(#pcGoldMain)"
        />
        <path
          d="M47.5 22.8C45.2 19.5 41.3 17.5 36.8 17.5C29.4 17.5 24 23.2 24 31C24 38.8 29.4 44.5 36.8 44.5C41.8 44.5 45.9 42.1 48 38.2L43.6 35.8C42.2 38.4 39.7 39.9 36.8 39.9C32 39.9 28.8 36.2 28.8 31C28.8 25.8 32 22.1 36.8 22.1C39.6 22.1 42 23.5 43.4 25.8L47.5 22.8Z"
          fill="url(#pcGoldDark)"
        />
        <path
          d="M19.5 14.5H31.8C37.6 14.5 41.2 17.7 41.2 22.7C41.2 27.7 37.6 30.9 31.8 30.9H25.8V42.5H28V44.2H19.5V42.5H21.4V16.2H19.5V14.5ZM25.8 28.6H31.2C34.8 28.6 36.8 26.5 36.8 22.7C36.8 18.9 34.8 16.8 31.2 16.8H25.8V28.6Z"
          fill="url(#pcGoldMain)"
        />
        <rect x="33.5" y="34.2" width="2.3" height="4.8" rx="0.4" fill="url(#pcGoldMain)" />
        <rect x="36.8" y="32.2" width="2.3" height="6.8" rx="0.4" fill="url(#pcGoldMain)" />
        <rect x="40.1" y="30.0" width="2.3" height="9.0" rx="0.4" fill="url(#pcGoldMain)" />
        <rect x="43.4" y="27.6" width="2.3" height="11.4" rx="0.4" fill="url(#pcGoldMain)" />
        <path
          d="M32.5 40.8C39.5 38.8 46.2 34.6 51.5 28.5L49.4 26.8L55.5 25.5L54.4 31.6L52.6 29.9C47.1 36.2 40.2 40.2 32.5 40.8Z"
          fill="url(#pcGoldMain)"
        />
      </svg>
    </div>
  );
}

function FormInput({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  min,
  max,
  step,
  lightTheme = false
}) {
  return (
    <div>
      {label && (
        <label className={`block text-xs font-semibold mb-1.5 ${lightTheme ? 'text-gray-800' : 'text-gray-300'}`}>
          {label} {required && <span className="text-[#B5891B]">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full border ${
          error ? 'border-red-500' : lightTheme ? 'border-gray-300' : 'border-white/15'
        } rounded-lg px-3.5 py-2.5 text-xs ${
          lightTheme ? 'bg-white text-gray-900 placeholder-gray-400' : 'bg-[#050505] text-white'
        } focus:border-[#D4AF37] outline-none transition`}
      />
      {error && <p className={`text-[11px] mt-1 ${lightTheme ? 'text-red-600' : 'text-red-400'}`}>{error}</p>}
    </div>
  );
}

function FormSelect({
  label,
  value,
  onChange,
  options = [],
  required = false,
  error = '',
  lightTheme = false
}) {
  return (
    <div>
      {label && (
        <label className={`block text-xs font-semibold mb-1.5 ${lightTheme ? 'text-gray-800' : 'text-gray-300'}`}>
          {label} {required && <span className="text-[#B5891B]">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full border ${
          error ? 'border-red-500' : lightTheme ? 'border-gray-300' : 'border-white/15'
        } rounded-lg px-3.5 py-2.5 text-xs ${
          lightTheme ? 'bg-white text-gray-900' : 'bg-[#050505] text-white'
        } focus:border-[#D4AF37] outline-none transition`}
      >
        {options.map(opt => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <p className={`text-[11px] mt-1 ${lightTheme ? 'text-red-600' : 'text-red-400'}`}>{error}</p>}
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [route, setRoute] = useState('home'); // 'home' | 'apply' | 'track' | 'staff'
  const [staffTab, setStaffTab] = useState('applications'); // 'overview' | 'applications' | 'products' | 'staff' | 'config' | 'audit'

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_products_v1');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_applications_v1');
      return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
    } catch {
      return INITIAL_APPLICATIONS;
    }
  });

  const [cloudSyncStatus, setCloudSyncStatus] = useState('syncing'); // 'syncing' | 'synced' | 'offline'
  const [lastSyncedAt, setLastSyncedAt] = useState('');

  const [staffUsers, setStaffUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_staff_v1');
      return saved ? JSON.parse(saved) : INITIAL_STAFF;
    } catch {
      return INITIAL_STAFF;
    }
  });

  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_audit_v1');
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  const [companySettings, setCompanySettings] = useState(() => {
    const defaultSettings = {
      emailBackendUrl: 'https://api-send-loan-emailjs-k65i.vercel.app/api/send-loan-email',
      internalNotificationEmail: 'powercapitalloans@gmail.com',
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
          : defaultSettings.emailBackendUrl
      };
    } catch {
      return defaultSettings;
    }
  });

  const syncApplicationsFromCloud = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setCloudSyncStatus('offline');
      return;
    }
    setCloudSyncStatus('syncing');
    try {
      const cloudApps = await fetchSupabaseApplications();
      if (Array.isArray(cloudApps)) {
        const cloudById = new Map();
        cloudApps.forEach(item => cloudById.set(item.id, item));

        let localSnapshot = [];
        try {
          const rawLocal = localStorage.getItem('pc_applications_v1');
          localSnapshot = rawLocal ? JSON.parse(rawLocal) : INITIAL_APPLICATIONS;
        } catch {
          localSnapshot = INITIAL_APPLICATIONS;
        }

        const missingInCloud = localSnapshot.filter(localItem => {
          if (!localItem?.id || !localItem?.referenceNumber) return false;
          const cloudMatch = cloudById.get(localItem.id);
          if (!cloudMatch) return true;
          const localTime = new Date(localItem.updatedAt || localItem.submittedAt || 0).getTime();
          const cloudTime = new Date(cloudMatch.updatedAt || cloudMatch.submittedAt || 0).getTime();
          return localTime > cloudTime;
        });

        if (missingInCloud.length > 0) {
          await Promise.allSettled(missingInCloud.map(item => upsertSupabaseApplication(item)));
        }

        setApplications(prev => {
          const mapById = new Map();
          prev.forEach(item => mapById.set(item.id, item));
          cloudApps.forEach(item => {
            const existing = mapById.get(item.id);
            if (!existing) {
              mapById.set(item.id, item);
            } else {
              const cloudTime = new Date(item.updatedAt || item.submittedAt || 0).getTime();
              const localTime = new Date(existing.updatedAt || existing.submittedAt || 0).getTime();
              if (cloudTime >= localTime) {
                mapById.set(item.id, item);
              }
            }
          });
          return Array.from(mapById.values()).sort(
            (a, b) => new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime()
          );
        });
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    } catch {
      setCloudSyncStatus('offline');
    }
  }, []);

  useEffect(() => {
    syncApplicationsFromCloud();
    const interval = setInterval(() => {
      syncApplicationsFromCloud();
    }, 15000);
    return () => clearInterval(interval);
  }, [syncApplicationsFromCloud]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_products_v1', JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_applications_v1', JSON.stringify(applications));
    } catch {}
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_staff_v1', JSON.stringify(staffUsers));
    } catch {}
  }, [staffUsers]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_audit_v1', JSON.stringify(auditLogs));
    } catch {}
  }, [auditLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_settings_v1', JSON.stringify(companySettings));
    } catch {}
  }, [companySettings]);

  const [calcProductId, setCalcProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [calcAmount, setCalcAmount] = useState(2000);
  const [calcMonths, setCalcMonths] = useState(3);

  const selectedCalcProduct = useMemo(
    () => products.find(p => p.id === calcProductId) || products[0],
    [products, calcProductId]
  );

  const calcSummary = useMemo(() => {
    const amount = Math.max(0, Number(calcAmount || 0));
    const months = Math.max(1, Number(calcMonths || 3));
    const monthlyRate = Number(selectedCalcProduct?.monthlyRate ?? 5.0) / 100;
    const feeRate = Number(selectedCalcProduct?.processingFeePercent ?? 1.0) / 100;
    const totalInterest = amount * monthlyRate * months;
    const processingFee = amount * feeRate;
    const totalRepayment = amount + totalInterest;
    const monthlyInstallment = totalRepayment / months;
    return {
      amount,
      months,
      totalInterest,
      processingFee,
      totalRepayment,
      monthlyInstallment
    };
  }, [calcAmount, calcMonths, selectedCalcProduct]);

  const [applyStep, setApplyStep] = useState(1);
  const [applyErrors, setApplyErrors] = useState({});
  const [submittedRef, setSubmittedRef] = useState('');
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);

  const [formPersonal, setFormPersonal] = useState({
    fullName: '',
    dob: '',
    gender: 'Male',
    ghanaCard: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    region: 'Greater Accra',
    town: '',
    maritalStatus: 'Single'
  });

  const [formEmployment, setFormEmployment] = useState({
    status: 'Salaried Employee',
    employerName: '',
    occupation: '',
    monthlyIncome: '',
    monthlyExpenses: '',
    yearsInRole: ''
  });

  const [formLoan, setFormLoan] = useState({
    productId: INITIAL_PRODUCTS[0].id,
    amount: '2000',
    purpose: 'Working Capital / Business',
    repaymentPeriod: '3',
    repaymentFrequency: 'Monthly'
  });

  const [formDisbursement, setFormDisbursement] = useState({
    method: 'Mobile Money',
    momoNetwork: 'MTN Mobile Money',
    momoNumber: '',
    bankName: '',
    bankAccountName: '',
    bankAccountNumber: ''
  });

  const [formGuarantor, setFormGuarantor] = useState({
    fullName: '',
    relationship: 'Colleague / Co-Worker',
    phone: '',
    ghanaCard: '',
    occupation: '',
    address: ''
  });

  const [formDeclarations, setFormDeclarations] = useState({
    accurateInfo: false,
    termsAccepted: false,
    noGuaranteeUnderstood: false
  });

  const [trackRefInput, setTrackRefInput] = useState('');
  const [trackPhoneInput, setTrackPhoneInput] = useState('');
  const [trackedApp, setTrackedApp] = useState(null);
  const [trackError, setTrackError] = useState('');

  const [currentStaff, setCurrentStaff] = useState(null);
  const [staffLoginEmail, setStaffLoginEmail] = useState('');
  const [staffLoginPassword, setStaffLoginPassword] = useState('');
  const [showStaffPassword, setShowStaffPassword] = useState(false);
  const [staffLoginError, setStaffLoginError] = useState('');

  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('All');
  const [selectedAppId, setSelectedAppId] = useState(INITIAL_APPLICATIONS[0]?.id || '');
  const [statusDraft, setStatusDraft] = useState(INITIAL_APPLICATIONS[0]?.status || 'Application Received');
  const [noteDraft, setNoteDraft] = useState(INITIAL_APPLICATIONS[0]?.publicNote || '');
  const [additionalInfoDraft, setAdditionalInfoDraft] = useState('');
  const [appActionBanner, setAppActionBanner] = useState('');
  const [emailTestStatus, setEmailTestStatus] = useState(null);

  const [paidAmountDraft, setPaidAmountDraft] = useState('0');
  const [remainingBalanceDraft, setRemainingBalanceDraft] = useState('0');
  const [fullPaymentDoneDraft, setFullPaymentDoneDraft] = useState(false);
  const [deadlineDateDraft, setDeadlineDateDraft] = useState('');
  const [confirmDeleteAppId, setConfirmDeleteAppId] = useState('');

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Credit Officer');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [passwordResetDrafts, setPasswordResetDrafts] = useState({});
  const [confirmDeleteStaffId, setConfirmDeleteStaffId] = useState('');

  const canUpdateStatus = Boolean(currentStaff);
  const canManageStaff = currentStaff?.role === 'Administrator';
  const canEditSystemConfig = currentStaff?.role === 'Administrator';
  const canViewAuditLogs = currentStaff?.role === 'Administrator';

  const selectedApp = useMemo(
    () => applications.find(a => a.id === selectedAppId) || applications[0] || null,
    [applications, selectedAppId]
  );

  const filteredApplications = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter(app => {
      if (app.archived) return false;
      if (appStatusFilter !== 'All' && app.status !== appStatusFilter) return false;
      if (!q) return true;
      return (
        app.referenceNumber.toLowerCase().includes(q) ||
        (app.personal?.fullName || '').toLowerCase().includes(q) ||
        (app.personal?.phone || '').toLowerCase().includes(q)
      );
    });
  }, [applications, appSearch, appStatusFilter]);

  const stats = useMemo(() => {
    const active = applications.filter(a => !a.archived);
    const totalRequestedAmount = active.reduce((sum, a) => sum + Number(a.loan?.amount || 0), 0);
    const pendingCount = active.filter(a =>
      ['Application Received', 'Under Review', 'Additional Information Required'].includes(a.status)
    ).length;
    const disbursedAmount = active
      .filter(a => ['Disbursed', 'Completed'].includes(a.status))
      .reduce((sum, a) => sum + Number(a.loan?.amount || 0), 0);
    return {
      totalActive: active.length,
      totalRequestedAmount,
      pendingCount,
      disbursedAmount
    };
  }, [applications]);

  function appendAuditLog(actor, action, target, details) {
    setAuditLogs(prev => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        actor,
        action,
        target,
        details
      },
      ...prev
    ]);
  }

  async function triggerTrackedApplicationEmail({
    application,
    eventType,
    status,
    note,
    additionalInfoMessage,
    dedupeKey,
    actor = 'System Mailer'
  }) {
    const spec = buildEmailMessageSpec({
      type: eventType,
      application,
      status,
      note,
      additionalInfoMessage,
      companySettings
    });

    if (!spec || !spec.to) {
      return { skipped: true };
    }

    const existingDeliveries = application.emailDeliveries || [];
    if (dedupeKey && existingDeliveries.some(d => d.dedupeKey === dedupeKey && d.status === 'sent')) {
      return { skipped: true, duplicatePrevented: true };
    }

    const deliveryId = `em-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const attemptBase = {
      id: deliveryId,
      dedupeKey: dedupeKey || `${eventType}-${Date.now()}`,
      eventType,
      recipient: spec.to,
      subject: spec.subject,
      status: 'sending',
      attemptedAt: new Date().toISOString(),
      payloadSnapshot: {
        type: eventType,
        status: status || application.status,
        note: note || '',
        additionalInfoMessage: additionalInfoMessage || ''
      }
    };

    try {
      const result = await dispatchTransactionalEmail({
        endpointUrl: companySettings.emailBackendUrl,
        payloadSpec: spec
      });

      const sentRecord = {
        ...attemptBase,
        status: 'sent',
        messageId: result.messageId,
        error: ''
      };

      const nextApp = {
        ...application,
        emailDeliveries: [sentRecord, ...(application.emailDeliveries || [])]
      };

      setApplications(prev => prev.map(item => (item.id === application.id ? nextApp : item)));
      upsertSupabaseApplication(nextApp).catch(() => {});

      appendAuditLog(
        actor,
        'EMAIL_SENT',
        application.referenceNumber,
        `${eventType} delivered to ${spec.to} (${result.messageId}).`
      );
      return { ok: true };
    } catch (err) {
      const safeError = sanitizeEmailErrorMessage(err?.message);
      const failedRecord = {
        ...attemptBase,
        status: 'failed',
        error: safeError
      };

      const nextApp = {
        ...application,
        emailDeliveries: [failedRecord, ...(application.emailDeliveries || [])]
      };

      setApplications(prev => prev.map(item => (item.id === application.id ? nextApp : item)));
      upsertSupabaseApplication(nextApp).catch(() => {});

      appendAuditLog(
        actor,
        'EMAIL_FAILED',
        application.referenceNumber,
        `${eventType} failed: ${safeError}`
      );
      return { ok: false, error: safeError };
    }
  }

  async function handleRetryApplicationEmail(applicationId, deliveryId) {
    const appItem = applications.find(a => a.id === applicationId);
    if (!appItem) return;
    const failedEntry = (appItem.emailDeliveries || []).find(d => d.id === deliveryId);
    if (!failedEntry) return;

    setAppActionBanner(`Retrying ${failedEntry.eventType} email for ${appItem.referenceNumber}...`);
    const snap = failedEntry.payloadSnapshot || {};
    const outcome = await triggerTrackedApplicationEmail({
      application: appItem,
      eventType: snap.type || failedEntry.eventType,
      status: snap.status,
      note: snap.note,
      additionalInfoMessage: snap.additionalInfoMessage,
      dedupeKey: `${failedEntry.dedupeKey}-retry-${Date.now()}`,
      actor: `${currentStaff?.name || 'Administrator'} (${currentStaff?.role || 'Staff'})`
    });

    if (outcome.ok) {
      setAppActionBanner(`Retry succeeded: ${failedEntry.eventType} sent to ${failedEntry.recipient}.`);
    } else {
      setAppActionBanner(`Retry failed: ${outcome.error}`);
    }
  }

  function validateApplyStep(step) {
    const errs = {};
    if (step === 1) {
      if (!formPersonal.fullName.trim()) errs.fullName = 'Full name is required.';
      if (!formPersonal.ghanaCard.trim()) errs.ghanaCard = 'Ghana Card number is required.';
      if (!formPersonal.phone.trim() || formPersonal.phone.replace(/\D/g, '').length < 10) {
        errs.phone = 'Valid 10-digit Ghana phone number is required.';
      }
      if (formPersonal.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formPersonal.email.trim())) {
        errs.email = 'Please enter a valid email address.';
      }
      if (!formPersonal.town.trim()) errs.town = 'City or town is required.';
    }
    if (step === 2) {
      if (!formEmployment.employerName.trim()) errs.employerName = 'Employer or business name is required.';
      if (!formEmployment.occupation.trim()) errs.occupation = 'Occupation or role is required.';
      if (!formEmployment.monthlyIncome || Number(formEmployment.monthlyIncome) <= 0) {
        errs.monthlyIncome = 'Monthly income must be greater than 0.';
      }
    }
    if (step === 3) {
      if (!formLoan.amount || Number(formLoan.amount) < 500) {
        errs.amount = 'Minimum loan amount is GHS 500.';
      }
      if (!formLoan.purpose.trim()) errs.purpose = 'Loan purpose is required.';
    }
    if (step === 4) {
      if (formDisbursement.method === 'Mobile Money') {
        if (!formDisbursement.momoNumber.trim() || formDisbursement.momoNumber.replace(/\D/g, '').length < 10) {
          errs.momoNumber = 'Valid 10-digit Mobile Money number is required.';
        }
      } else {
        if (!formDisbursement.bankName.trim()) errs.bankName = 'Bank name is required.';
        if (!formDisbursement.bankAccountName.trim()) errs.bankAccountName = 'Account name is required.';
        if (!formDisbursement.bankAccountNumber.trim()) errs.bankAccountNumber = 'Account number is required.';
      }
      if (!formGuarantor.fullName.trim()) errs.guarantorFullName = 'Guarantor full name is required.';
      if (!formGuarantor.phone.trim() || formGuarantor.phone.replace(/\D/g, '').length < 10) {
        errs.guarantorPhone = 'Valid 10-digit guarantor phone number is required.';
      }
      if (!formGuarantor.ghanaCard.trim()) errs.guarantorGhanaCard = 'Guarantor Ghana Card number is required.';
      if (!formGuarantor.address.trim()) errs.guarantorAddress = 'Guarantor residential or work address is required.';
    }
    if (step === 5) {
      if (!formDeclarations.accurateInfo) errs.accurateInfo = 'Please confirm your details are accurate.';
      if (!formDeclarations.termsAccepted) errs.termsAccepted = 'Please accept the assessment terms.';
      if (!formDeclarations.noGuaranteeUnderstood) {
        errs.noGuaranteeUnderstood = 'Please acknowledge that submission does not guarantee approval.';
      }
    }
    setApplyErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleApplicationSubmit(e) {
    e.preventDefault();
    if (!validateApplyStep(5) || isSubmittingApp) return;

    setIsSubmittingApp(true);
    const chosenProduct = products.find(p => p.id === formLoan.productId) || products[0];
    const refNumber = `PC-GH-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();

    const newApplication = {
      id: `app-${Date.now()}`,
      referenceNumber: refNumber,
      submittedAt: nowIso,
      updatedAt: nowIso,
      status: 'Application Received',
      assignedOfficer: 'Unassigned',
      publicNote: 'Application received and queued for review.',
      archived: false,
      emailDeliveries: [],
      repaymentLedger: {
        amountPaid: 0,
        remainingBalance: Number(formLoan.amount || 0),
        fullPaymentDone: false,
        deadlineDate: ''
      },
      personal: { ...formPersonal },
      employment: {
        ...formEmployment,
        monthlyIncome: Number(formEmployment.monthlyIncome || 0),
        monthlyExpenses: Number(formEmployment.monthlyExpenses || 0)
      },
      loan: {
        productId: chosenProduct.id,
        productName: chosenProduct.name,
        amount: Number(formLoan.amount || 0),
        purpose: formLoan.purpose,
        repaymentPeriod: 3,
        repaymentFrequency: formLoan.repaymentFrequency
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

    setApplications(prev => [newApplication, ...prev]);
    upsertSupabaseApplication(newApplication)
      .then(() => {
        setCloudSyncStatus('synced');
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      })
      .catch(() => {
        setCloudSyncStatus('offline');
      });

    appendAuditLog('Applicant Portal', 'NEW_APPLICATION', refNumber, `Saved new loan application (${chosenProduct.name}).`);
    setSubmittedRef(refNumber);
    setIsSubmittingApp(false);

    await triggerTrackedApplicationEmail({
      application: newApplication,
      eventType: 'INTERNAL_NEW_APPLICATION',
      status: 'Application Received',
      dedupeKey: `internal-new-${refNumber}`,
      actor: 'Applicant Portal Mailer'
    });

    if (newApplication.personal.email?.trim()) {
      await triggerTrackedApplicationEmail({
        application: newApplication,
        eventType: 'APPLICANT_CONFIRMATION',
        status: 'Application Received',
        dedupeKey: `applicant-confirm-${refNumber}`,
        actor: 'Applicant Portal Mailer'
      });
    }
  }

  function handleStaffLoginSubmit(e) {
    e.preventDefault();
    const emailNorm = staffLoginEmail.trim().toLowerCase();
    const matched = staffUsers.find(
      u => u.active && u.email.toLowerCase() === emailNorm && u.password === staffLoginPassword
    );
    if (!matched) {
      setStaffLoginError('Invalid staff email or password.');
      return;
    }
    setCurrentStaff(matched);
    setStaffLoginError('');
    setStaffLoginPassword('');
    syncApplicationsFromCloud();
    appendAuditLog(`${matched.name} (${matched.role})`, 'STAFF_LOGIN', matched.email, 'Signed into Staff Portal.');
  }

  function handleStaffLogout() {
    if (currentStaff) {
      appendAuditLog(`${currentStaff.name} (${currentStaff.role})`, 'STAFF_LOGOUT', currentStaff.email, 'Signed out.');
    }
    setCurrentStaff(null);
  }

  async function handleUpdateApplicationStatus(appId, newStatus, publicNote, additionalInfoMessage) {
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp || !currentStaff) return;

    const nowIso = new Date().toISOString();
    const actorLabel = `${currentStaff.name} (${currentStaff.role})`;
    const updatedApp = {
      ...targetApp,
      status: newStatus,
      publicNote: publicNote || targetApp.publicNote,
      updatedAt: nowIso,
      history: [
        ...(targetApp.history || []),
        {
          id: `h-${Date.now()}`,
          from: targetApp.status,
          to: newStatus,
          by: actorLabel,
          at: nowIso,
          note: additionalInfoMessage || publicNote || `Status updated to ${newStatus}.`
        }
      ]
    };

    setApplications(prev => prev.map(a => (a.id === appId ? updatedApp : a)));
    upsertSupabaseApplication(updatedApp).catch(() => {});
    appendAuditLog(actorLabel, 'STATUS_UPDATE', targetApp.referenceNumber, `Updated status to ${newStatus}.`);
    setAppActionBanner(`Status updated to "${newStatus}" for ${targetApp.referenceNumber}.`);

    const dedupeKey = `status-${targetApp.referenceNumber}-${newStatus}-${(additionalInfoMessage || publicNote || '').slice(0, 24)}`;
    await triggerTrackedApplicationEmail({
      application: updatedApp,
      eventType:
        newStatus === 'Additional Information Required' && additionalInfoMessage
          ? 'ADDITIONAL_INFO_REQUEST'
          : 'STATUS_UPDATE',
      status: newStatus,
      note: publicNote,
      additionalInfoMessage,
      dedupeKey,
      actor: actorLabel
    });
  }

  async function handleSendAdditionalInfoEmail(appId, messageText) {
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp || !currentStaff) return;
    const cleanMsg = String(messageText || '').trim();
    if (!cleanMsg) {
      setAppActionBanner('Please enter the additional information message before sending.');
      return;
    }

    const actorLabel = `${currentStaff.name} (${currentStaff.role})`;
    const outcome = await triggerTrackedApplicationEmail({
      application: targetApp,
      eventType: 'ADDITIONAL_INFO_REQUEST',
      status: targetApp.status,
      additionalInfoMessage: cleanMsg,
      dedupeKey: `addinfo-${targetApp.referenceNumber}-${cleanMsg.slice(0, 24)}`,
      actor: actorLabel
    });

    if (outcome.ok) {
      setAppActionBanner(`Additional information request emailed to ${targetApp.personal.email}.`);
    } else if (outcome.skipped) {
      setAppActionBanner('Applicant did not supply an email address (or duplicate message already sent).');
    } else {
      setAppActionBanner(`Email failed: ${outcome.error}`);
    }
  }

  function handleSaveCompanySettings() {
    if (!currentStaff) return;
    const normalizedUrl = normalizeSmtpRelayUrl(companySettings.emailBackendUrl);
    setCompanySettings(prev => ({ ...prev, emailBackendUrl: normalizedUrl }));
    const actorLabel = `${currentStaff.name} (${currentStaff.role})`;
    appendAuditLog(actorLabel, 'CONFIG_UPDATE', 'Email Settings', 'Updated Gmail SMTP relay URL / internal alert inbox.');
    setEmailTestStatus({
      ok: true,
      message: `Email relay configuration saved (${normalizedUrl}).`
    });
  }

  async function handleSendTestEmail() {
    if (!currentStaff) return;
    setEmailTestStatus({ ok: true, message: 'Sending test email via Gmail SMTP relay...' });
    try {
      const spec = buildEmailMessageSpec({
        type: 'ADMIN_TEST_EMAIL',
        adminEmail: currentStaff.email || companySettings.internalNotificationEmail,
        companySettings
      });
      const res = await dispatchTransactionalEmail({
        endpointUrl: companySettings.emailBackendUrl,
        payloadSpec: spec
      });
      appendAuditLog(
        `${currentStaff.name} (${currentStaff.role})`,
        'SMTP_TEST_SUCCESS',
        spec.to,
        `Test email sent (${res.messageId}).`
      );
      setEmailTestStatus({
        ok: true,
        message: `Test email successfully delivered to ${spec.to} (${res.messageId}).`
      });
    } catch (err) {
      const safeErr = sanitizeEmailErrorMessage(err?.message);
      appendAuditLog(`${currentStaff.name} (${currentStaff.role})`, 'SMTP_TEST_FAILED', 'SMTP Relay', safeErr);
      setEmailTestStatus({
        ok: false,
        message: safeErr
      });
    }
  }

  function handleAddStaffMember(e) {
    e.preventDefault();
    const trimmedPassword = newStaffPassword.trim();
    if (!newStaffName.trim() || !newStaffEmail.trim() || !trimmedPassword || !currentStaff) return;
    const created = {
      id: `st-${Date.now()}`,
      name: newStaffName.trim(),
      email: newStaffEmail.trim(),
      password: trimmedPassword,
      role: newStaffRole,
      active: true
    };
    setStaffUsers(prev => [...prev, created]);
    appendAuditLog(
      `${currentStaff.name} (${currentStaff.role})`,
      'STAFF_ADDED',
      created.email,
      `Added ${created.name} as ${created.role} with a unique password.`
    );
    setNewStaffName('');
    setNewStaffEmail('');
    setNewStaffPassword('');
  }

  function handleUpdateStaffPassword(staffId) {
    if (!currentStaff || currentStaff.role !== 'Administrator') return;
    const nextPassword = String(passwordResetDrafts[staffId] || '').trim();
    if (!nextPassword) {
      setAppActionBanner('Enter a unique password before updating the staff account.');
      return;
    }

    const targetMember = staffUsers.find(u => u.id === staffId);
    if (!targetMember) return;

    setStaffUsers(prev => prev.map(u => (u.id === staffId ? { ...u, password: nextPassword } : u)));
    setPasswordResetDrafts(prev => ({ ...prev, [staffId]: '' }));
    appendAuditLog(
      `${currentStaff.name} (${currentStaff.role})`,
      'STAFF_PASSWORD_UPDATED',
      targetMember.email,
      `Updated unique login password for ${targetMember.name} (${targetMember.role}).`
    );
    setAppActionBanner(`Updated unique password for ${targetMember.name}.`);
  }

  function handleDeleteStaffMember(staffId) {
    if (!currentStaff || currentStaff.role !== 'Administrator') return;
    const targetMember = staffUsers.find(u => u.id === staffId);
    if (!targetMember) return;

    const isCurrentSessionAccount =
      targetMember.id === currentStaff.id ||
      (targetMember.email &&
        currentStaff.email &&
        targetMember.email.toLowerCase() === currentStaff.email.toLowerCase());

    if (isCurrentSessionAccount) {
      setAppActionBanner('You cannot delete your own currently signed-in administrator account.');
      setConfirmDeleteStaffId('');
      return;
    }

    const activeAdmins = staffUsers.filter(u => u.active && u.role === 'Administrator');
    if (targetMember.role === 'Administrator' && activeAdmins.length <= 1) {
      setAppActionBanner('At least one active Administrator account must remain in the system.');
      setConfirmDeleteStaffId('');
      return;
    }

    setStaffUsers(prev => prev.filter(u => u.id !== staffId));
    setConfirmDeleteStaffId('');
    appendAuditLog(
      `${currentStaff.name} (${currentStaff.role})`,
      'STAFF_DELETED',
      targetMember.email,
      `Deleted ${targetMember.role} account for ${targetMember.name}.`
    );
    setAppActionBanner(`Deleted ${targetMember.role} account for ${targetMember.name} (${targetMember.email}).`);
  }

  async function handleTrackLookup(e) {
    e.preventDefault();
    const refNorm = trackRefInput.trim().toUpperCase();
    const phoneDigits = trackPhoneInput.replace(/\D/g, '');
    let sourceApps = applications;
    try {
      const freshApps = await fetchSupabaseApplications();
      if (Array.isArray(freshApps) && freshApps.length > 0) {
        sourceApps = freshApps;
      }
    } catch {}
    const found = sourceApps.find(
      a =>
        !a.archived &&
        a.referenceNumber.toUpperCase() === refNorm &&
        (a.personal?.phone || '').replace(/\D/g, '') === phoneDigits
    );
    if (!found) {
      setTrackedApp(null);
      setTrackError('No matching application found. Verify your Reference Number and registered phone number.');
      return;
    }
    setTrackError('');
    setTrackedApp(found);
  }

  function syncRepaymentDraftsFromApp(appItem) {
    if (!appItem) return;
    const ledger = appItem.repaymentLedger || {};
    const loanAmt = Number(appItem.loan?.amount || 0);
    const paid = Number(ledger.amountPaid ?? 0);
    const rem =
      ledger.remainingBalance !== undefined && ledger.remainingBalance !== null
        ? Number(ledger.remainingBalance)
        : Math.max(0, loanAmt - paid);
    setPaidAmountDraft(String(paid));
    setRemainingBalanceDraft(String(rem));
    setFullPaymentDoneDraft(Boolean(ledger.fullPaymentDone));
    setDeadlineDateDraft(ledger.deadlineDate || '');
    setConfirmDeleteAppId('');
  }

  function handleSaveRepaymentLedger(appId) {
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp || !currentStaff) return;

    const paidNum = Math.max(0, Number(paidAmountDraft || 0));
    const remNum = fullPaymentDoneDraft ? 0 : Math.max(0, Number(remainingBalanceDraft || 0));
    const actorLabel = `${currentStaff.name} (${currentStaff.role})`;
    const nowIso = new Date().toISOString();

    const updatedLedger = {
      amountPaid: paidNum,
      remainingBalance: remNum,
      fullPaymentDone: Boolean(fullPaymentDoneDraft),
      deadlineDate: deadlineDateDraft || ''
    };

    const nextApp = {
      ...targetApp,
      repaymentLedger: updatedLedger,
      status: fullPaymentDoneDraft && targetApp.status === 'Disbursed' ? 'Completed' : targetApp.status,
      updatedAt: nowIso
    };

    setApplications(prev => prev.map(item => (item.id === appId ? nextApp : item)));
    upsertSupabaseApplication(nextApp).catch(() => {});

    appendAuditLog(
      actorLabel,
      'REPAYMENT_LEDGER_UPDATED',
      targetApp.referenceNumber,
      `Paid: ${formatGHS(paidNum)}, Remaining: ${formatGHS(remNum)}, Full Payment Done: ${
        fullPaymentDoneDraft ? 'Yes' : 'No'
      }, Deadline: ${deadlineDateDraft || 'Not set'}.`
    );
    setAppActionBanner(`Saved repayment & status ledger for ${targetApp.referenceNumber}.`);
  }

  function handleDeleteApplicant(appId) {
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp || !currentStaff) return;

    const actorLabel = `${currentStaff.name} (${currentStaff.role})`;
    const remainingList = applications.filter(item => item.id !== appId);

    setApplications(remainingList);
    deleteSupabaseApplication(appId).catch(() => {});
    if (trackedApp?.id === appId) {
      setTrackedApp(null);
    }

    const nextApp = remainingList.find(item => !item.archived) || null;
    if (selectedAppId === appId) {
      setSelectedAppId(nextApp?.id || '');
      if (nextApp) {
        setStatusDraft(nextApp.status);
        setNoteDraft(nextApp.publicNote || '');
        syncRepaymentDraftsFromApp(nextApp);
      }
    }

    setConfirmDeleteAppId('');
    appendAuditLog(
      actorLabel,
      'APPLICANT_DELETED',
      targetApp.referenceNumber,
      `Deleted applicant record for ${targetApp.personal?.fullName || 'Applicant'}.`
    );
    setAppActionBanner(`Deleted applicant ${targetApp.personal?.fullName || ''} (${targetApp.referenceNumber}).`);
  }

  function handleDirectApplicantMessage(appItem, channel) {
    if (!appItem || !currentStaff) return;
    const rawNumber =
      channel === 'whatsapp'
        ? appItem.personal?.whatsapp || appItem.personal?.phone || ''
        : appItem.personal?.phone || '';
    const intlDigits = formatGhanaPhoneForMessaging(rawNumber);
    if (!intlDigits) {
      setAppActionBanner(`No valid phone number found for ${appItem.personal?.fullName || 'this applicant'}.`);
      return;
    }

    const messageBody = buildApplicantDirectMessage(
      appItem,
      additionalInfoDraft.trim() || noteDraft.trim()
    );
    const encodedMsg = encodeURIComponent(messageBody);
    const actorLabel = `${currentStaff.name} (${currentStaff.role})`;

    if (channel === 'whatsapp') {
      window.open(`https://wa.me/${intlDigits}?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
      appendAuditLog(
        actorLabel,
        'WHATSAPP_MESSAGE_OPENED',
        appItem.referenceNumber,
        `Opened WhatsApp message to ${appItem.personal?.fullName || 'Applicant'} (+${intlDigits}).`
      );
      setAppActionBanner(`Opened WhatsApp chat with ${appItem.personal?.fullName} (+${intlDigits}).`);
    } else {
      window.location.href = `sms:+${intlDigits}?body=${encodedMsg}`;
      appendAuditLog(
        actorLabel,
        'SMS_MESSAGE_OPENED',
        appItem.referenceNumber,
        `Opened SMS composer to ${appItem.personal?.fullName || 'Applicant'} (+${intlDigits}).`
      );
      setAppActionBanner(`Opened SMS message to ${appItem.personal?.fullName} (+${intlDigits}).`);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#070707] text-white font-sans">
      <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setRoute('home')}
            className="flex items-center gap-3 text-left"
          >
            <BrandMark size="md" />
            <div>
              <div className="text-sm sm:text-base font-black tracking-wide">
                <span className="text-white">POWER </span>
                <span className="text-[#D4AF37]">CAPITAL</span>
              </div>
              <div className="text-[10px] italic tracking-wider text-gray-300">Building Wealth with Trust</div>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 sm:gap-2">
            {[
              { id: 'home', label: 'Home' },
              { id: 'apply', label: 'Apply Now' },
              { id: 'track', label: 'Track Loan' },
              { id: 'staff', label: 'Staff Portal' }
            ].map(nav => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setRoute(nav.id);
                  if (nav.id === 'apply') setSubmittedRef('');
                  if (nav.id === 'staff') syncApplicationsFromCloud();
                }}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                  route === nav.id
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {route === 'home' && (
        <main className="flex-1">
          <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0E0B04] via-[#070707] to-[#070707]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#F5D77F] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Trusted Ghanaian Financial Solutions
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                  Fast, Transparent Loans Built for <span className="text-[#D4AF37]">Individuals & Businesses</span>
                </h1>
                <p className="text-sm sm:text-base text-gray-300 max-w-2xl leading-relaxed">
                  Apply online in minutes, receive an instant application reference number, and track your credit review from submission to disbursement.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef('');
                      setApplyStep(1);
                      setRoute('apply');
                    }}
                    className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-extrabold text-xs sm:text-sm hover:brightness-110 transition flex items-center gap-2 shadow-lg"
                  >
                    Start Loan Application <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoute('track')}
                    className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs sm:text-sm transition"
                  >
                    Track Application Status
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadHardcopyFormFile({
                        personal: formPersonal,
                        products
                      })
                    }
                    className="px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-[#D4AF37]/40 text-[#F5D77F] font-bold text-xs sm:text-sm transition flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download Hardcopy Form
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden border-2 border-[#D4AF37]/45 shadow-2xl bg-[#121212]">
                  <img
                    src="3f361259-83b1-49ec-8888-b776f685292f.jpg"
                    onError={e => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        'https://placehold.co/900x700/121212/D4AF37?text=POWER+CAPITAL+%E2%80%94+Building+Wealth+with+Trust';
                    }}
                    alt="Ghanaian entrepreneur smiling in her green and gold fabric boutique"
                    className="w-full h-80 sm:h-[430px] object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4">
                    <div className="text-xs font-bold text-[#F5D77F]">POWER CAPITAL • Building Wealth with Trust</div>
                    <div className="text-[11px] text-gray-200 mt-0.5">
                      Empowering individuals, salaried workers, and growing businesses.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
            <div className="bg-[#121212] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  <Calculator className="w-4 h-4" /> Interactive Loan Estimator
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">Preview Your Monthly Repayment</h2>
                <p className="text-xs text-gray-400">
                  Select a loan facility and enter a principal amount to estimate interest, processing fee, and monthly installment.
                </p>

                <div className="grid sm:grid-cols-3 gap-3 pt-1">
                  <FormSelect
                    label="Loan Facility"
                    value={calcProductId}
                    onChange={val => {
                      setCalcProductId(val);
                      const prod = products.find(p => p.id === val);
                      if (prod) {
                        setCalcAmount(prev => {
                          const num = Number(prev || prod.minAmount);
                          return Math.min(prod.maxAmount, Math.max(prod.minAmount, num));
                        });
                        setCalcMonths(prod.minMonths || 3);
                      }
                    }}
                    options={products.map(p => ({ value: p.id, label: p.name }))}
                  />
                  <FormInput
                    label="Principal Amount (GHS)"
                    type="number"
                    min={selectedCalcProduct?.minAmount || 500}
                    max={selectedCalcProduct?.maxAmount || 10000}
                    value={calcAmount}
                    onChange={setCalcAmount}
                  />
                  <FormSelect
                    label="Tenor (Months)"
                    value={String(calcMonths)}
                    onChange={val => setCalcMonths(Number(val))}
                    options={[{ value: '3', label: '3 Months (Fixed)' }]}
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-black/55 border border-white/10 rounded-xl p-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-gray-300">
                  <span>Estimated Monthly Installment</span>
                  <strong className="text-lg font-black text-[#D4AF37]">{formatGHS(calcSummary.monthlyInstallment)}</strong>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>
                    Total Interest ({selectedCalcProduct?.monthlyRate || 5}% / mo &times; {calcSummary.months} mos)
                  </span>
                  <span className="text-white font-semibold">{formatGHS(calcSummary.totalInterest)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>One-Time Processing Fee ({selectedCalcProduct?.processingFeePercent || 1}%)</span>
                  <span className="text-white font-semibold">{formatGHS(calcSummary.processingFee)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-300 pt-2 border-t border-white/10">
                  <span>Total Repayable Amount</span>
                  <strong className="text-white font-bold">{formatGHS(calcSummary.totalRepayment)}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormLoan(prev => ({
                      ...prev,
                      productId: selectedCalcProduct.id,
                      amount: String(calcSummary.amount),
                      repaymentPeriod: String(calcSummary.months)
                    }));
                    setSubmittedRef('');
                    setApplyStep(1);
                    setRoute('apply');
                  }}
                  className="w-full mt-2 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-extrabold text-xs hover:brightness-110 transition"
                >
                  Apply With This Estimate
                </button>
              </div>
            </div>
          </section>

          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">Loan Solutions</div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Tailored Facilities for Every Goal</h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map(prod => (
                <div
                  key={prod.id}
                  className="bg-[#121212] border border-white/10 hover:border-[#D4AF37]/40 rounded-2xl p-5 flex flex-col justify-between transition"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-white">{prod.name}</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{prod.tagline}</p>
                    <div className="text-xs text-gray-300 pt-1">
                      <div>
                        Range: <strong className="text-white">GHS {prod.minAmount.toLocaleString()} – {prod.maxAmount.toLocaleString()}</strong>
                      </div>
                      <div>
                        Tenor: <strong className="text-white">{prod.minMonths} – {prod.maxMonths} months</strong>
                      </div>
                    </div>
                    <ul className="space-y-1.5 pt-2">
                      {(prod.features || []).map((f, idx) => (
                        <li key={idx} className="text-[11px] text-gray-300 flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormLoan(prev => ({ ...prev, productId: prod.id }));
                      setSubmittedRef('');
                      setApplyStep(1);
                      setRoute('apply');
                    }}
                    className="mt-5 w-full py-2.5 rounded-lg bg-white/10 hover:bg-[#D4AF37] hover:text-black text-xs font-bold transition flex items-center justify-center gap-1"
                  >
                    Select & Apply <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {route === 'apply' && (
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white text-gray-900 border-2 border-[#D4AF37] rounded-2xl p-6 sm:p-8 shadow-2xl">
            {submittedRef ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#9A6E09]">Application Submitted</div>
                <h2 className="text-2xl font-black text-gray-900">Your Loan Application Has Been Received</h2>
                <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
                  Keep your unique reference number below to track your application progress anytime.
                </p>
                <div className="inline-block bg-gray-950 text-[#D4AF37] border-2 border-[#D4AF37] px-6 py-3 rounded-xl text-xl font-black tracking-wider">
                  {submittedRef}
                </div>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  Note: Submitting an application does not guarantee loan approval. Our credit team will review your file and contact you regarding next steps.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      downloadHardcopyFormFile({
                        personal: formPersonal,
                        products,
                        referenceNumber: submittedRef
                      })
                    }
                    className="px-5 py-2.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-[#D4AF37] border border-[#D4AF37] font-bold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Hardcopy Form
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackRefInput(submittedRef);
                      setTrackPhoneInput(formPersonal.phone);
                      setRoute('track');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-bold text-xs"
                  >
                    Track This Application
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef('');
                      setApplyStep(1);
                    }}
                    className="px-5 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplicationSubmit} className="space-y-6">
                <div className="border-b border-gray-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#9A6E09]">POWER CAPITAL</div>
                    <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">Online Loan Application</h1>
                    <p className="text-xs text-gray-600 mt-1">
                      Complete all 5 sections accurately. Automated confirmation is sent when an email address is provided.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        downloadHardcopyFormFile({
                          personal: formPersonal,
                          products
                        })
                      }
                      className="px-3.5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-300 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-[#9A6E09]" /> Download Hardcopy
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openPrintableHardcopyForm({
                          personal: formPersonal,
                          products
                        })
                      }
                      className="px-3.5 py-2 rounded-lg bg-gray-950 hover:bg-gray-800 text-[#D4AF37] font-bold text-xs flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Form
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {['1. Personal', '2. Income', '3. Facility', '4. Payout & Guarantor', '5. Review'].map((lbl, idx) => {
                    const stepNum = idx + 1;
                    const active = applyStep === stepNum;
                    const done = applyStep > stepNum;
                    return (
                      <div
                        key={lbl}
                        className={`text-center py-2 px-1 rounded-lg text-[11px] font-bold border ${
                          active
                            ? 'bg-gray-950 text-[#D4AF37] border-gray-950'
                            : done
                            ? 'bg-amber-50 text-[#9A6E09] border-[#D4AF37]/50'
                            : 'bg-gray-50 text-gray-500 border-gray-200'
                        }`}
                      >
                        {lbl}
                      </div>
                    );
                  })}
                </div>

                {applyStep === 1 && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormInput
                      lightTheme
                      label="Full Legal Name"
                      required
                      value={formPersonal.fullName}
                      onChange={v => setFormPersonal(p => ({ ...p, fullName: v }))}
                      placeholder="e.g. Kwame Mensah"
                      error={applyErrors.fullName}
                    />
                    <FormInput
                      lightTheme
                      label="Ghana Card Number"
                      required
                      value={formPersonal.ghanaCard}
                      onChange={v => setFormPersonal(p => ({ ...p, ghanaCard: v }))}
                      placeholder="GHA-000000000-0"
                      error={applyErrors.ghanaCard}
                    />
                    <FormInput
                      lightTheme
                      label="Primary Phone Number"
                      required
                      value={formPersonal.phone}
                      onChange={v => setFormPersonal(p => ({ ...p, phone: v }))}
                      placeholder="e.g. 0244000000"
                      error={applyErrors.phone}
                    />
                    <FormInput
                      lightTheme
                      label="Email Address (for Confirmation & Status Updates)"
                      type="email"
                      value={formPersonal.email}
                      onChange={v => setFormPersonal(p => ({ ...p, email: v }))}
                      placeholder="you@example.com"
                      error={applyErrors.email}
                    />
                    <FormSelect
                      lightTheme
                      label="Region"
                      value={formPersonal.region}
                      onChange={v => setFormPersonal(p => ({ ...p, region: v }))}
                      options={GHANA_REGIONS}
                    />
                    <FormInput
                      lightTheme
                      label="City / Town"
                      required
                      value={formPersonal.town}
                      onChange={v => setFormPersonal(p => ({ ...p, town: v }))}
                      placeholder="e.g. Accra, Kumasi, Bolgatanga"
                      error={applyErrors.town}
                    />
                  </div>
                )}

                {applyStep === 2 && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormSelect
                      lightTheme
                      label="Employment Status"
                      value={formEmployment.status}
                      onChange={v => setFormEmployment(p => ({ ...p, status: v }))}
                      options={['Salaried Employee', 'Business Owner', 'Self-Employed Professional', 'Contract Staff']}
                    />
                    <FormInput
                      lightTheme
                      label="Employer or Business Name"
                      required
                      value={formEmployment.employerName}
                      onChange={v => setFormEmployment(p => ({ ...p, employerName: v }))}
                      placeholder="Company or Enterprise Name"
                      error={applyErrors.employerName}
                    />
                    <FormInput
                      lightTheme
                      label="Occupation / Job Title"
                      required
                      value={formEmployment.occupation}
                      onChange={v => setFormEmployment(p => ({ ...p, occupation: v }))}
                      placeholder="e.g. Nurse, Trader, Teacher"
                      error={applyErrors.occupation}
                    />
                    <FormInput
                      lightTheme
                      label="Net Monthly Income (GHS)"
                      type="number"
                      required
                      value={formEmployment.monthlyIncome}
                      onChange={v => setFormEmployment(p => ({ ...p, monthlyIncome: v }))}
                      placeholder="e.g. 4500"
                      error={applyErrors.monthlyIncome}
                    />
                    <FormInput
                      lightTheme
                      label="Estimated Monthly Expenses (GHS)"
                      type="number"
                      value={formEmployment.monthlyExpenses}
                      onChange={v => setFormEmployment(p => ({ ...p, monthlyExpenses: v }))}
                      placeholder="e.g. 1800"
                    />
                    <FormInput
                      lightTheme
                      label="Years in Current Role / Business"
                      value={formEmployment.yearsInRole}
                      onChange={v => setFormEmployment(p => ({ ...p, yearsInRole: v }))}
                      placeholder="e.g. 3"
                    />
                  </div>
                )}

                {applyStep === 3 && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormSelect
                      lightTheme
                      label="Loan Product"
                      value={formLoan.productId}
                      onChange={v => setFormLoan(p => ({ ...p, productId: v }))}
                      options={products.map(p => ({ value: p.id, label: p.name }))}
                    />
                    <FormInput
                      lightTheme
                      label="Requested Loan Amount (GHS)"
                      type="number"
                      required
                      value={formLoan.amount}
                      onChange={v => setFormLoan(p => ({ ...p, amount: v }))}
                      placeholder="e.g. 10000"
                      error={applyErrors.amount}
                    />
                    <FormInput
                      lightTheme
                      label="Loan Purpose"
                      required
                      value={formLoan.purpose}
                      onChange={v => setFormLoan(p => ({ ...p, purpose: v }))}
                      placeholder="e.g. Inventory restocking, school fees"
                      error={applyErrors.purpose}
                    />
                    <FormSelect
                      lightTheme
                      label="Repayment Period (Months)"
                      value={formLoan.repaymentPeriod}
                      onChange={() => setFormLoan(p => ({ ...p, repaymentPeriod: '3' }))}
                      options={[{ value: '3', label: '3 Months (Fixed)' }]}
                    />
                  </div>
                )}

                {applyStep === 4 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#9A6E09]">
                        Disbursement / Payout Details
                      </div>
                      <FormSelect
                        lightTheme
                        label="Preferred Disbursement Channel"
                        value={formDisbursement.method}
                        onChange={v => setFormDisbursement(p => ({ ...p, method: v }))}
                        options={['Mobile Money', 'Bank Account']}
                      />
                      {formDisbursement.method === 'Mobile Money' ? (
                        <div className="grid sm:grid-cols-2 gap-4">
                          <FormSelect
                            lightTheme
                            label="Mobile Money Network"
                            value={formDisbursement.momoNetwork}
                            onChange={v => setFormDisbursement(p => ({ ...p, momoNetwork: v }))}
                            options={['MTN Mobile Money', 'Telecel Cash', 'ATMoney']}
                          />
                          <FormInput
                            lightTheme
                            label="Registered MoMo Number"
                            required
                            value={formDisbursement.momoNumber}
                            onChange={v => setFormDisbursement(p => ({ ...p, momoNumber: v }))}
                            placeholder="024XXXXXXX"
                            error={applyErrors.momoNumber}
                          />
                        </div>
                      ) : (
                        <div className="grid sm:grid-cols-3 gap-4">
                          <FormInput
                            lightTheme
                            label="Bank Name"
                            required
                            value={formDisbursement.bankName}
                            onChange={v => setFormDisbursement(p => ({ ...p, bankName: v }))}
                            placeholder="e.g. GCB Bank, Ecobank"
                            error={applyErrors.bankName}
                          />
                          <FormInput
                            lightTheme
                            label="Account Name"
                            required
                            value={formDisbursement.bankAccountName}
                            onChange={v => setFormDisbursement(p => ({ ...p, bankAccountName: v }))}
                            placeholder="Account Holder Name"
                            error={applyErrors.bankAccountName}
                          />
                          <FormInput
                            lightTheme
                            label="Account Number"
                            required
                            value={formDisbursement.bankAccountNumber}
                            onChange={v => setFormDisbursement(p => ({ ...p, bankAccountNumber: v }))}
                            placeholder="Bank Account Number"
                            error={applyErrors.bankAccountNumber}
                          />
                        </div>
                      )}
                    </div>

                    <div className="border-t border-gray-200 pt-5 space-y-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#9A6E09]">
                        Guarantor Information
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormInput
                          lightTheme
                          label="Guarantor Full Legal Name"
                          required
                          value={formGuarantor.fullName}
                          onChange={v => setFormGuarantor(p => ({ ...p, fullName: v }))}
                          placeholder="e.g. Kofi Owusu-Ansah"
                          error={applyErrors.guarantorFullName}
                        />
                        <FormSelect
                          lightTheme
                          label="Relationship to Applicant"
                          value={formGuarantor.relationship}
                          onChange={v => setFormGuarantor(p => ({ ...p, relationship: v }))}
                          options={[
                            'Colleague / Co-Worker',
                            'Spouse / Family Member',
                            'Employer / Supervisor',
                            'Business Partner',
                            'Friend / Community Leader'
                          ]}
                        />
                        <FormInput
                          lightTheme
                          label="Guarantor Phone Number"
                          required
                          value={formGuarantor.phone}
                          onChange={v => setFormGuarantor(p => ({ ...p, phone: v }))}
                          placeholder="e.g. 0244881122"
                          error={applyErrors.guarantorPhone}
                        />
                        <FormInput
                          lightTheme
                          label="Guarantor Ghana Card Number"
                          required
                          value={formGuarantor.ghanaCard}
                          onChange={v => setFormGuarantor(p => ({ ...p, ghanaCard: v }))}
                          placeholder="GHA-000000000-0"
                          error={applyErrors.guarantorGhanaCard}
                        />
                        <FormInput
                          lightTheme
                          label="Guarantor Occupation / Employer"
                          value={formGuarantor.occupation}
                          onChange={v => setFormGuarantor(p => ({ ...p, occupation: v }))}
                          placeholder="e.g. Civil Servant / Trader"
                        />
                        <FormInput
                          lightTheme
                          label="Guarantor Residential / Work Address"
                          required
                          value={formGuarantor.address}
                          onChange={v => setFormGuarantor(p => ({ ...p, address: v }))}
                          placeholder="House No., Street, Town / City"
                          error={applyErrors.guarantorAddress}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {applyStep === 5 && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs space-y-1.5">
                      <div className="font-bold text-gray-900 text-sm mb-1">Application Summary</div>
                      <div>
                        <span className="text-gray-500">Applicant:</span> <strong>{formPersonal.fullName}</strong> ({formPersonal.phone})
                      </div>
                      <div>
                        <span className="text-gray-500">Email:</span> <strong>{formPersonal.email || 'Not supplied'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Facility:</span>{' '}
                        <strong>{(products.find(p => p.id === formLoan.productId) || products[0]).name}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Amount & Tenor:</span>{' '}
                        <strong>
                          {formatGHS(formLoan.amount)} over {formLoan.repaymentPeriod} months
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Guarantor:</span>{' '}
                        <strong>{formGuarantor.fullName}</strong> ({formGuarantor.relationship} &bull; {formGuarantor.phone})
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formDeclarations.accurateInfo}
                          onChange={e => setFormDeclarations(p => ({ ...p, accurateInfo: e.target.checked }))}
                          className="mt-0.5 accent-[#B5891B]"
                        />
                        <span>I confirm that all information provided in this loan application is true and accurate.</span>
                      </label>
                      {applyErrors.accurateInfo && <p className="text-red-600 text-[11px]">{applyErrors.accurateInfo}</p>}

                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formDeclarations.termsAccepted}
                          onChange={e => setFormDeclarations(p => ({ ...p, termsAccepted: e.target.checked }))}
                          className="mt-0.5 accent-[#B5891B]"
                        />
                        <span>I authorize Power Capital to verify my employment, income, guarantor, and creditworthiness.</span>
                      </label>
                      {applyErrors.termsAccepted && <p className="text-red-600 text-[11px]">{applyErrors.termsAccepted}</p>}

                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formDeclarations.noGuaranteeUnderstood}
                          onChange={e => setFormDeclarations(p => ({ ...p, noGuaranteeUnderstood: e.target.checked }))}
                          className="mt-0.5 accent-[#B5891B]"
                        />
                        <span>I understand that submitting an application does not guarantee loan approval.</span>
                      </label>
                      {applyErrors.noGuaranteeUnderstood && (
                        <p className="text-red-600 text-[11px]">{applyErrors.noGuaranteeUnderstood}</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  {applyStep > 1 ? (
                    <button
                      type="button"
                      onClick={() => setApplyStep(s => s - 1)}
                      className="px-4 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {applyStep < 5 ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (validateApplyStep(applyStep)) setApplyStep(s => s + 1);
                      }}
                      className="px-6 py-2.5 rounded-lg bg-gray-950 hover:bg-gray-800 text-[#D4AF37] font-bold text-xs flex items-center gap-1.5"
                    >
                      Continue <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmittingApp}
                      className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-black text-xs hover:brightness-110 transition flex items-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isSubmittingApp ? 'Submitting...' : 'Submit Loan Application'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </main>
      )}

      {route === 'track' && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="bg-[#121212] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">Borrower Self-Service</div>
              <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5">Track Your Loan Application</h1>
              <p className="text-xs text-gray-400 mt-1">
                Enter your Application Reference Number and registered phone number to view real-time status updates.
              </p>
            </div>

            <form onSubmit={handleTrackLookup} className="grid sm:grid-cols-2 gap-4">
              <FormInput
                label="Application Reference Number"
                value={trackRefInput}
                onChange={setTrackRefInput}
                placeholder="PC-GH-2026-104905"
                required
              />
              <FormInput
                label="Registered Phone Number"
                value={trackPhoneInput}
                onChange={setTrackPhoneInput}
                placeholder="0551987654"
                required
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-extrabold text-xs hover:brightness-110 transition"
                >
                  Check Application Status
                </button>
              </div>
            </form>

            {trackError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {trackError}
              </div>
            )}

            {trackedApp && (
              <div className="bg-black/50 border border-white/10 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <span className="font-bold text-[#D4AF37] text-sm">{trackedApp.referenceNumber}</span>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      Submitted {formatSubmissionDate(trackedApp.submittedAt)} &bull; Last updated {formatSubmissionDate(trackedApp.updatedAt)}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full font-bold ${getStatusBadgeClass(trackedApp.status)}`}>
                    {trackedApp.status}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5 text-gray-300">
                  <div><strong>Applicant:</strong> {trackedApp.personal?.fullName}</div>
                  <div><strong>Facility:</strong> {trackedApp.loan?.productName}</div>
                  <div><strong>Requested Amount:</strong> <span className="text-[#D4AF37] font-bold">{formatGHS(trackedApp.loan?.amount)}</span></div>
                  <div><strong>Tenor:</strong> {trackedApp.loan?.repaymentPeriod || 3} Months</div>
                </div>
                <div className="bg-white/[0.03] border border-white/10 rounded-lg p-3 text-gray-200">
                  <strong>Next Steps:</strong> {getStatusNextSteps(trackedApp.status, trackedApp.publicNote)}
                </div>
                {(trackedApp.history || []).length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D77F]">Status Timeline</div>
                    <div className="space-y-1.5">
                      {(trackedApp.history || []).map(h => (
                        <div key={h.id} className="flex items-center justify-between bg-white/[0.02] border border-white/10 rounded-lg px-3 py-2 text-[11px]">
                          <div>
                            <strong className="text-white">{h.to}</strong>
                            {h.note ? <span className="text-gray-400"> — {h.note}</span> : null}
                          </div>
                          <span className="text-gray-400 shrink-0">{formatSubmissionDate(h.at)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      )}

      {route === 'staff' && (
        <main className="flex-1 bg-[#070707] text-white">
          {!currentStaff ? (
            <div className="max-w-md mx-auto px-4 py-16">
              <div className="bg-[#121212] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-5">
                  <BrandMark size="md" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">POWER CAPITAL</div>
                    <h1 className="text-xl font-bold text-white">Staff & Operations Portal</h1>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mb-5">
                  Sign in with your assigned Power Capital staff email and password.
                </p>

                {staffLoginError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{staffLoginError}</span>
                  </div>
                )}

                <form onSubmit={handleStaffLoginSubmit} className="space-y-4">
                  <FormInput
                    label="Staff Email Address"
                    type="email"
                    value={staffLoginEmail}
                    onChange={setStaffLoginEmail}
                    placeholder="powercapitalloans@gmail.com"
                    required
                  />
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 text-gray-300">
                      Password <span className="text-[#D4AF37]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showStaffPassword ? 'text' : 'password'}
                        value={staffLoginPassword}
                        onChange={e => setStaffLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                        className="w-full border border-white/15 rounded-lg px-3.5 py-2.5 pr-10 text-xs bg-[#050505] text-white focus:border-[#D4AF37] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowStaffPassword(p => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {showStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-bold text-xs hover:brightness-110 transition flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" /> Sign In to Operations Portal
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-white/10">
                  <div className="text-[11px] text-gray-400 font-semibold mb-2">
                    Authorized Accounts (Each Administrator & Staff Member Uses a Unique Password)
                  </div>
                  <div className="space-y-1.5 text-[11px] text-gray-300">
                    {staffUsers.map(u => (
                      <div key={u.id} className="flex items-center justify-between bg-white/[0.03] px-2.5 py-1.5 rounded">
                        <span>
                          {u.name} <span className="text-gray-500">({u.email})</span>
                        </span>
                        <span className="text-[#D4AF37] font-semibold">{u.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <BrandMark size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">POWER CAPITAL</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#F5D77F] font-semibold">
                        {currentStaff.role}
                      </span>
                    </div>
                    <h1 className="text-lg sm:text-xl font-bold text-white">Loan Operations & Automated Email Center</h1>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={syncApplicationsFromCloud}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
                      cloudSyncStatus === 'synced'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                        : cloudSyncStatus === 'syncing'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'bg-red-500/10 border-red-500/30 text-red-300 hover:bg-red-500/20'
                    }`}
                    title="Sync shared cloud applications across all staff devices"
                  >
                    {cloudSyncStatus === 'offline' ? (
                      <CloudOff className="w-3.5 h-3.5" />
                    ) : (
                      <Cloud className="w-3.5 h-3.5" />
                    )}
                    {cloudSyncStatus === 'synced'
                      ? `Cloud Synced${lastSyncedAt ? ` (${lastSyncedAt})` : ''}`
                      : cloudSyncStatus === 'syncing'
                      ? 'Syncing...'
                      : 'Retry Cloud Sync'}
                  </button>
                  <span className="text-xs text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg">
                    Signed in as <strong className="text-white">{currentStaff.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleStaffLogout}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 py-4 border-b border-white/10">
                {[
                  { id: 'overview', label: 'Overview & KPIs', icon: LayoutDashboard },
                  { id: 'applications', label: `Applications (${applications.filter(a => !a.archived).length})`, icon: FileText },
                  { id: 'products', label: 'Loan Products', icon: Briefcase },
                  ...(canManageStaff ? [{ id: 'staff', label: 'Staff & Roles', icon: Users }] : []),
                  ...(canEditSystemConfig ? [{ id: 'config', label: 'System & Email Config', icon: Settings }] : []),
                  ...(canViewAuditLogs ? [{ id: 'audit', label: 'Audit Logs', icon: History }] : [])
                ].map(tab => {
                  const IconComp = tab.icon;
                  const active = staffTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStaffTab(tab.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        active
                          ? 'bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black'
                          : 'bg-white/[0.04] text-gray-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {appActionBanner && (
                <div className="mt-4 p-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F5D77F] text-xs flex items-center justify-between gap-3">
                  <span>{appActionBanner}</span>
                  <button type="button" onClick={() => setAppActionBanner('')} className="underline text-[11px]">
                    Dismiss
                  </button>
                </div>
              )}

              {staffTab === 'overview' && (
                <div className="py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#121212] border border-white/10 rounded-xl p-4">
                    <div className="text-xs text-gray-400">Active Applications</div>
                    <div className="text-2xl font-bold text-white mt-1">{stats.totalActive}</div>
                  </div>
                  <div className="bg-[#121212] border border-white/10 rounded-xl p-4">
                    <div className="text-xs text-gray-400">Requested Volume</div>
                    <div className="text-2xl font-bold text-[#D4AF37] mt-1">{formatGHS(stats.totalRequestedAmount)}</div>
                  </div>
                  <div className="bg-[#121212] border border-white/10 rounded-xl p-4">
                    <div className="text-xs text-gray-400">Pending Review</div>
                    <div className="text-2xl font-bold text-amber-300 mt-1">{stats.pendingCount}</div>
                  </div>
                  <div className="bg-[#121212] border border-white/10 rounded-xl p-4">
                    <div className="text-xs text-gray-400">Disbursed Volume</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-1">{formatGHS(stats.disbursedAmount)}</div>
                  </div>
                </div>
              )}

              {staffTab === 'applications' && (
                <div className="py-6 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3 justify-between">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={appSearch}
                        onChange={e => setAppSearch(e.target.value)}
                        placeholder="Search by reference, applicant name, or phone..."
                        className="w-full bg-[#121212] border border-white/15 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-[#D4AF37] outline-none"
                      />
                    </div>
                    <select
                      value={appStatusFilter}
                      onChange={e => setAppStatusFilter(e.target.value)}
                      className="bg-[#121212] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:border-[#D4AF37] outline-none"
                    >
                      <option value="All">All Statuses</option>
                      {REQUIRED_APPLICATION_STATUSES.map(st => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
                      {filteredApplications.map(app => {
                        const isSelected = selectedApp?.id === app.id;
                        const ledger = app.repaymentLedger || {};
                        return (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setSelectedAppId(app.id);
                              setStatusDraft(app.status);
                              setNoteDraft(app.publicNote || '');
                              setAdditionalInfoDraft('');
                              syncRepaymentDraftsFromApp(app);
                            }}
                            className={`w-full text-left p-4 rounded-xl border transition ${
                              isSelected
                                ? 'bg-[#1A160B] border-[#D4AF37]'
                                : 'bg-[#121212] border-white/10 hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#D4AF37]">{app.referenceNumber}</span>
                              <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${getStatusBadgeClass(app.status)}`}>
                                {app.status}
                              </span>
                            </div>
                            <div className="text-sm font-bold text-white mt-1">{app.personal?.fullName}</div>
                            <div className="text-xs text-gray-400 mt-0.5">
                              {app.loan?.productName} &bull; {formatGHS(app.loan?.amount)}
                            </div>
                            <div className="text-[11px] text-gray-300 mt-1.5 flex items-center justify-between">
                              <span>
                                Paid: <strong className="text-emerald-300">{formatGHS(ledger.amountPaid || 0)}</strong>
                              </span>
                              <span>
                                {ledger.fullPaymentDone
                                  ? 'Full Payment Done'
                                  : `Bal: ${formatGHS(ledger.remainingBalance ?? app.loan?.amount ?? 0)}`}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-7">
                      {selectedApp ? (
                        <div className="bg-[#121212] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                            <div>
                              <div className="text-xs text-[#D4AF37] font-bold">{selectedApp.referenceNumber}</div>
                              <h2 className="text-lg font-bold text-white">{selectedApp.personal?.fullName}</h2>
                              <div className="text-xs text-gray-400">
                                {selectedApp.personal?.phone}{' '}
                                {selectedApp.personal?.email ? `• ${selectedApp.personal.email}` : '• No email supplied'}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusBadgeClass(selectedApp.status)}`}>
                                {selectedApp.status}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDirectApplicantMessage(selectedApp, 'whatsapp')}
                                className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 text-xs font-bold flex items-center gap-1"
                                title="Send pre-filled WhatsApp update to applicant"
                              >
                                <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDirectApplicantMessage(selectedApp, 'sms')}
                                className="px-3 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 text-xs font-bold flex items-center gap-1"
                                title="Send pre-filled SMS update to applicant"
                              >
                                <Phone className="w-3.5 h-3.5" /> SMS
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadHardcopyFormFile({
                                    personal: selectedApp.personal,
                                    products,
                                    referenceNumber: selectedApp.referenceNumber
                                  })
                                }
                                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[#F5D77F] border border-[#D4AF37]/35 text-xs font-bold flex items-center gap-1"
                              >
                                <Download className="w-3.5 h-3.5" /> Hardcopy
                              </button>
                              {confirmDeleteAppId === selectedApp.id ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteApplicant(selectedApp.id)}
                                    className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                                  >
                                    Confirm Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteAppId('')}
                                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-gray-300 text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteAppId(selectedApp.id)}
                                  className="px-3 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-bold"
                                >
                                  Delete Applicant
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3 text-xs bg-white/[0.02] p-4 rounded-xl border border-white/10">
                            <div className="bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D77F]">
                                1. Personal & Contact Details
                              </div>
                              <div><span className="text-gray-400">Full Name:</span> <strong className="text-white">{selectedApp.personal?.fullName || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Ghana Card No.:</span> <strong className="text-white">{selectedApp.personal?.ghanaCard || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Phone / WhatsApp:</span> <strong className="text-white">{selectedApp.personal?.phone || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Email:</span> <strong className="text-white">{selectedApp.personal?.email || 'Not supplied'}</strong></div>
                              <div><span className="text-gray-400">Region & Town:</span> <strong className="text-white">{selectedApp.personal?.region || 'N/A'}, {selectedApp.personal?.town || 'N/A'}</strong></div>
                              {selectedApp.personal?.address && (
                                <div><span className="text-gray-400">Address:</span> <strong className="text-white">{selectedApp.personal.address}</strong></div>
                              )}
                            </div>

                            <div className="bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D77F]">
                                2. Employment & Income
                              </div>
                              <div><span className="text-gray-400">Employment Status:</span> <strong className="text-white">{selectedApp.employment?.status || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Employer / Business:</span> <strong className="text-white">{selectedApp.employment?.employerName || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Occupation / Role:</span> <strong className="text-white">{selectedApp.employment?.occupation || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Net Monthly Income:</span> <strong className="text-emerald-300">{formatGHS(selectedApp.employment?.monthlyIncome || 0)}</strong></div>
                              <div><span className="text-gray-400">Monthly Expenses:</span> <strong className="text-white">{formatGHS(selectedApp.employment?.monthlyExpenses || 0)}</strong></div>
                              <div><span className="text-gray-400">Years in Role:</span> <strong className="text-white">{selectedApp.employment?.yearsInRole || 'N/A'}</strong></div>
                            </div>

                            <div className="bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D77F]">
                                3. Loan Facility Requested
                              </div>
                              <div><span className="text-gray-400">Loan Type:</span> <strong className="text-white">{selectedApp.loan?.productName || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Requested Amount:</span> <strong className="text-[#D4AF37]">{formatGHS(selectedApp.loan?.amount || 0)}</strong></div>
                              <div><span className="text-gray-400">Repayment Period:</span> <strong className="text-white">{selectedApp.loan?.repaymentPeriod || 3} Months</strong></div>
                              <div><span className="text-gray-400">Purpose:</span> <strong className="text-white">{selectedApp.loan?.purpose || 'N/A'}</strong></div>
                              <div><span className="text-gray-400">Submitted Date:</span> <strong className="text-white">{formatSubmissionDate(selectedApp.submittedAt)}</strong></div>
                            </div>

                            <div className="bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D77F]">
                                4. Disbursement / Payout Account
                              </div>
                              <div><span className="text-gray-400">Channel:</span> <strong className="text-white">{selectedApp.disbursement?.method || 'N/A'}</strong></div>
                              {selectedApp.disbursement?.method === 'Bank Account' ? (
                                <>
                                  <div><span className="text-gray-400">Bank Name:</span> <strong className="text-white">{selectedApp.disbursement?.bankName || 'N/A'}</strong></div>
                                  <div><span className="text-gray-400">Account Name:</span> <strong className="text-white">{selectedApp.disbursement?.bankAccountName || 'N/A'}</strong></div>
                                  <div><span className="text-gray-400">Account Number:</span> <strong className="text-white">{selectedApp.disbursement?.bankAccountNumber || 'N/A'}</strong></div>
                                </>
                              ) : (
                                <>
                                  <div><span className="text-gray-400">Network:</span> <strong className="text-white">{selectedApp.disbursement?.momoNetwork || 'N/A'}</strong></div>
                                  <div><span className="text-gray-400">MoMo Number:</span> <strong className="text-white">{selectedApp.disbursement?.momoNumber || 'N/A'}</strong></div>
                                </>
                              )}
                            </div>

                            <div className="sm:col-span-2 bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F5D77F]">
                                5. Guarantor Details
                              </div>
                              <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
                                <div><span className="text-gray-400">Guarantor Name:</span> <strong className="text-white">{selectedApp.guarantor?.fullName || 'Not provided'}</strong></div>
                                <div><span className="text-gray-400">Relationship:</span> <strong className="text-white">{selectedApp.guarantor?.relationship || 'N/A'}</strong></div>
                                <div><span className="text-gray-400">Phone Number:</span> <strong className="text-white">{selectedApp.guarantor?.phone || 'N/A'}</strong></div>
                                <div><span className="text-gray-400">Ghana Card No.:</span> <strong className="text-white">{selectedApp.guarantor?.ghanaCard || 'N/A'}</strong></div>
                                <div><span className="text-gray-400">Occupation / Employer:</span> <strong className="text-white">{selectedApp.guarantor?.occupation || 'N/A'}</strong></div>
                                <div><span className="text-gray-400">Address:</span> <strong className="text-white">{selectedApp.guarantor?.address || 'N/A'}</strong></div>
                              </div>
                            </div>
                          </div>

                          <div className="bg-white/[0.03] border border-[#D4AF37]/30 rounded-xl p-4 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-bold text-[#F5D77F] uppercase tracking-wider">
                                Applicant Payment & Deadline Tracker
                              </div>
                              <span className="text-[11px] text-gray-300">
                                {(() => {
                                  if (fullPaymentDoneDraft) return 'Deadline: Paid in Full';
                                  if (!deadlineDateDraft) return 'Deadline Remaining: Not set';
                                  const diffDays = Math.ceil(
                                    (new Date(`${deadlineDateDraft}T23:59:59`).getTime() - Date.now()) /
                                      (1000 * 60 * 60 * 24)
                                  );
                                  return diffDays >= 0
                                    ? `Deadline Remaining: ${diffDays} day${diffDays === 1 ? '' : 's'}`
                                    : `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? '' : 's'}`;
                                })()}
                              </span>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <FormInput
                                label="Amount Applicant Has Paid (GHS)"
                                type="number"
                                min={0}
                                step="0.01"
                                value={paidAmountDraft}
                                onChange={val => {
                                  setPaidAmountDraft(val);
                                  const loanTotal = Number(selectedApp.loan?.amount || 0);
                                  const nextPaid = Math.max(0, Number(val || 0));
                                  if (!fullPaymentDoneDraft && loanTotal > 0) {
                                    setRemainingBalanceDraft(String(Math.max(0, loanTotal - nextPaid)));
                                  }
                                }}
                                placeholder="0.00"
                              />
                              <FormInput
                                label="Remaining Balance to Be Paid (GHS)"
                                type="number"
                                min={0}
                                step="0.01"
                                value={fullPaymentDoneDraft ? '0' : remainingBalanceDraft}
                                onChange={val => setRemainingBalanceDraft(val)}
                                placeholder="0.00"
                              />
                              <FormInput
                                label="Repayment Deadline Date"
                                type="date"
                                value={deadlineDateDraft}
                                onChange={val => setDeadlineDateDraft(val)}
                              />
                              <div className="flex items-end pb-1">
                                <label className="flex items-center gap-2.5 text-xs font-semibold text-white cursor-pointer bg-black/40 border border-white/15 rounded-lg px-3.5 py-2.5 w-full">
                                  <input
                                    type="checkbox"
                                    checked={fullPaymentDoneDraft}
                                    onChange={e => {
                                      const checked = e.target.checked;
                                      setFullPaymentDoneDraft(checked);
                                      if (checked) {
                                        setRemainingBalanceDraft('0');
                                      } else {
                                        const loanTotal = Number(selectedApp.loan?.amount || 0);
                                        const paidNow = Math.max(0, Number(paidAmountDraft || 0));
                                        setRemainingBalanceDraft(String(Math.max(0, loanTotal - paidNow)));
                                      }
                                    }}
                                    className="accent-[#D4AF37] w-4 h-4"
                                  />
                                  <span>Full Payment Done</span>
                                </label>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-gray-300">
                              <div>
                                Paid: <strong className="text-emerald-300">{formatGHS(paidAmountDraft || 0)}</strong> &bull; Remaining:{' '}
                                <strong className="text-[#D4AF37]">
                                  {formatGHS(fullPaymentDoneDraft ? 0 : remainingBalanceDraft || 0)}
                                </strong>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSaveRepaymentLedger(selectedApp.id)}
                                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-bold text-xs hover:brightness-110 transition"
                              >
                                Save Payment & Deadline
                              </button>
                            </div>
                          </div>

                          {canUpdateStatus && (
                            <div className="bg-white/[0.03] border border-[#D4AF37]/25 rounded-xl p-4 space-y-3">
                              <div className="text-xs font-bold text-[#F5D77F] uppercase tracking-wider">
                                Update Status & Trigger Automated Email
                              </div>
                              <div className="grid sm:grid-cols-2 gap-3">
                                <FormSelect
                                  label="Application Status"
                                  value={statusDraft}
                                  onChange={val => setStatusDraft(val)}
                                  options={REQUIRED_APPLICATION_STATUSES}
                                />
                                <FormInput
                                  label="Applicant Note (Optional)"
                                  value={noteDraft}
                                  onChange={setNoteDraft}
                                  placeholder="Optional note included in status email"
                                />
                              </div>

                              <FormInput
                                label="Additional Information Request Message (Emailed to Applicant)"
                                value={additionalInfoDraft}
                                onChange={setAdditionalInfoDraft}
                                placeholder="Enter specific documents or details required from applicant..."
                              />

                              <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateApplicationStatus(
                                      selectedApp.id,
                                      statusDraft,
                                      noteDraft,
                                      additionalInfoDraft
                                    )
                                  }
                                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-bold text-xs hover:brightness-110 transition"
                                >
                                  Save Status & Send Notification
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSendAdditionalInfoEmail(selectedApp.id, additionalInfoDraft || noteDraft)
                                  }
                                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-[#F5D77F] border border-[#D4AF37]/40 font-semibold text-xs transition"
                                >
                                  Send Additional Info Email Now
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="bg-white/[0.02] border border-white/10 rounded-xl p-4 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
                                Email Delivery Log ({(selectedApp.emailDeliveries || []).length})
                              </div>
                              <span className="text-[11px] text-gray-400">SMTP: smtp.gmail.com:587</span>
                            </div>

                            {(selectedApp.emailDeliveries || []).length === 0 ? (
                              <div className="text-xs text-gray-400">No email deliveries recorded yet for this application.</div>
                            ) : (
                              <div className="space-y-2">
                                {(selectedApp.emailDeliveries || []).map(item => (
                                  <div
                                    key={item.id}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs"
                                  >
                                    <div>
                                      <div className="font-semibold text-white">
                                        {item.eventType} &rarr; <span className="text-[#F5D77F]">{item.recipient}</span>
                                      </div>
                                      <div className="text-[11px] text-gray-400">
                                        {item.subject} &bull; {item.status.toUpperCase()}
                                        {item.error ? ` — ${item.error}` : ''}
                                      </div>
                                    </div>
                                    {item.status !== 'sent' && (
                                      <button
                                        type="button"
                                        onClick={() => handleRetryApplicationEmail(selectedApp.id, item.id)}
                                        className="px-3 py-1.5 rounded bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#F5D77F] border border-[#D4AF37]/40 text-[11px] font-bold shrink-0 flex items-center gap-1"
                                      >
                                        <RefreshCw className="w-3 h-3" /> Retry Email
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-[#121212] border border-white/10 rounded-2xl p-8 text-center text-xs text-gray-400">
                          Select an application on the left to inspect details and manage notifications.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {staffTab === 'products' && (
                <div className="py-6 grid sm:grid-cols-2 gap-4">
                  {products.map(p => (
                    <div key={p.id} className="bg-[#121212] border border-white/10 rounded-xl p-5 space-y-2 text-xs">
                      <div className="text-base font-bold text-white">{p.name}</div>
                      <div className="text-gray-400">{p.tagline}</div>
                      <div className="text-gray-300 pt-1">
                        Amount: <strong>GHS {p.minAmount.toLocaleString()} – {p.maxAmount.toLocaleString()}</strong> &bull; Rate:{' '}
                        <strong>{p.monthlyRate}% / mo</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {staffTab === 'staff' && canManageStaff && (
                <div className="py-6 grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-[#121212] border border-white/10 rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">Staff & Administrator Accounts (Unique Passwords)</h2>
                    {staffUsers.map(u => {
                      const isSelf =
                        u.id === currentStaff?.id ||
                        (u.email &&
                          currentStaff?.email &&
                          u.email.toLowerCase() === currentStaff.email.toLowerCase());
                      const isConfirmingDelete = confirmDeleteStaffId === u.id;
                      return (
                        <div key={u.id} className="bg-black/40 border border-white/10 rounded-lg p-3.5 text-xs space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="font-bold text-white flex items-center gap-2">
                                <span>{u.name}</span>
                                {isSelf && (
                                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-gray-300 font-normal">
                                    Current Session
                                  </span>
                                )}
                              </div>
                              <div className="text-gray-400">{u.email}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-1 rounded bg-[#D4AF37]/15 text-[#F5D77F] font-semibold">
                                {u.role}
                              </span>
                              {!isSelf && (
                                isConfirmingDelete ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteStaffMember(u.id)}
                                      className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteStaffId('')}
                                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-gray-300 text-xs"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteStaffId(u.id)}
                                    className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-bold"
                                  >
                                    Delete
                                  </button>
                                )
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-white/10">
                            <input
                              type="password"
                              value={passwordResetDrafts[u.id] || ''}
                              onChange={e => setPasswordResetDrafts(prev => ({ ...prev, [u.id]: e.target.value }))}
                              placeholder={`Set unique password for ${u.name}`}
                              className="flex-1 bg-[#050505] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white focus:border-[#D4AF37] outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateStaffPassword(u.id)}
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[#F5D77F] border border-[#D4AF37]/35 font-semibold text-xs shrink-0"
                            >
                              Set Unique Password
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <form onSubmit={handleAddStaffMember} className="lg:col-span-5 bg-[#121212] border border-white/10 rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">Add Staff or Admin Account</h2>
                    <FormInput label="Full Name" value={newStaffName} onChange={setNewStaffName} required />
                    <FormInput label="Work Email" type="email" value={newStaffEmail} onChange={setNewStaffEmail} required />
                    <FormSelect
                      label="Role"
                      value={newStaffRole}
                      onChange={setNewStaffRole}
                      options={['Credit Officer', 'Administrator']}
                    />
                    <FormInput
                      label="Unique Password"
                      type="password"
                      value={newStaffPassword}
                      onChange={setNewStaffPassword}
                      placeholder="Enter a unique password for this account"
                      required
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-bold text-xs"
                    >
                      Create Account with Unique Password
                    </button>
                  </form>
                </div>
              )}

              {staffTab === 'config' && canEditSystemConfig && (
                <div className="py-6 space-y-6 max-w-3xl">
                  <div className="bg-[#121212] border border-[#D4AF37]/30 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <h2 className="text-base font-bold text-white">Gmail SMTP Email Integration Status</h2>
                        <p className="text-xs text-gray-400">
                          Outbound emails route through your server-side Gmail SMTP relay using STARTTLS. Secrets are never displayed or stored in frontend code.
                        </p>
                      </div>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-semibold ${
                          companySettings.emailBackendUrl
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {companySettings.emailBackendUrl ? 'Relay Endpoint Configured' : 'Relay Endpoint Needed'}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs bg-black/40 border border-white/10 rounded-xl p-4">
                      <div><span className="text-gray-400">SMTP_HOST:</span> <strong className="text-white">smtp.gmail.com</strong></div>
                      <div><span className="text-gray-400">SMTP_PORT / STARTTLS:</span> <strong className="text-white">587 (SMTP_SECURE=false)</strong></div>
                      <div><span className="text-gray-400">SMTP_USERNAME:</span> <strong className="text-[#F5D77F]">powercapitalloans@gmail.com</strong></div>
                      <div><span className="text-gray-400">SMTP_PASSWORD:</span> <strong className="text-gray-300">[Stored in Server Env Only]</strong></div>
                    </div>

                    <FormInput
                      label="Server-Side Gmail SMTP Relay URL"
                      value={companySettings.emailBackendUrl || ''}
                      onChange={val => setCompanySettings(prev => ({ ...prev, emailBackendUrl: val }))}
                      placeholder="https://your-server-domain/api/send-loan-email"
                    />

                    <FormInput
                      label="Internal New Application Alert Inbox"
                      type="email"
                      value={companySettings.internalNotificationEmail || 'powercapitalloans@gmail.com'}
                      onChange={val => setCompanySettings(prev => ({ ...prev, internalNotificationEmail: val }))}
                      placeholder="powercapitalloans@gmail.com"
                    />

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleSaveCompanySettings}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B5891B] text-black font-bold text-xs hover:brightness-110 transition"
                      >
                        Save Email Configuration
                      </button>
                      <button
                        type="button"
                        onClick={handleSendTestEmail}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-xs transition"
                      >
                        Test Email Connection
                      </button>
                    </div>

                    {emailTestStatus && (
                      <div
                        className={`p-3 rounded-lg text-xs border ${
                          emailTestStatus.ok
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-500/30 text-red-300'
                        }`}
                      >
                        {emailTestStatus.message}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {staffTab === 'audit' && canViewAuditLogs && (
                <div className="py-6">
                  <div className="bg-[#121212] border border-white/10 rounded-2xl p-5 space-y-2.5">
                    <h2 className="text-sm font-bold text-white mb-3">System & Email Delivery Audit Trail</h2>
                    {auditLogs.map(log => (
                      <div key={log.id} className="bg-white/[0.02] border border-white/10 rounded-lg px-3.5 py-2.5 text-xs">
                        <div className="flex items-center justify-between text-gray-400 text-[11px]">
                          <span className="font-bold text-[#D4AF37]">{log.action}</span>
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="text-white font-semibold mt-0.5">
                          {log.target} &mdash; {log.actor}
                        </div>
                        <div className="text-gray-300 mt-0.5">{log.details}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      <footer className="bg-[#050505] border-t border-white/10 text-gray-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span>
              <strong className="text-white">POWER </strong>
              <strong className="text-[#D4AF37]">CAPITAL</strong> &bull;{' '}
              <span className="italic">Building Wealth with Trust</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>
              WhatsApp:{' '}
              <a
                href="https://wa.me/233598509033"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-white hover:text-[#D4AF37] transition underline-offset-4 hover:underline"
              >
                0598509033
              </a>
            </span>
            <span>&bull;</span>
            <span>
              Tel:{' '}
              <a
                href="tel:+233200842320"
                className="font-bold text-white hover:text-[#D4AF37] transition underline-offset-4 hover:underline"
              >
                0200842320
              </a>
            </span>
            <span>&bull;</span>
            <a
              href="mailto:powercapitalloans@gmail.com"
              className="font-bold text-white hover:text-[#D4AF37] transition underline-offset-4 hover:underline"
            >
              powercapitalloans@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
// ... existing code ...
      emailDeliveries: [],
      repaymentLedger: {
// ... existing code ...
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
    `For assistance, reply here or call 0200842320 / WhatsApp 0598509033.`
  ].join('\n');
}

function normalizeSmsGatewayUrl(rawUrl) {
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
  timeoutMs = 25000
}) {
  const cleanUrl = normalizeSmsGatewayUrl(endpointUrl);
  if (!cleanUrl) {
    throw new Error('Automatic SMS Gateway URL is not configured in System & Email Config.');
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
        type: 'DIRECT_AUTOMATIC_SMS',
        provider,
        senderId: String(senderId || 'PowerCap').trim().slice(0, 11) || 'PowerCap',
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
    throw new Error(sanitizeEmailErrorMessage(err?.message || 'Failed to send automatic SMS via gateway.'));
  }
}

function escapeHtml(value = '') {
// ... existing code ...
  const [companySettings, setCompanySettings] = useState(() => {
    const defaultSettings = {
      emailBackendUrl: 'https://api-send-loan-emailjs-k65i.vercel.app/api/send-loan-email',
      internalNotificationEmail: 'powercapitalloans@gmail.com',
      smsGatewayUrl: '',
      smsProvider: 'custom-webhook',
      smsSenderId: 'PowerCap',
      autoSendStatusSms: false,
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
        smsGatewayUrl: parsed.smsGatewayUrl ? normalizeSmsGatewayUrl(parsed.smsGatewayUrl) : ''
      };
    } catch {
      return defaultSettings;
    }
  });
// ... existing code ...
  const [additionalInfoDraft, setAdditionalInfoDraft] = useState('');
  const [appActionBanner, setAppActionBanner] = useState('');
  const [emailTestStatus, setEmailTestStatus] = useState(null);
  const [smsTestStatus, setSmsTestStatus] = useState(null);
  const [isSendingSms, setIsSendingSms] = useState(false);

  const [paidAmountDraft, setPaidAmountDraft] = useState('0');
// ... existing code ...
      archived: false,
      emailDeliveries: [],
      smsDeliveries: [],
