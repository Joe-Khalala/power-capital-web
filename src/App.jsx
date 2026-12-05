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
  CloudOff,
  Trash2
} from 'lucide-react';

// ============================================================================
// 0. SUPABASE SHARED CLOUD DATABASE CONFIGURATION (CROSS-DEVICE SYNC)
// ============================================================================

const SUPABASE_URL = 'https://ezthyijhwpeqmahuwqbs.supabase.co';

const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6dGh5aWpod3BlcW1haHV3cWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMDUyNzUsImV4cCI6MjExMTc4MTI3NX0.a0_vPZBIs5saVdluPqcYE4LCQtv-Dmv2wz5XTg2whQQ';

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
    smsDeliveries: [],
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
// 2. EMAIL, SMS GATEWAY, FORMATTING & HARDCOPY HELPERS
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

function normalizeSmtpRelayUrl(rawUrl) {
  let cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl) return '';
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }
  cleanUrl = cleanUrl.replace(/\/+$/, '');
  if (/^https?:\/\/[^/]+$/i.test(cleanUrl)) {
    cleanUrl = `${cleanUrl}/api/send-loan-email`;
  }
  return cleanUrl;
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
              <div>WhatsApp: <strong style="color:#FFFFFF;">0598509033</strong> &bull; Telephone: <strong style="color:#FFFFFF;">0200842320</strong> &bull; Email: <strong style="color:#FFFFFF;">powercapitalloans@gmail.com</strong></div>
              <div style="color:#9CA3AF;font-size:11px;margin-top:8px;">This is an automated communication from Power Capital. Never share your passwords or OTP codes with anyone.</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildEmailMessageSpec(eventType, application, options = {}) {
  const ref = application?.referenceNumber || '';
  const name = application?.personal?.fullName || 'Applicant';
  const product = application?.loan?.productName || 'Loan Facility';
  const amountText = formatGHS(application?.loan?.amount || 0);
  const periodText = `${application?.loan?.repaymentPeriod || 3} Months`;
  const submittedDate = formatSubmissionDate(application?.submittedAt);
  const currentStatus = options.newStatus || application?.status || 'Application Received';
  const infoMessage = options.infoMessage || '';

  if (eventType === 'APPLICANT_CONFIRMATION') {
    const subject = `Power Capital — Loan Application Received (${ref})`;
    const nextSteps = getStatusNextSteps('Application Received');
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: 'Application Received',
      bodyHtml: `
        <p style="margin:0 0 12px;">Dear <strong>${name}</strong>,</p>
        <p style="margin:0 0 16px;">Thank you for submitting your loan application to <strong>Power Capital</strong>. We confirm receipt of your request and have assigned your official tracking reference number below.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FFFDF5;border:1px solid #D4AF37;border-radius:8px;padding:14px;margin-bottom:18px;">
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Reference Number:</strong> <span style="color:#92400E;font-weight:800;">${ref}</span></td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Loan Product:</strong> ${product}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Requested Amount:</strong> ${amountText}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Repayment Period:</strong> ${periodText}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Current Status:</strong> Application Received</td></tr>
        </table>
        <p style="margin:0 0 10px;"><strong>Next Steps:</strong></p>
        <p style="margin:0 0 16px;color:#374151;">${nextSteps}</p>
        <p style="margin:0;color:#374151;">Please keep your reference number (<strong>${ref}</strong>) safe to track your application status at any time on our portal.</p>
      `
    });
    const text = `Dear ${name},\n\nThank you for submitting your loan application to Power Capital.\nReference Number: ${ref}\nLoan Product: ${product}\nRequested Amount: ${amountText}\nRepayment Period: ${periodText}\nCurrent Status: Application Received\n\nNext Steps: ${nextSteps}\n\nPower Capital | WhatsApp: 0598509033 | Tel: 0200842320 | Email: powercapitalloans@gmail.com`;
    return {
      to: application?.personal?.email || '',
      subject,
      html,
      text,
      recipientType: 'Applicant'
    };
  }

  if (eventType === 'INTERNAL_SUBMISSION_ALERT') {
    const subject = `New Loan Application Alert — ${ref} (${product})`;
    const html = buildPowerCapitalHtmlEmail({
      title: subject,
      badgeText: 'Internal Staff Alert',
      bodyHtml: `
        <p style="margin:0 0 12px;"><strong>New Online Loan Application Submitted</strong></p>
        <p style="margin:0 0 16px;color:#374151;">A new loan application has been recorded in the Power Capital portal and awaits staff review.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;padding:14px;margin-bottom:16px;">
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Reference Number:</strong> ${ref}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Applicant Name:</strong> ${name}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Contact Phone:</strong> ${application?.personal?.phone || 'N/A'}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Applicant Email:</strong> ${application?.personal?.email || 'N/A'}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Loan Product:</strong> ${product}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Requested Amount:</strong> ${amountText} (${periodText})</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Guarantor:</strong> ${application?.guarantor?.fullName || 'N/A'} (${application?.guarantor?.phone || 'N/A'})</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Submission Date:</strong> ${submittedDate}</td></tr>
        </table>
        <p style="margin:0;color:#374151;">Sign in to the <strong>Power Capital Staff Portal</strong> to review the complete file.</p>
      `
    });
    const text = `New Loan Application Alert — Power Capital\nReference Number: ${ref}\nApplicant Name: ${name}\nPhone: ${application?.personal?.phone || 'N/A'}\nEmail: ${application?.personal?.email || 'N/A'}\nLoan Product: ${product}\nRequested Amount: ${amountText} (${periodText})\nGuarantor: ${application?.guarantor?.fullName || 'N/A'} (${application?.guarantor?.phone || 'N/A'})\nSubmission Date: ${submittedDate}\n\nSign in to the Staff Portal to review the full application.`;
    return {
      to: options.internalRecipient || 'powercapitalloans@gmail.com',
      subject,
      html,
      text,
      recipientType: 'Internal Staff'
    };
  }

  const subject = `Power Capital — Application Status Update (${ref}): ${currentStatus}`;
  const nextSteps = getStatusNextSteps(currentStatus, infoMessage);
  const html = buildPowerCapitalHtmlEmail({
    title: subject,
    badgeText: currentStatus,
    bodyHtml: `
      <p style="margin:0 0 12px;">Dear <strong>${name}</strong>,</p>
      <p style="margin:0 0 16px;">There has been an update on your <strong>Power Capital</strong> loan application.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FFFDF5;border:1px solid #D4AF37;border-radius:8px;padding:14px;margin-bottom:16px;">
        <tr><td style="padding:4px 0;font-size:13px;"><strong>Reference Number:</strong> ${ref}</td></tr>
        <tr><td style="padding:4px 0;font-size:13px;"><strong>Loan Product:</strong> ${product} (${amountText})</td></tr>
        <tr><td style="padding:4px 0;font-size:13px;"><strong>Updated Status:</strong> <span style="color:#92400E;font-weight:800;">${currentStatus}</span></td></tr>
      </table>
      ${
        infoMessage
          ? `<div style="background-color:#FEF3C7;border-left:4px solid #D97706;padding:12px;margin-bottom:16px;font-size:13px;color:#78350F;"><strong>Officer Note / Requested Information:</strong><br/>${infoMessage}</div>`
          : ''
      }
      <p style="margin:0 0 8px;"><strong>Next Steps:</strong></p>
      <p style="margin:0;color:#374151;">${nextSteps}</p>
    `
  });
  const text = `Dear ${name},\n\nYour Power Capital loan application (${ref}) status has been updated to: ${currentStatus}.\n${
    infoMessage ? `Details: ${infoMessage}\n` : ''
  }\nNext Steps: ${nextSteps}\n\nPower Capital | WhatsApp: 0598509033 | Tel: 0200842320 | Email: powercapitalloans@gmail.com`;

  return {
    to: application?.personal?.email || '',
    subject,
    html,
    text,
    recipientType: 'Applicant'
  };
}

async function dispatchGmailSmtpEmail({
  endpointUrl,
  to,
  subject,
  html,
  text,
  eventType,
  referenceNumber,
  timeoutMs = 35000
}) {
  const cleanEndpointUrl = normalizeSmtpRelayUrl(endpointUrl);
  if (!cleanEndpointUrl) {
    throw new Error('Gmail SMTP relay URL is not configured in System & Email Config.');
  }
  const cleanRecipient = String(to || '').trim();
  if (!cleanRecipient || !cleanRecipient.includes('@')) {
    throw new Error('Valid recipient email address is missing.');
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(cleanEndpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: cleanRecipient,
        subject,
        html,
        text,
        eventType,
        referenceNumber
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
      throw new Error(responseData.error || `SMTP relay responded with HTTP ${response.status}`);
    }

    return {
      delivered: true,
      messageId: responseData.messageId || `smtp-${Date.now()}`
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new Error('SMTP relay timed out. Check your Vercel function logs and Gmail App Password.');
    }
    throw new Error(sanitizeEmailErrorMessage(err?.message || 'Network error calling Gmail SMTP relay.'));
  }
}

// ============================================================================
// 3. CUSTOM BRAND LOGO & REUSABLE UI COMPONENTS
// ============================================================================

function PowerCapitalLogo({ size = 'md' }) {
  const dimensions = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div
      className={`${dimensions} relative flex items-center justify-center rounded-xl bg-gradient-to-b from-[#161616] to-[#050505] border border-[#D4AF37]/60 shadow-[0_0_20px_rgba(212,175,55,0.28)] shrink-0 overflow-hidden`}
    >
      <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]" fill="none" xmlns="http://www.w3.org/2000/svg">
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

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [activeView, setActiveView] = useState('home');
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_products_v1');
      if (!saved) return INITIAL_PRODUCTS;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length < INITIAL_PRODUCTS.length) {
        return INITIAL_PRODUCTS;
      }
      return parsed;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [staffMembers, setStaffMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_staff_v1');
      return saved ? JSON.parse(saved) : INITIAL_STAFF;
    } catch {
      return INITIAL_STAFF;
    }
  });

  const [applications, setApplications] = useState(() => {
    try {
      const saved = localStorage.getItem('pc_apps_v1');
      return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
    } catch {
      return INITIAL_APPLICATIONS;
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

  const [cloudSyncState, setCloudSyncState] = useState({
    configured: isSupabaseConfigured(),
    status: isSupabaseConfigured() ? 'syncing' : 'offline',
    lastSyncedAt: '',
    error: ''
  });

  useEffect(() => {
    try {
      localStorage.setItem('pc_products_v1', JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_staff_v1', JSON.stringify(staffMembers));
    } catch {}
  }, [staffMembers]);

  useEffect(() => {
    try {
      localStorage.setItem('pc_apps_v1', JSON.stringify(applications));
    } catch {}
  }, [applications]);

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

  const syncApplicationsFromCloud = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setCloudSyncState(prev => ({
        ...prev,
        configured: false,
        status: 'offline',
        error: ''
      }));
      return;
    }

    setCloudSyncState(prev => ({ ...prev, configured: true, status: 'syncing', error: '' }));

    try {
      const remoteApps = await fetchSupabaseApplications();
      if (Array.isArray(remoteApps) && remoteApps.length > 0) {
        setApplications(prevLocal => {
          const mergedMap = new Map();
          prevLocal.forEach(item => {
            mergedMap.set(item.id, item);
          });
          remoteApps.forEach(remoteItem => {
            const existing = mergedMap.get(remoteItem.id);
            if (!existing) {
              mergedMap.set(remoteItem.id, remoteItem);
            } else {
              const remoteTime = new Date(remoteItem.updatedAt || remoteItem.submittedAt || 0).getTime();
              const localTime = new Date(existing.updatedAt || existing.submittedAt || 0).getTime();
              if (remoteTime >= localTime) {
                mergedMap.set(remoteItem.id, remoteItem);
              }
            }
          });
          return Array.from(mergedMap.values()).sort(
            (a, b) => new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime()
          );
        });
      }
      setCloudSyncState({
        configured: true,
        status: 'synced',
        lastSyncedAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        error: ''
      });
    } catch (err) {
      setCloudSyncState({
        configured: true,
        status: 'error',
        lastSyncedAt: '',
        error: err?.message || 'Could not reach Supabase database'
      });
    }
  }, []);

  useEffect(() => {
    syncApplicationsFromCloud();
  }, [syncApplicationsFromCloud]);

  const appendAuditLog = (actor, action, target, details) => {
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
  };

  // Interactive Loan Calculator state (Homepage)
  const [calcProductId, setCalcProductId] = useState('prod-personal');
  const [calcAmount, setCalcAmount] = useState(2000);
  const [calcMonths, setCalcMonths] = useState(3);

  const activeCalcProduct = useMemo(
    () => products.find(p => p.id === calcProductId) || products[0],
    [products, calcProductId]
  );

  const calcBreakdown = useMemo(() => {
    const amount = Number(calcAmount || 0);
    const months = Number(calcMonths || 3);
    const rate = Number(activeCalcProduct?.monthlyRate || 5.0) / 100;
    const feePct = Number(activeCalcProduct?.processingFeePercent || 1.0) / 100;
    const totalInterest = amount * rate * months;
    const processingFee = amount * feePct;
    const totalRepayment = amount + totalInterest + processingFee;
    const monthlyInstallment = months > 0 ? totalRepayment / months : totalRepayment;
    return {
      totalInterest,
      processingFee,
      totalRepayment,
      monthlyInstallment
    };
  }, [calcAmount, calcMonths, activeCalcProduct]);

  // Multi-Step Online Loan Application Wizard State
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardErrors, setWizardErrors] = useState({});
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState(null);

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
    yearsInRole: '2'
  });

  const [formLoan, setFormLoan] = useState({
    productId: 'prod-personal',
    amount: '2000',
    purpose: 'Personal / Household Support',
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
    relationship: 'Spouse / Family Member',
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

  const startApplicationWithProduct = product => {
    setFormLoan(prev => ({
      ...prev,
      productId: product.id,
      amount: String(product.minAmount),
      repaymentPeriod: String(product.minMonths || 3)
    }));
    setWizardStep(1);
    setWizardErrors({});
    setSubmittedReceipt(null);
    setActiveView('apply');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validateWizardStep = step => {
    const errs = {};
    if (step === 1) {
      if (!formPersonal.fullName.trim()) errs.fullName = 'Full legal name is required.';
      if (!formPersonal.ghanaCard.trim()) errs.ghanaCard = 'Ghana Card number is required.';
      if (!formPersonal.phone.trim()) errs.phone = 'Active phone number is required.';
      if (!formPersonal.email.trim() || !formPersonal.email.includes('@')) {
        errs.email = 'Valid email address is required for notifications.';
      }
      if (!formPersonal.town.trim()) errs.town = 'City / Town is required.';
    } else if (step === 2) {
      if (!formEmployment.employerName.trim()) errs.employerName = 'Employer or business name is required.';
      if (!formEmployment.occupation.trim()) errs.occupation = 'Occupation or role is required.';
      if (!formEmployment.monthlyIncome || Number(formEmployment.monthlyIncome) <= 0) {
        errs.monthlyIncome = 'Enter a valid net monthly income.';
      }
    } else if (step === 3) {
      const chosenProduct = products.find(p => p.id === formLoan.productId) || products[0];
      const amt = Number(formLoan.amount || 0);
      if (!amt || amt < chosenProduct.minAmount || amt > chosenProduct.maxAmount) {
        errs.amount = `Amount for ${chosenProduct.name} must be between GHS ${chosenProduct.minAmount.toLocaleString()} and GHS ${chosenProduct.maxAmount.toLocaleString()}.`;
      }
      if (formDisbursement.method === 'Mobile Money' && !formDisbursement.momoNumber.trim()) {
        errs.momoNumber = 'Enter the Mobile Money number to receive disbursement.';
      }
      if (formDisbursement.method === 'Bank Account') {
        if (!formDisbursement.bankName.trim()) errs.bankName = 'Bank name is required.';
        if (!formDisbursement.bankAccountName.trim()) errs.bankAccountName = 'Account holder name is required.';
        if (!formDisbursement.bankAccountNumber.trim()) errs.bankAccountNumber = 'Bank account number is required.';
      }
    } else if (step === 4) {
      if (!formGuarantor.fullName.trim()) errs.guarantorFullName = 'Guarantor full name is required.';
      if (!formGuarantor.phone.trim()) errs.guarantorPhone = 'Guarantor phone number is required.';
      if (!formGuarantor.ghanaCard.trim()) errs.guarantorGhanaCard = 'Guarantor Ghana Card number is required.';
      if (!formGuarantor.address.trim()) errs.guarantorAddress = 'Guarantor residential or work address is required.';
    } else if (step === 5) {
      if (!formDeclarations.accurateInfo) errs.accurateInfo = 'Please confirm your information is accurate.';
      if (!formDeclarations.termsAccepted) errs.termsAccepted = 'Please accept the Power Capital loan terms.';
      if (!formDeclarations.noGuaranteeUnderstood) {
        errs.noGuaranteeUnderstood = 'Please acknowledge the credit review policy.';
      }
    }
    setWizardErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextWizardStep = () => {
    if (validateWizardStep(wizardStep)) {
      setWizardStep(prev => Math.min(5, prev + 1));
    }
  };

  const handleSubmitLoanApplication = async () => {
    if (!validateWizardStep(5)) return;
    setIsSubmittingApp(true);

    const chosenProduct = products.find(p => p.id === formLoan.productId) || products[0];
    const requestedAmount = Number(formLoan.amount || 0);
    const randomSix = Math.floor(100000 + Math.random() * 900000);
    const referenceNumber = `PC-GH-${new Date().getFullYear()}-${randomSix}`;
    const nowIso = new Date().toISOString();

    const newApplication = {
      id: `app-${Date.now()}`,
      referenceNumber,
      submittedAt: nowIso,
      updatedAt: nowIso,
      status: 'Application Received',
      assignedOfficer: 'Abigail Engsaar',
      publicNote: 'Application received online and queued for initial verification.',
      archived: false,
      emailDeliveries: [],
      smsDeliveries: [],
      repaymentLedger: {
        amountPaid: 0,
        remainingBalance: requestedAmount,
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
        amount: requestedAmount,
        purpose: formLoan.purpose,
        repaymentPeriod: Number(formLoan.repaymentPeriod || 3),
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
          note: 'Submitted via Power Capital online application portal.'
        }
      ]
    };

    const emailLogs = [];

    // 1. Send Applicant Confirmation Email
    const applicantSpec = buildEmailMessageSpec('APPLICANT_CONFIRMATION', newApplication);
    try {
      const res = await dispatchGmailSmtpEmail({
        endpointUrl: companySettings.emailBackendUrl,
        to: applicantSpec.to,
        subject: applicantSpec.subject,
        html: applicantSpec.html,
        text: applicantSpec.text,
        eventType: 'APPLICANT_CONFIRMATION',
        referenceNumber
      });
      emailLogs.push({
        id: `em-${Date.now()}-1`,
        timestamp: new Date().toISOString(),
        eventType: 'APPLICANT_CONFIRMATION',
        recipient: applicantSpec.to,
        status: 'Sent',
        messageId: res.messageId
      });
    } catch (err) {
      emailLogs.push({
        id: `em-${Date.now()}-1`,
        timestamp: new Date().toISOString(),
        eventType: 'APPLICANT_CONFIRMATION',
        recipient: applicantSpec.to,
        status: 'Failed',
        error: err.message
      });
    }

    // 2. Send Internal Alert Email to Power Capital
    const internalSpec = buildEmailMessageSpec('INTERNAL_SUBMISSION_ALERT', newApplication, {
      internalRecipient: companySettings.internalNotificationEmail
    });
    try {
      const res = await dispatchGmailSmtpEmail({
        endpointUrl: companySettings.emailBackendUrl,
        to: internalSpec.to,
        subject: internalSpec.subject,
        html: internalSpec.html,
        text: internalSpec.text,
        eventType: 'INTERNAL_SUBMISSION_ALERT',
        referenceNumber
      });
      emailLogs.push({
        id: `em-${Date.now()}-2`,
        timestamp: new Date().toISOString(),
        eventType: 'INTERNAL_SUBMISSION_ALERT',
        recipient: internalSpec.to,
        status: 'Sent',
        messageId: res.messageId
      });
    } catch (err) {
      emailLogs.push({
        id: `em-${Date.now()}-2`,
        timestamp: new Date().toISOString(),
        eventType: 'INTERNAL_SUBMISSION_ALERT',
        recipient: internalSpec.to,
        status: 'Failed',
        error: err.message
      });
    }

    newApplication.emailDeliveries = emailLogs;

    setApplications(prev => [newApplication, ...prev]);
    appendAuditLog(
      'Applicant Portal',
      'APPLICATION_SUBMITTED',
      referenceNumber,
      `New ${chosenProduct.name} application for ${formatGHS(requestedAmount)} submitted by ${formPersonal.fullName}.`
    );

    try {
      await upsertSupabaseApplication(newApplication);
      setCloudSyncState(prev => ({
        ...prev,
        status: 'synced',
        lastSyncedAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        error: ''
      }));
    } catch (err) {
      setCloudSyncState(prev => ({
        ...prev,
        status: 'error',
        error: err?.message || 'Saved locally, but cloud sync failed.'
      }));
    }

    setSubmittedReceipt(newApplication);
    setIsSubmittingApp(false);
  };

  // Track Application Status State
  const [trackRefInput, setTrackRefInput] = useState('');
  const [trackedApplication, setTrackedApplication] = useState(null);
  const [trackError, setTrackError] = useState('');

  const handleTrackSearch = async e => {
    e?.preventDefault();
    setTrackError('');
    const query = trackRefInput.trim().toUpperCase();
    if (!query) {
      setTrackError('Please enter your application reference number (e.g., PC-GH-2026-104905).');
      setTrackedApplication(null);
      return;
    }

    let match = applications.find(a => a.referenceNumber.toUpperCase() === query);
    if (!match && isSupabaseConfigured()) {
      try {
        const remoteApps = await fetchSupabaseApplications();
        if (Array.isArray(remoteApps)) {
          match = remoteApps.find(a => a.referenceNumber.toUpperCase() === query);
        }
      } catch {}
    }

    if (!match) {
      setTrackError(`No loan application found matching "${query}". Please verify your reference number.`);
      setTrackedApplication(null);
    } else {
      setTrackedApplication(match);
    }
  };

  // Staff Portal Authentication & Admin State
  const [loggedInStaff, setLoggedInStaff] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [staffTab, setStaffTab] = useState('applications');
  const [appSearchQuery, setAppSearchQuery] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [selectedAppId, setSelectedAppId] = useState(null);

  const [statusUpdateDraft, setStatusUpdateDraft] = useState('Under Review');
  const [publicNoteDraft, setPublicNoteDraft] = useState('');
  const [internalNoteDraft, setInternalNoteDraft] = useState('');
  const [smsCustomDraft, setSmsCustomDraft] = useState('');
  const [appActionBanner, setAppActionBanner] = useState('');
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsTestStatus, setSmsTestStatus] = useState(null);
  const [emailTestStatus, setEmailTestStatus] = useState(null);

  const [paidAmountDraft, setPaidAmountDraft] = useState('0');
  const [deadlineDateDraft, setDeadlineDateDraft] = useState('');

  const [newStaffForm, setNewStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Credit Officer'
  });

  const handleStaffLogin = e => {
    e.preventDefault();
    setLoginError('');
    const found = staffMembers.find(
      s =>
        s.email.toLowerCase() === loginEmail.trim().toLowerCase() &&
        s.password === loginPassword &&
        s.active
    );
    if (!found) {
      setLoginError('Invalid staff email, password, or inactive account.');
      return;
    }
    setLoggedInStaff(found);
    setLoginPassword('');
    appendAuditLog(`${found.name} (${found.role})`, 'STAFF_LOGIN', found.email, 'Signed in to Staff Portal.');
    syncApplicationsFromCloud();
  };

  const handleDeleteStaffMember = staffToDelete => {
    if (!staffToDelete || !loggedInStaff) return;
    if (loggedInStaff.role !== 'Administrator') return;

    if (staffToDelete.id === loggedInStaff.id) {
      setAppActionBanner('You cannot delete your own currently signed-in administrator account.');
      setTimeout(() => setAppActionBanner(''), 4000);
      return;
    }

    const adminCount = staffMembers.filter(s => s.role === 'Administrator' && s.active).length;
    if (staffToDelete.role === 'Administrator' && adminCount <= 1) {
      setAppActionBanner('At least one active Administrator account must remain.');
      setTimeout(() => setAppActionBanner(''), 4000);
      return;
    }

    setStaffMembers(prev => prev.filter(s => s.id !== staffToDelete.id));
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'STAFF_DELETED',
      staffToDelete.email,
      `Removed staff account for ${staffToDelete.name} (${staffToDelete.role}).`
    );
    setAppActionBanner(`Staff member ${staffToDelete.name} removed.`);
    setTimeout(() => setAppActionBanner(''), 3500);
  };

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      if (app.archived) return false;
      if (appStatusFilter !== 'ALL' && app.status !== appStatusFilter) return false;
      if (!appSearchQuery.trim()) return true;
      const q = appSearchQuery.toLowerCase();
      return (
        app.referenceNumber.toLowerCase().includes(q) ||
        app.personal.fullName.toLowerCase().includes(q) ||
        app.personal.phone.toLowerCase().includes(q) ||
        app.loan.productName.toLowerCase().includes(q)
      );
    });
  }, [applications, appSearchQuery, appStatusFilter]);

  const selectedApplication = useMemo(
    () => applications.find(a => a.id === selectedAppId) || filteredApplications[0] || null,
    [applications, selectedAppId, filteredApplications]
  );

  useEffect(() => {
    if (selectedApplication) {
      setStatusUpdateDraft(selectedApplication.status);
      setPublicNoteDraft(selectedApplication.publicNote || '');
      setSmsCustomDraft(buildApplicantDirectMessage(selectedApplication));
      setPaidAmountDraft(String(selectedApplication.repaymentLedger?.amountPaid ?? 0));
      setDeadlineDateDraft(selectedApplication.repaymentLedger?.deadlineDate || '');
    }
  }, [selectedApplication?.id]);

  const handleUpdateApplicationStatus = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    const nowIso = new Date().toISOString();
    const prevStatus = selectedApplication.status;
    const nextStatus = statusUpdateDraft;
    const updatedNote = publicNoteDraft.trim();

    let updatedApp = {
      ...selectedApplication,
      status: nextStatus,
      publicNote: updatedNote || selectedApplication.publicNote,
      updatedAt: nowIso,
      history: [
        ...(selectedApplication.history || []),
        {
          id: `h-${Date.now()}`,
          from: prevStatus,
          to: nextStatus,
          by: `${loggedInStaff.name} (${loggedInStaff.role})`,
          at: nowIso,
          note: updatedNote || `Status updated to ${nextStatus}.`
        }
      ]
    };

    // Send Status Update Email
    const statusEmailSpec = buildEmailMessageSpec('STATUS_UPDATE', updatedApp, {
      newStatus: nextStatus,
      infoMessage: updatedNote
    });

    const newEmailLogs = [...(updatedApp.emailDeliveries || [])];
    try {
      const res = await dispatchGmailSmtpEmail({
        endpointUrl: companySettings.emailBackendUrl,
        to: statusEmailSpec.to,
        subject: statusEmailSpec.subject,
        html: statusEmailSpec.html,
        text: statusEmailSpec.text,
        eventType: 'STATUS_UPDATE',
        referenceNumber: updatedApp.referenceNumber
      });
      newEmailLogs.unshift({
        id: `em-${Date.now()}`,
        timestamp: nowIso,
        eventType: `STATUS_UPDATE (${nextStatus})`,
        recipient: statusEmailSpec.to,
        status: 'Sent',
        messageId: res.messageId
      });
    } catch (err) {
      newEmailLogs.unshift({
        id: `em-${Date.now()}`,
        timestamp: nowIso,
        eventType: `STATUS_UPDATE (${nextStatus})`,
        recipient: statusEmailSpec.to,
        status: 'Failed',
        error: err.message
      });
    }
    updatedApp.emailDeliveries = newEmailLogs;

    // Optionally send automatic SMS if enabled and configured
    if (companySettings.autoSendStatusSms && companySettings.smsGatewayUrl) {
      const smsText = buildApplicantDirectMessage(updatedApp, updatedNote);
      const newSmsLogs = [...(updatedApp.smsDeliveries || [])];
      try {
        const smsRes = await dispatchAutomaticSms({
          endpointUrl: companySettings.smsGatewayUrl,
          provider: companySettings.smsProvider,
          senderId: companySettings.smsSenderId,
          to: updatedApp.personal.phone,
          message: smsText,
          referenceNumber: updatedApp.referenceNumber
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
          to: updatedApp.personal.phone,
          status: 'Failed',
          error: err.message,
          message: smsText
        });
      }
      updatedApp.smsDeliveries = newSmsLogs;
    }

    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'STATUS_UPDATE',
      updatedApp.referenceNumber,
      `Updated status from "${prevStatus}" to "${nextStatus}".`
    );

    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}

    setAppActionBanner(`Status updated to "${nextStatus}" and applicant notified.`);
    setTimeout(() => setAppActionBanner(''), 4500);
  };

  const handleSendAutomaticSmsToApplicant = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    if (!companySettings.smsGatewayUrl) {
      setAppActionBanner('Configure your Automatic SMS Gateway URL in System & Email Config first.');
      setTimeout(() => setAppActionBanner(''), 5000);
      return;
    }

    setIsSendingSms(true);
    const nowIso = new Date().toISOString();
    const messageToSend = smsCustomDraft.trim() || buildApplicantDirectMessage(selectedApplication);
    const newSmsLogs = [...(selectedApplication.smsDeliveries || [])];

    try {
      const res = await dispatchAutomaticSms({
        endpointUrl: companySettings.smsGatewayUrl,
        provider: companySettings.smsProvider,
        senderId: companySettings.smsSenderId,
        to: selectedApplication.personal.phone,
        message: messageToSend,
        referenceNumber: selectedApplication.referenceNumber
      });
      newSmsLogs.unshift({
        id: `sms-${Date.now()}`,
        timestamp: nowIso,
        to: res.to,
        status: 'Sent',
        messageId: res.messageId,
        message: messageToSend
      });
      setAppActionBanner(`Automatic SMS sent to ${selectedApplication.personal.fullName} (${res.to}).`);
    } catch (err) {
      newSmsLogs.unshift({
        id: `sms-${Date.now()}`,
        timestamp: nowIso,
        to: selectedApplication.personal.phone,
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
      `Dispatched SMS to ${updatedApp.personal.phone}.`
    );

    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}

    setIsSendingSms(false);
    setTimeout(() => setAppActionBanner(''), 5000);
  };

  const handleAddInternalNote = async () => {
    if (!selectedApplication || !loggedInStaff || !internalNoteDraft.trim()) return;
    const nowIso = new Date().toISOString();
    const updatedApp = {
      ...selectedApplication,
      updatedAt: nowIso,
      notes: [
        {
          id: `n-${Date.now()}`,
          author: `${loggedInStaff.name} (${loggedInStaff.role})`,
          timestamp: nowIso,
          text: internalNoteDraft.trim()
        },
        ...(selectedApplication.notes || [])
      ]
    };
    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    setInternalNoteDraft('');
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'INTERNAL_NOTE',
      updatedApp.referenceNumber,
      'Added internal credit officer note.'
    );
    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}
  };

  const handleSaveRepaymentLedger = async () => {
    if (!selectedApplication || !loggedInStaff) return;
    const principal = Number(selectedApplication.loan.amount || 0);
    const paid = Math.max(0, Number(paidAmountDraft || 0));
    const remaining = Math.max(0, principal - paid);
    const fullDone = remaining === 0 && principal > 0;
    const nowIso = new Date().toISOString();

    const updatedApp = {
      ...selectedApplication,
      updatedAt: nowIso,
      repaymentLedger: {
        amountPaid: paid,
        remainingBalance: remaining,
        fullPaymentDone: fullDone,
        deadlineDate: deadlineDateDraft
      }
    };
    setApplications(prev => prev.map(a => (a.id === updatedApp.id ? updatedApp : a)));
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'REPAYMENT_LEDGER_UPDATE',
      updatedApp.referenceNumber,
      `Updated paid amount to ${formatGHS(paid)}, remaining ${formatGHS(remaining)}.`
    );
    try {
      await upsertSupabaseApplication(updatedApp);
    } catch {}
    setAppActionBanner('Repayment ledger & deadline saved.');
    setTimeout(() => setAppActionBanner(''), 3500);
  };

  const handleDeleteApplication = async appToDelete => {
    if (!appToDelete || !loggedInStaff) return;
    setApplications(prev => prev.filter(a => a.id !== appToDelete.id));
    appendAuditLog(
      `${loggedInStaff.name} (${loggedInStaff.role})`,
      'APPLICATION_DELETED',
      appToDelete.referenceNumber,
      `Deleted application record for ${appToDelete.personal.fullName}.`
    );
    try {
      await deleteSupabaseApplication(appToDelete.id);
    } catch {}
    setAppActionBanner(`Application ${appToDelete.referenceNumber} removed.`);
    setTimeout(() => setAppActionBanner(''), 3500);
  };

  const handleTestEmailRelay = async () => {
    setEmailTestStatus({ type: 'loading', text: 'Sending test email via Gmail SMTP relay...' });
    try {
      const res = await dispatchGmailSmtpEmail({
        endpointUrl: companySettings.emailBackendUrl,
        to: companySettings.internalNotificationEmail,
        subject: 'Power Capital — SMTP Relay Connection Test',
        html: buildPowerCapitalHtmlEmail({
          title: 'SMTP Connection Test',
          badgeText: 'System Test',
          bodyHtml: '<p>Your Power Capital Gmail SMTP relay is active and delivering messages properly.</p>'
        }),
        text: 'Your Power Capital Gmail SMTP relay is active and delivering messages properly.',
        eventType: 'TEST_EMAIL',
        referenceNumber: 'SYSTEM-TEST'
      });
      setEmailTestStatus({
        type: 'success',
        text: `Test email delivered successfully (Message ID: ${res.messageId}).`
      });
    } catch (err) {
      setEmailTestStatus({ type: 'error', text: err.message });
    }
  };

  const handleTestSmsGateway = async () => {
    if (!companySettings.smsGatewayUrl) {
      setSmsTestStatus({ type: 'error', text: 'Enter your Automatic SMS Gateway Webhook URL first.' });
      return;
    }
    setSmsTestStatus({ type: 'loading', text: 'Sending test SMS through gateway...' });
    try {
      const res = await dispatchAutomaticSms({
        endpointUrl: companySettings.smsGatewayUrl,
        provider: companySettings.smsProvider,
        senderId: companySettings.smsSenderId,
        to: companySettings.whatsapp || '0598509033',
        message: 'POWER CAPITAL: Automatic SMS gateway test message successful.',
        referenceNumber: 'SMS-TEST'
      });
      setSmsTestStatus({
        type: 'success',
        text: `Test SMS sent to ${res.to} (ID: ${res.messageId}).`
      });
    } catch (err) {
      setSmsTestStatus({ type: 'error', text: err.message });
    }
  };

  // ==========================================================================
  // 5. RENDER NAVIGATION & VIEWS
  // ==========================================================================

  return (
    <div className="min-h-screen bg-[#070707] text-zinc-100 font-sans selection:bg-[#D4AF37] selection:text-black">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-3 flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveView('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <PowerCapitalLogo size="md" />
            <div>
              <div className="text-lg sm:text-xl font-black tracking-wider text-white">
                POWER <span className="text-[#D4AF37]">CAPITAL</span>
              </div>
              <div className="text-[11px] italic text-[#F5D77F]/90">Building Wealth with Trust</div>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {[
              { id: 'home', label: 'Home' },
              { id: 'apply', label: 'Apply Now' },
              { id: 'track', label: 'Track Loan' },
              { id: 'staff', label: 'Staff Portal' }
            ].map(nav => (
              <button
                key={nav.id}
                onClick={() => setActiveView(nav.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeView === nav.id
                    ? 'bg-[#D4AF37] text-black shadow-[0_0_20px_rgba(212,175,55,0.35)]'
                    : 'text-zinc-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* VIEW 1: HOMEPAGE                                                     */}
      {/* ==================================================================== */}
      {activeView === 'home' && (
        <main>
          {/* Hero Section */}
          <section className="relative overflow-hidden border-b border-zinc-800/80 bg-gradient-to-b from-[#11100A] via-[#080808] to-[#070707]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/40 text-[#F5D77F] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Trusted Ghanaian Financial Solutions
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
                  Fast, Transparent Loans Built for{' '}
                  <span className="text-[#D4AF37]">Individuals &amp; Businesses</span>
                </h1>

                <p className="text-zinc-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                  Apply online in minutes, receive an instant application reference number, and track your
                  credit review from submission to disbursement.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => startApplicationWithProduct(products[0])}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#e0bd48] text-black font-extrabold text-sm sm:text-base transition-all shadow-[0_8px_28px_rgba(212,175,55,0.28)]"
                  >
                    Start Loan Application
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setActiveView('track')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-sm sm:text-base transition-all"
                  >
                    Track Application Status
                  </button>

                  <button
                    onClick={() => downloadHardcopyFormFile({ personal: {}, products })}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#14120B] hover:bg-[#1f1c11] border border-[#D4AF37]/45 text-[#F5D77F] font-bold text-sm transition-all"
                  >
                    <Download className="w-4 h-4 text-[#D4AF37]" />
                    Download Hardcopy Form
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-800/80 max-w-xl">
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-[#D4AF37]">3 Months</div>
                    <div className="text-xs text-zinc-400">Standard Fixed Tenor</div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-white">5% / mo</div>
                    <div className="text-xs text-zinc-400">Transparent Monthly Rate</div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-emerald-400">1% Fee</div>
                    <div className="text-xs text-zinc-400">One-Time Processing</div>
                  </div>
                </div>
              </div>

              {/* Hero Image & Interactive Loan Estimator */}
              <div className="lg:col-span-5 space-y-5">
                <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-zinc-900 shadow-2xl">
                  <img
                    src="/3f361259-83b1-49ec-8888-b776f685292f.jpg"
                    alt="Power Capital Ghanaian Entrepreneur"
                    className="w-full h-80 sm:h-96 object-cover object-top"
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="p-4 bg-gradient-to-r from-[#111111] to-[#1A160B] border-t border-[#D4AF37]/30 flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">
                        POWER CAPITAL — Building Wealth with Trust
                      </div>
                      <div className="text-xs text-zinc-300 mt-0.5">
                        Empowering salaried workers, traders &amp; SMEs across Ghana
                      </div>
                    </div>
                    <Award className="w-6 h-6 text-[#D4AF37] shrink-0" />
                  </div>
                </div>

                {/* Interactive Loan Estimator */}
                <div className="rounded-2xl bg-[#111111] border border-zinc-800 p-5 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                      <Calculator className="w-4 h-4" />
                      Interactive Loan Estimator
                    </div>
                    <span className="text-[11px] text-zinc-400">Instant Breakdown</span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Loan Category</label>
                      <select
                        value={calcProductId}
                        onChange={e => {
                          const prod = products.find(p => p.id === e.target.value) || products[0];
                          setCalcProductId(prod.id);
                          setCalcAmount(prod.minAmount);
                          setCalcMonths(prod.minMonths || 3);
                        }}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} (GHS {p.minAmount.toLocaleString()} – GHS {p.maxAmount.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-zinc-400">Loan Amount</span>
                        <span className="font-bold text-[#D4AF37]">{formatGHS(calcAmount)}</span>
                      </div>
                      <input
                        type="range"
                        min={activeCalcProduct?.minAmount || 500}
                        max={activeCalcProduct?.maxAmount || 10000}
                        step={100}
                        value={calcAmount}
                        onChange={e => setCalcAmount(Number(e.target.value))}
                        className="w-full accent-[#D4AF37]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 bg-zinc-950/90 border border-zinc-800/90 rounded-xl p-3.5">
                      <div>
                        <div className="text-[11px] text-zinc-400">Estimated Monthly</div>
                        <div className="text-lg font-black text-[#D4AF37]">
                          {formatGHS(calcBreakdown.monthlyInstallment)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-zinc-400">Total Repayment ({calcMonths} mo)</div>
                        <div className="text-lg font-black text-white">
                          {formatGHS(calcBreakdown.totalRepayment)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Loan Categories Grid */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#D4AF37]">
                  Tailored Credit Facilities
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                  Approved Loan Products &amp; Terms
                </h2>
              </div>
              <button
                onClick={() => openPrintableHardcopyForm({ personal: {}, products })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200"
              >
                <Printer className="w-4 h-4 text-[#D4AF37]" />
                Print Blank Hardcopy Form
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <div
                  key={product.id}
                  className="rounded-2xl bg-[#101010] border border-zinc-800 hover:border-[#D4AF37]/60 p-6 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#F5D77F] text-xs font-bold">
                        {product.minMonths} Months Tenor
                      </span>
                      <span className="text-xs text-zinc-400 font-semibold">
                        {product.monthlyRate}% / mo
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-black text-white">{product.name}</h3>
                      <p className="text-sm text-zinc-400 mt-1">{product.tagline}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800/80">
                      <div className="text-xs text-zinc-400">Available Facility Range</div>
                      <div className="text-lg font-black text-[#D4AF37] mt-0.5">
                        GHS {product.minAmount.toLocaleString()} – GHS {product.maxAmount.toLocaleString()}
                      </div>
                    </div>

                    <ul className="space-y-2">
                      {(product.features || []).map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-xs text-zinc-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => startApplicationWithProduct(product)}
                    className="mt-6 w-full py-3 rounded-xl bg-[#D4AF37] hover:bg-[#e5c14b] text-black font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    Apply for {product.name}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: MULTI-STEP ONLINE LOAN APPLICATION WIZARD                    */}
      {/* ==================================================================== */}
      {activeView === 'apply' && (
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          {submittedReceipt ? (
            <div className="rounded-2xl bg-[#101010] border border-[#D4AF37]/50 p-6 sm:p-10 space-y-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-400 font-bold">
                    Application Submitted Successfully
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    Reference: <span className="text-[#D4AF37]">{submittedReceipt.referenceNumber}</span>
                  </h1>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">
                Thank you, <strong>{submittedReceipt.personal.fullName}</strong>. Your{' '}
                <strong>{submittedReceipt.loan.productName}</strong> application for{' '}
                <strong>{formatGHS(submittedReceipt.loan.amount)}</strong> has been received and synced to our
                credit review team.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs">
                <div>
                  <span className="text-zinc-400 block">Applicant Name</span>
                  <span className="font-bold text-white">{submittedReceipt.personal.fullName}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block">Loan Facility &amp; Amount</span>
                  <span className="font-bold text-[#D4AF37]">
                    {submittedReceipt.loan.productName} — {formatGHS(submittedReceipt.loan.amount)}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-400 block">Guarantor</span>
                  <span className="font-bold text-white">
                    {submittedReceipt.guarantor?.fullName} ({submittedReceipt.guarantor?.phone})
                  </span>
                </div>
                <div>
                  <span className="text-zinc-400 block">Current Status</span>
                  <span className="font-bold text-emerald-400">{submittedReceipt.status}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => {
                    setTrackRefInput(submittedReceipt.referenceNumber);
                    setTrackedApplication(submittedReceipt);
                    setActiveView('track');
                  }}
                  className="px-5 py-3 rounded-xl bg-[#D4AF37] text-black font-extrabold text-sm"
                >
                  Track This Application
                </button>
                <button
                  onClick={() =>
                    downloadHardcopyFormFile({
                      personal: submittedReceipt.personal,
                      products,
                      referenceNumber: submittedReceipt.referenceNumber
                    })
                  }
                  className="px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-bold text-sm inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  Download Hardcopy Form
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                    Online Loan Application
                  </div>
                  <h1 className="text-2xl font-black text-white mt-0.5">
                    Step {wizardStep} of 5 —{' '}
                    {wizardStep === 1
                      ? 'Personal Information'
                      : wizardStep === 2
                      ? 'Employment & Income'
                      : wizardStep === 3
                      ? 'Loan & Disbursement'
                      : wizardStep === 4
                      ? 'Guarantor Details'
                      : 'Review & Declaration'}
                  </h1>
                </div>
                <button
                  onClick={() => downloadHardcopyFormFile({ personal: formPersonal, products })}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-950 border border-[#D4AF37]/40 text-xs font-bold text-[#F5D77F]"
                >
                  <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Prefer Paper? Download Form
                </button>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map(stepNum => (
                  <div
                    key={stepNum}
                    className={`h-2 rounded-full transition-all ${
                      stepNum <= wizardStep ? 'bg-[#D4AF37]' : 'bg-zinc-800'
                    }`}
                  />
                ))}
              </div>

              {/* STEP 1: PERSONAL */}
              {wizardStep === 1 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Full Legal Name *</label>
                    <input
                      type="text"
                      value={formPersonal.fullName}
                      onChange={e => setFormPersonal({ ...formPersonal, fullName: e.target.value })}
                      placeholder="e.g., Kwabena Mensah"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.fullName && (
                      <p className="text-xs text-red-400 mt-1">{wizardErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Ghana Card Number *</label>
                    <input
                      type="text"
                      value={formPersonal.ghanaCard}
                      onChange={e => setFormPersonal({ ...formPersonal, ghanaCard: e.target.value })}
                      placeholder="GHA-XXXXXXXXX-X"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.ghanaCard && (
                      <p className="text-xs text-red-400 mt-1">{wizardErrors.ghanaCard}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Active Phone Number *</label>
                    <input
                      type="tel"
                      value={formPersonal.phone}
                      onChange={e => setFormPersonal({ ...formPersonal, phone: e.target.value })}
                      placeholder="024XXXXXXX"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.phone && <p className="text-xs text-red-400 mt-1">{wizardErrors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">WhatsApp Number</label>
                    <input
                      type="tel"
                      value={formPersonal.whatsapp}
                      onChange={e => setFormPersonal({ ...formPersonal, whatsapp: e.target.value })}
                      placeholder="059XXXXXXX"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={formPersonal.email}
                      onChange={e => setFormPersonal({ ...formPersonal, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.email && <p className="text-xs text-red-400 mt-1">{wizardErrors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      value={formPersonal.dob}
                      onChange={e => setFormPersonal({ ...formPersonal, dob: e.target.value })}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Region</label>
                    <select
                      value={formPersonal.region}
                      onChange={e => setFormPersonal({ ...formPersonal, region: e.target.value })}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    >
                      {GHANA_REGIONS.map(reg => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">City / Town *</label>
                    <input
                      type="text"
                      value={formPersonal.town}
                      onChange={e => setFormPersonal({ ...formPersonal, town: e.target.value })}
                      placeholder="e.g., Accra, Kumasi, Bolgatanga"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.town && <p className="text-xs text-red-400 mt-1">{wizardErrors.town}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-400 mb-1">Residential Address / Landmark</label>
                    <input
                      type="text"
                      value={formPersonal.address}
                      onChange={e => setFormPersonal({ ...formPersonal, address: e.target.value })}
                      placeholder="House number, street name, or digital address"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: EMPLOYMENT */}
              {wizardStep === 2 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Employment Status</label>
                    <select
                      value={formEmployment.status}
                      onChange={e => setFormEmployment({ ...formEmployment, status: e.target.value })}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    >
                      <option value="Salaried Employee">Salaried Employee</option>
                      <option value="Business owner">Business Owner / Trader</option>
                      <option value="Self-Employed">Self-Employed Professional</option>
                      <option value="Civil / Public Servant">Civil / Public Servant</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Employer / Business Name *</label>
                    <input
                      type="text"
                      value={formEmployment.employerName}
                      onChange={e => setFormEmployment({ ...formEmployment, employerName: e.target.value })}
                      placeholder="Company or Enterprise Name"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.employerName && (
                      <p className="text-xs text-red-400 mt-1">{wizardErrors.employerName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Occupation / Role *</label>
                    <input
                      type="text"
                      value={formEmployment.occupation}
                      onChange={e => setFormEmployment({ ...formEmployment, occupation: e.target.value })}
                      placeholder="e.g., Teacher, Merchant, Nurse"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.occupation && (
                      <p className="text-xs text-red-400 mt-1">{wizardErrors.occupation}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Net Monthly Income (GHS) *</label>
                    <input
                      type="number"
                      value={formEmployment.monthlyIncome}
                      onChange={e => setFormEmployment({ ...formEmployment, monthlyIncome: e.target.value })}
                      placeholder="e.g., 4500"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    {wizardErrors.monthlyIncome && (
                      <p className="text-xs text-red-400 mt-1">{wizardErrors.monthlyIncome}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Monthly Expenses (GHS)</label>
                    <input
                      type="number"
                      value={formEmployment.monthlyExpenses}
                      onChange={e => setFormEmployment({ ...formEmployment, monthlyExpenses: e.target.value })}
                      placeholder="e.g., 1500"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Years in Role / Business</label>
                    <input
                      type="text"
                      value={formEmployment.yearsInRole}
                      onChange={e => setFormEmployment({ ...formEmployment, yearsInRole: e.target.value })}
                      placeholder="e.g., 3"
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: LOAN & DISBURSEMENT */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Loan Product *</label>
                      <select
                        value={formLoan.productId}
                        onChange={e => {
                          const prod = products.find(p => p.id === e.target.value) || products[0];
                          setFormLoan({
                            ...formLoan,
                            productId: prod.id,
                            amount: String(prod.minAmount),
                            repaymentPeriod: String(prod.minMonths || 3)
                          });
                        }}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} (GHS {p.minAmount.toLocaleString()} – GHS {p.maxAmount.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Requested Amount (GHS) *</label>
                      <input
                        type="number"
                        value={formLoan.amount}
                        onChange={e => setFormLoan({ ...formLoan, amount: e.target.value })}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                      {wizardErrors.amount && <p className="text-xs text-red-400 mt-1">{wizardErrors.amount}</p>}
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Loan Purpose</label>
                      <input
                        type="text"
                        value={formLoan.purpose}
                        onChange={e => setFormLoan({ ...formLoan, purpose: e.target.value })}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Disbursement Method</label>
                      <select
                        value={formDisbursement.method}
                        onChange={e => setFormDisbursement({ ...formDisbursement, method: e.target.value })}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      >
                        <option value="Mobile Money">Mobile Money</option>
                        <option value="Bank Account">Bank Account</option>
                      </select>
                    </div>
                  </div>

                  {formDisbursement.method === 'Mobile Money' ? (
                    <div className="grid sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Mobile Money Network</label>
                        <select
                          value={formDisbursement.momoNetwork}
                          onChange={e =>
                            setFormDisbursement({ ...formDisbursement, momoNetwork: e.target.value })
                          }
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                        >
                          <option value="MTN Mobile Money">MTN Mobile Money</option>
                          <option value="Telecel Cash">Telecel Cash</option>
                          <option value="AT Money">AT Money</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Registered MoMo Number *</label>
                        <input
                          type="tel"
                          value={formDisbursement.momoNumber}
                          onChange={e =>
                            setFormDisbursement({ ...formDisbursement, momoNumber: e.target.value })
                          }
                          placeholder="024XXXXXXX"
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                        />
                        {wizardErrors.momoNumber && (
                          <p className="text-xs text-red-400 mt-1">{wizardErrors.momoNumber}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-3 gap-4 pt-2">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Bank Name *</label>
                        <input
                          type="text"
                          value={formDisbursement.bankName}
                          onChange={e => setFormDisbursement({ ...formDisbursement, bankName: e.target.value })}
                          placeholder="e.g., GCB Bank"
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                        />
                        {wizardErrors.bankName && (
                          <p className="text-xs text-red-400 mt-1">{wizardErrors.bankName}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Account Name *</label>
                        <input
                          type="text"
                          value={formDisbursement.bankAccountName}
                          onChange={e =>
                            setFormDisbursement({ ...formDisbursement, bankAccountName: e.target.value })
                          }
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                        />
                        {wizardErrors.bankAccountName && (
                          <p className="text-xs text-red-400 mt-1">{wizardErrors.bankAccountName}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Account Number *</label>
                        <input
                          type="text"
                          value={formDisbursement.bankAccountNumber}
                          onChange={e =>
                            setFormDisbursement({ ...formDisbursement, bankAccountNumber: e.target.value })
                          }
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                        />
                        {wizardErrors.bankAccountNumber && (
                          <p className="text-xs text-red-400 mt-1">{wizardErrors.bankAccountNumber}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: GUARANTOR DETAILS */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/35 text-xs text-[#F5D77F]">
                    Every Power Capital loan requires a verifiable guarantor with a valid Ghana Card and active
                    phone number.
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Guarantor Full Name *</label>
                      <input
                        type="text"
                        value={formGuarantor.fullName}
                        onChange={e => setFormGuarantor({ ...formGuarantor, fullName: e.target.value })}
                        placeholder="Full legal name of guarantor"
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                      {wizardErrors.guarantorFullName && (
                        <p className="text-xs text-red-400 mt-1">{wizardErrors.guarantorFullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Relationship to Applicant</label>
                      <select
                        value={formGuarantor.relationship}
                        onChange={e => setFormGuarantor({ ...formGuarantor, relationship: e.target.value })}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      >
                        <option value="Spouse / Family Member">Spouse / Family Member</option>
                        <option value="Colleague / Employer">Colleague / Employer</option>
                        <option value="Business Partner">Business Partner</option>
                        <option value="Community / Religious Leader">Community / Religious Leader</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Guarantor Phone Number *</label>
                      <input
                        type="tel"
                        value={formGuarantor.phone}
                        onChange={e => setFormGuarantor({ ...formGuarantor, phone: e.target.value })}
                        placeholder="024XXXXXXX"
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                      {wizardErrors.guarantorPhone && (
                        <p className="text-xs text-red-400 mt-1">{wizardErrors.guarantorPhone}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Guarantor Ghana Card No. *</label>
                      <input
                        type="text"
                        value={formGuarantor.ghanaCard}
                        onChange={e => setFormGuarantor({ ...formGuarantor, ghanaCard: e.target.value })}
                        placeholder="GHA-XXXXXXXXX-X"
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                      {wizardErrors.guarantorGhanaCard && (
                        <p className="text-xs text-red-400 mt-1">{wizardErrors.guarantorGhanaCard}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Guarantor Occupation</label>
                      <input
                        type="text"
                        value={formGuarantor.occupation}
                        onChange={e => setFormGuarantor({ ...formGuarantor, occupation: e.target.value })}
                        placeholder="Occupation or employer"
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Guarantor Address *</label>
                      <input
                        type="text"
                        value={formGuarantor.address}
                        onChange={e => setFormGuarantor({ ...formGuarantor, address: e.target.value })}
                        placeholder="Residential or workplace address"
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                      />
                      {wizardErrors.guarantorAddress && (
                        <p className="text-xs text-red-400 mt-1">{wizardErrors.guarantorAddress}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: REVIEW & DECLARATIONS */}
              {wizardStep === 5 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-xs">
                    <div>
                      <span className="text-zinc-400 block">Applicant</span>
                      <span className="font-bold text-white">
                        {formPersonal.fullName} ({formPersonal.phone})
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400 block">Requested Loan</span>
                      <span className="font-bold text-[#D4AF37]">
                        {(products.find(p => p.id === formLoan.productId) || products[0]).name} —{' '}
                        {formatGHS(formLoan.amount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400 block">Disbursement</span>
                      <span className="font-bold text-white">
                        {formDisbursement.method === 'Mobile Money'
                          ? `${formDisbursement.momoNetwork} (${formDisbursement.momoNumber})`
                          : `${formDisbursement.bankName} — ${formDisbursement.bankAccountNumber}`}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400 block">Guarantor</span>
                      <span className="font-bold text-white">
                        {formGuarantor.fullName} ({formGuarantor.phone})
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formDeclarations.accurateInfo}
                        onChange={e =>
                          setFormDeclarations({ ...formDeclarations, accurateInfo: e.target.checked })
                        }
                        className="mt-0.5 accent-[#D4AF37]"
                      />
                      <span className="text-zinc-300">
                        I confirm that all personal, employment, and guarantor information provided is true and
                        accurate.
                      </span>
                    </label>
                    {wizardErrors.accurateInfo && (
                      <p className="text-red-400">{wizardErrors.accurateInfo}</p>
                    )}

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formDeclarations.termsAccepted}
                        onChange={e =>
                          setFormDeclarations({ ...formDeclarations, termsAccepted: e.target.checked })
                        }
                        className="mt-0.5 accent-[#D4AF37]"
                      />
                      <span className="text-zinc-300">
                        I accept Power Capital’s 3-month repayment terms, 5% monthly interest rate, and 1%
                        processing fee.
                      </span>
                    </label>
                    {wizardErrors.termsAccepted && (
                      <p className="text-red-400">{wizardErrors.termsAccepted}</p>
                    )}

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
                      <span className="text-zinc-300">
                        I understand that submitting this application initiates a credit review and does not
                        automatically guarantee loan approval.
                      </span>
                    </label>
                    {wizardErrors.noGuaranteeUnderstood && (
                      <p className="text-red-400">{wizardErrors.noGuaranteeUnderstood}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Wizard Footer Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                <button
                  onClick={() => setWizardStep(prev => Math.max(1, prev - 1))}
                  disabled={wizardStep === 1}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-zinc-200 disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </button>

                {wizardStep < 5 ? (
                  <button
                    onClick={handleNextWizardStep}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D4AF37] text-black font-extrabold text-sm"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitLoanApplication}
                    disabled={isSubmittingApp}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm disabled:opacity-60"
                  >
                    {isSubmittingApp ? 'Submitting Application...' : 'Submit Loan Application'}
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 3: TRACK APPLICATION STATUS                                     */}
      {/* ==================================================================== */}
      {activeView === 'track' && (
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 sm:p-8 space-y-5">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                Applicant Status Portal
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Track Your Loan Application
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Enter your official Power Capital reference number (e.g., <strong>PC-GH-2026-104905</strong>)
                to view real-time progress.
              </p>
            </div>

            <form onSubmit={handleTrackSearch} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={trackRefInput}
                onChange={e => setTrackRefInput(e.target.value)}
                placeholder="PC-GH-2026-XXXXXX"
                className="flex-1 rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm text-white uppercase tracking-wider focus:border-[#D4AF37] outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#D4AF37] text-black font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                Check Status
              </button>
            </form>

            {trackError && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {trackError}
              </div>
            )}
          </div>

          {trackedApplication && (
            <div className="rounded-2xl bg-[#101010] border border-[#D4AF37]/40 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <div className="text-xs text-zinc-400">Reference Number</div>
                  <div className="text-xl font-black text-[#D4AF37]">
                    {trackedApplication.referenceNumber}
                  </div>
                </div>
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold ${getStatusBadgeClass(
                    trackedApplication.status
                  )}`}
                >
                  {trackedApplication.status}
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <span className="text-zinc-400 block">Applicant</span>
                  <span className="font-bold text-white text-sm mt-0.5 block">
                    {trackedApplication.personal.fullName}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <span className="text-zinc-400 block">Facility &amp; Amount</span>
                  <span className="font-bold text-white text-sm mt-0.5 block">
                    {trackedApplication.loan.productName} ({formatGHS(trackedApplication.loan.amount)})
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <span className="text-zinc-400 block">Submitted Date</span>
                  <span className="font-bold text-white text-sm mt-0.5 block">
                    {formatSubmissionDate(trackedApplication.submittedAt)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#FFFDF5]/5 border border-[#D4AF37]/30 space-y-1.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                  Current Guidance &amp; Next Steps
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  {getStatusNextSteps(trackedApplication.status, trackedApplication.publicNote)}
                </p>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 4: STAFF PORTAL                                                 */}
      {/* ==================================================================== */}
      {activeView === 'staff' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {!loggedInStaff ? (
            <div className="max-w-md mx-auto my-8 rounded-2xl bg-[#101010] border border-zinc-800 p-7 space-y-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-white">Staff &amp; Credit Portal</h1>
                  <p className="text-xs text-zinc-400">Authorized Power Capital Personnel Only</p>
                </div>
              </div>

              <form onSubmit={handleStaffLogin} className="space-y-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Staff Email Address</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="name@powercapital.com.gh"
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 pr-10 text-sm text-white focus:border-[#D4AF37] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(prev => !prev)}
                      className="absolute right-3 top-2.5 text-zinc-400 hover:text-white"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#D4AF37] hover:bg-[#e5c14b] text-black font-extrabold text-sm transition-all"
                >
                  Sign In to Staff Portal
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Staff Top Bar */}
              <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-[#D4AF37] font-bold">
                    {loggedInStaff.role} &bull; {loggedInStaff.email}
                  </div>
                  <h1 className="text-xl font-black text-white">Welcome, {loggedInStaff.name}</h1>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={syncApplicationsFromCloud}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                      cloudSyncState.status === 'synced'
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                        : cloudSyncState.status === 'error'
                        ? 'bg-red-500/10 border-red-500/40 text-red-300'
                        : 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {cloudSyncState.status === 'synced' ? (
                      <Cloud className="w-4 h-4" />
                    ) : (
                      <CloudOff className="w-4 h-4" />
                    )}
                    {cloudSyncState.status === 'synced'
                      ? `Cloud Synced (${cloudSyncState.lastSyncedAt || 'Live'})`
                      : cloudSyncState.status === 'syncing'
                      ? 'Syncing Cloud...'
                      : 'Retry Cloud Sync'}
                  </button>

                  <button
                    onClick={() => setLoggedInStaff(null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              {cloudSyncState.status === 'error' && cloudSyncState.error && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Cloud Sync Notice: {cloudSyncState.error}</span>
                </div>
              )}

              {appActionBanner && (
                <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-bold text-emerald-200">
                  {appActionBanner}
                </div>
              )}

              {/* Staff Navigation Tabs */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'applications', label: 'Loan Applications', icon: LayoutDashboard },
                  { id: 'staff-roles', label: 'Staff & Roles', icon: Users },
                  { id: 'settings', label: 'System & Email Config', icon: Settings },
                  { id: 'audit', label: 'Audit Logs', icon: History }
                ].map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setStaffTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                        staffTab === tab.id
                          ? 'bg-[#D4AF37] text-black'
                          : 'bg-[#101010] border border-zinc-800 text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: LOAN APPLICATIONS */}
              {staffTab === 'applications' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  {/* Left Queue */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-4 space-y-3">
                      <input
                        type="text"
                        value={appSearchQuery}
                        onChange={e => setAppSearchQuery(e.target.value)}
                        placeholder="Search name, phone, ref..."
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2 text-xs text-white focus:border-[#D4AF37] outline-none"
                      />
                      <select
                        value={appStatusFilter}
                        onChange={e => setAppStatusFilter(e.target.value)}
                        className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2 text-xs text-white focus:border-[#D4AF37] outline-none"
                      >
                        <option value="ALL">All Statuses ({applications.length})</option>
                        {REQUIRED_APPLICATION_STATUSES.map(st => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
                      {filteredApplications.map(app => (
                        <button
                          key={app.id}
                          onClick={() => setSelectedAppId(app.id)}
                          className={`w-full text-left rounded-2xl p-4 border transition-all ${
                            selectedApplication?.id === app.id
                              ? 'bg-[#17150D] border-[#D4AF37]'
                              : 'bg-[#101010] border-zinc-800 hover:border-zinc-700'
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
                          <div className="font-bold text-sm text-white mt-1.5">{app.personal.fullName}</div>
                          <div className="text-xs text-zinc-400 mt-0.5">
                            {app.loan.productName} &bull; {formatGHS(app.loan.amount)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right Detail Inspector */}
                  <div className="lg:col-span-8">
                    {selectedApplication ? (
                      <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-6">
                        {/* Header & One-Click WhatsApp / SMS / Hardcopy Actions */}
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-5">
                          <div>
                            <div className="text-xs font-extrabold text-[#D4AF37]">
                              {selectedApplication.referenceNumber} &bull; Submitted{' '}
                              {formatSubmissionDate(selectedApplication.submittedAt)}
                            </div>
                            <h2 className="text-2xl font-black text-white mt-1">
                              {selectedApplication.personal.fullName}
                            </h2>
                            <div className="text-xs text-zinc-400 mt-1">
                              Phone: {selectedApplication.personal.phone} &bull; Email:{' '}
                              {selectedApplication.personal.email}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`https://wa.me/${formatGhanaPhoneForMessaging(
                                selectedApplication.personal.whatsapp || selectedApplication.personal.phone
                              )}?text=${encodeURIComponent(
                                buildApplicantDirectMessage(selectedApplication)
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>

                            <button
                              onClick={handleSendAutomaticSmsToApplicant}
                              disabled={isSendingSms}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold disabled:opacity-50"
                            >
                              <Send className="w-3.5 h-3.5" />
                              {isSendingSms ? 'Sending SMS...' : 'Send Auto SMS'}
                            </button>

                            <button
                              onClick={() =>
                                openPrintableHardcopyForm({
                                  personal: selectedApplication.personal,
                                  products,
                                  referenceNumber: selectedApplication.referenceNumber
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200"
                            >
                              <Printer className="w-3.5 h-3.5 text-[#D4AF37]" />
                              Print Form
                            </button>
                          </div>
                        </div>

                        {/* 5-Section Structured Summary */}
                        <div className="grid sm:grid-cols-2 gap-4 text-xs">
                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                            <div className="font-extrabold text-[#D4AF37] uppercase">
                              1. Applicant &amp; ID Details
                            </div>
                            <div>
                              <strong>Ghana Card:</strong> {selectedApplication.personal.ghanaCard}
                            </div>
                            <div>
                              <strong>Location:</strong> {selectedApplication.personal.town},{' '}
                              {selectedApplication.personal.region}
                            </div>
                            <div>
                              <strong>Address:</strong> {selectedApplication.personal.address || 'N/A'}
                            </div>
                          </div>

                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                            <div className="font-extrabold text-[#D4AF37] uppercase">
                              2. Employment &amp; Income
                            </div>
                            <div>
                              <strong>Status:</strong> {selectedApplication.employment.status}
                            </div>
                            <div>
                              <strong>Employer:</strong> {selectedApplication.employment.employerName}
                            </div>
                            <div>
                              <strong>Monthly Income:</strong>{' '}
                              {formatGHS(selectedApplication.employment.monthlyIncome)}
                            </div>
                          </div>

                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                            <div className="font-extrabold text-[#D4AF37] uppercase">
                              3. Facility &amp; Disbursement
                            </div>
                            <div>
                              <strong>Facility:</strong> {selectedApplication.loan.productName} —{' '}
                              <span className="text-[#D4AF37] font-bold">
                                {formatGHS(selectedApplication.loan.amount)}
                              </span>
                            </div>
                            <div>
                              <strong>Tenor:</strong> {selectedApplication.loan.repaymentPeriod} Months
                            </div>
                            <div>
                              <strong>Payout:</strong>{' '}
                              {selectedApplication.disbursement.method === 'Mobile Money'
                                ? `${selectedApplication.disbursement.momoNetwork} (${selectedApplication.disbursement.momoNumber})`
                                : `${selectedApplication.disbursement.bankName} — ${selectedApplication.disbursement.bankAccountNumber}`}
                            </div>
                          </div>

                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                            <div className="font-extrabold text-[#D4AF37] uppercase">
                              4. Guarantor Details
                            </div>
                            <div>
                              <strong>Name:</strong> {selectedApplication.guarantor?.fullName || 'N/A'} (
                              {selectedApplication.guarantor?.relationship || 'N/A'})
                            </div>
                            <div>
                              <strong>Phone:</strong> {selectedApplication.guarantor?.phone || 'N/A'}
                            </div>
                            <div>
                              <strong>Ghana Card:</strong> {selectedApplication.guarantor?.ghanaCard || 'N/A'}
                            </div>
                            <div>
                              <strong>Address:</strong> {selectedApplication.guarantor?.address || 'N/A'}
                            </div>
                          </div>
                        </div>

                        {/* Status Update & Automatic SMS Composer */}
                        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                            Workflow Status &amp; Applicant Notification
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Application Status
                              </label>
                              <select
                                value={statusUpdateDraft}
                                onChange={e => setStatusUpdateDraft(e.target.value)}
                                className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                              >
                                {REQUIRED_APPLICATION_STATUSES.map(st => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Public Note / Requested Info
                              </label>
                              <input
                                type="text"
                                value={publicNoteDraft}
                                onChange={e => setPublicNoteDraft(e.target.value)}
                                placeholder="Visible to applicant in email & tracker..."
                                className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                              />
                            </div>
                          </div>

                          <button
                            onClick={handleUpdateApplicationStatus}
                            className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-black font-extrabold text-xs"
                          >
                            Save Status &amp; Email Applicant
                          </button>

                          {/* Direct Automatic SMS Message Box */}
                          <div className="pt-3 border-t border-zinc-800 space-y-2">
                            <label className="block text-[11px] text-zinc-400">
                              Direct SMS Message Text (Sent via Automatic SMS Gateway)
                            </label>
                            <textarea
                              rows={3}
                              value={smsCustomDraft}
                              onChange={e => setSmsCustomDraft(e.target.value)}
                              className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] text-zinc-500">
                                Gateway:{' '}
                                {companySettings.smsGatewayUrl
                                  ? 'Configured'
                                  : 'Not set (configure in System & Email Config)'}
                              </span>
                              <button
                                onClick={handleSendAutomaticSmsToApplicant}
                                disabled={isSendingSms}
                                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs disabled:opacity-50"
                              >
                                {isSendingSms ? 'Dispatching...' : 'Send Automatic SMS Now'}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Repayment & Deadline Tracker */}
                        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
                              Applicant Payment &amp; Deadline Tracker
                            </div>
                            <span
                              className={`text-xs font-bold ${
                                selectedApplication.repaymentLedger?.fullPaymentDone
                                  ? 'text-emerald-400'
                                  : 'text-amber-300'
                              }`}
                            >
                              {selectedApplication.repaymentLedger?.fullPaymentDone
                                ? 'Full Payment Done'
                                : `Remaining: ${formatGHS(
                                    selectedApplication.repaymentLedger?.remainingBalance ??
                                      selectedApplication.loan.amount
                                  )}`}
                            </span>
                          </div>

                          <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Amount Paid (GHS)
                              </label>
                              <input
                                type="number"
                                value={paidAmountDraft}
                                onChange={e => setPaidAmountDraft(e.target.value)}
                                className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Repayment Deadline
                              </label>
                              <input
                                type="date"
                                value={deadlineDateDraft}
                                onChange={e => setDeadlineDateDraft(e.target.value)}
                                className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                              />
                            </div>
                            <div className="flex items-end">
                              <button
                                onClick={handleSaveRepaymentLedger}
                                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                              >
                                Save Ledger
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Internal Officer Notes & Delivery Logs */}
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="text-xs font-extrabold uppercase text-zinc-300">
                              Internal Credit Notes
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={internalNoteDraft}
                                onChange={e => setInternalNoteDraft(e.target.value)}
                                placeholder="Add private officer note..."
                                className="flex-1 rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs text-white"
                              />
                              <button
                                onClick={handleAddInternalNote}
                                className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                              >
                                Add
                              </button>
                            </div>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {(selectedApplication.notes || []).map(n => (
                                <div
                                  key={n.id}
                                  className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs"
                                >
                                  <div className="text-[10px] text-[#D4AF37] font-bold">{n.author}</div>
                                  <div className="text-zinc-200 mt-0.5">{n.text}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="text-xs font-extrabold uppercase text-zinc-300">
                              Automatic SMS &amp; Email Delivery Log
                            </div>
                            <div className="space-y-2 max-h-48 overflow-y-auto text-[11px]">
                              {(selectedApplication.smsDeliveries || []).map(sms => (
                                <div
                                  key={sms.id}
                                  className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-sky-400">SMS → {sms.to}</span>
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
                                    <span className="font-bold text-amber-300">
                                      Email ({em.eventType})
                                    </span>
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
                        </div>

                        {loggedInStaff.role === 'Administrator' && (
                          <div className="pt-2 flex justify-end">
                            <button
                              onClick={() => handleDeleteApplication(selectedApplication)}
                              className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-bold text-red-300"
                            >
                              Delete Application Record
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-12 text-center text-sm text-zinc-400">
                        Select an application on the left to inspect details.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: STAFF & ROLES */}
              {staffTab === 'staff-roles' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                    <h2 className="text-lg font-black text-white">Active Staff Accounts</h2>
                    <div className="space-y-2.5">
                      {staffMembers.map(st => (
                        <div
                          key={st.id}
                          className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-bold text-sm text-white">
                              {st.name}
                              {st.id === loggedInStaff.id && (
                                <span className="ml-2 text-[10px] text-emerald-400 font-semibold">(You)</span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-400">{st.email}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full bg-[#D4AF37]/15 text-[#F5D77F] text-xs font-bold">
                              {st.role}
                            </span>
                            {loggedInStaff.role === 'Administrator' && st.id !== loggedInStaff.id && (
                              <button
                                onClick={() => handleDeleteStaffMember(st)}
                                title={`Delete ${st.name}`}
                                className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {loggedInStaff.role === 'Administrator' && (
                    <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                      <h2 className="text-lg font-black text-white">Add Staff Member</h2>
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={newStaffForm.name}
                          onChange={e => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs text-white"
                        />
                        <input
                          type="email"
                          placeholder="Email Address"
                          value={newStaffForm.email}
                          onChange={e => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Initial Password"
                          value={newStaffForm.password}
                          onChange={e => setNewStaffForm({ ...newStaffForm, password: e.target.value })}
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs text-white"
                        />
                        <select
                          value={newStaffForm.role}
                          onChange={e => setNewStaffForm({ ...newStaffForm, role: e.target.value })}
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-xs text-white"
                        >
                          <option value="Credit Officer">Credit Officer</option>
                          <option value="Administrator">Administrator</option>
                        </select>
                        <button
                          onClick={() => {
                            if (!newStaffForm.name || !newStaffForm.email || !newStaffForm.password) return;
                            setStaffMembers(prev => [
                              ...prev,
                              { id: `st-${Date.now()}`, ...newStaffForm, active: true }
                            ]);
                            appendAuditLog(
                              `${loggedInStaff.name} (${loggedInStaff.role})`,
                              'STAFF_ADDED',
                              newStaffForm.email,
                              `Added staff account for ${newStaffForm.name} (${newStaffForm.role}).`
                            );
                            setAppActionBanner(`Staff account created for ${newStaffForm.name}.`);
                            setTimeout(() => setAppActionBanner(''), 3500);
                            setNewStaffForm({ name: '', email: '', password: '', role: 'Credit Officer' });
                          }}
                          className="w-full py-2.5 rounded-xl bg-[#D4AF37] text-black font-extrabold text-xs"
                        >
                          Create Staff Account
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: SYSTEM, EMAIL & AUTOMATIC SMS GATEWAY CONFIG */}
              {staffTab === 'settings' && (
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Email Relay Config */}
                  <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-black text-white">
                      <Mail className="w-4 h-4 text-[#D4AF37]" />
                      Gmail SMTP Email Relay Configuration
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-zinc-400 mb-1">SMTP Relay Endpoint URL</label>
                        <input
                          type="url"
                          value={companySettings.emailBackendUrl}
                          onChange={e =>
                            setCompanySettings({ ...companySettings, emailBackendUrl: e.target.value })
                          }
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 mb-1">Internal Staff Alert Email</label>
                        <input
                          type="email"
                          value={companySettings.internalNotificationEmail}
                          onChange={e =>
                            setCompanySettings({
                              ...companySettings,
                              internalNotificationEmail: e.target.value
                            })
                          }
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                        />
                      </div>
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
                      <Phone className="w-4 h-4 text-sky-400" />
                      Automatic SMS Gateway Configuration
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-zinc-400 mb-1">SMS Provider</label>
                        <select
                          value={companySettings.smsProvider}
                          onChange={e =>
                            setCompanySettings({ ...companySettings, smsProvider: e.target.value })
                          }
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                        >
                          <option value="custom-webhook">Vercel / Serverless SMS Webhook</option>
                          <option value="arkesel">Arkesel Ghana SMS API Relay</option>
                          <option value="hubtel">Hubtel Ghana SMS API Relay</option>
                          <option value="twilio">Twilio SMS Relay</option>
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
                            setCompanySettings({ ...companySettings, smsGatewayUrl: e.target.value })
                          }
                          placeholder="https://your-sms-relay.vercel.app/api/send-sms"
                          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-zinc-400 mb-1">Sender ID (Max 11 chars)</label>
                          <input
                            type="text"
                            maxLength={11}
                            value={companySettings.smsSenderId}
                            onChange={e =>
                              setCompanySettings({ ...companySettings, smsSenderId: e.target.value })
                            }
                            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <div className="flex items-end pb-2">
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
                            <span>Auto-SMS on Status Change</span>
                          </label>
                        </div>
                      </div>

                      <button
                        onClick={handleTestSmsGateway}
                        className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs"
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
                </div>
              )}

              {/* TAB 4: AUDIT LOGS */}
              {staffTab === 'audit' && (
                <div className="rounded-2xl bg-[#101010] border border-zinc-800 p-6 space-y-3">
                  <h2 className="text-lg font-black text-white">System &amp; Staff Audit Trail</h2>
                  <div className="space-y-2 max-h-[520px] overflow-y-auto text-xs">
                    {auditLogs.map(log => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-bold text-[#D4AF37]">{log.action}</span> &bull;{' '}
                          <span className="text-white font-semibold">{log.target}</span>
                          <div className="text-zinc-400 mt-0.5">{log.details}</div>
                        </div>
                        <div className="text-right text-[11px] text-zinc-500">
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
        </main>
      )}

      {/* Footer */}
      <footer className="mt-16 border-t border-zinc-800/80 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2.5">
            <PowerCapitalLogo size="sm" />
            <div>
              <span className="font-black text-white">POWER CAPITAL</span> — Building Wealth with Trust
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>Tel: 0200842320</span>
            <span>WhatsApp: 0598509033</span>
            <span>Email: powercapitalloans@gmail.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
