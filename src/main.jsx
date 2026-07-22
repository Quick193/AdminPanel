import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  Banknote,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Download,
  Edit3,
  Filter,
  Handshake,
  History,
  IndianRupee,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  MoreVertical,
  NotebookPen,
  Phone,
  Plus,
  Search,
  Settings,
  Sparkles,
  Store,
  UsersRound,
  WalletCards
} from "lucide-react";
import "./styles.css";

const journeyStages = [
  "Enquiry Received",
  "Requirement Discussion",
  "Quotation Shared",
  "Negotiation",
  "Event Confirmed",
  "Planning Started",
  "Event Executed",
  "Event Closed"
];

const sourceMix = [
  { label: "Instagram", value: 32, color: "#239b56" },
  { label: "WeddingBazaar", value: 28, color: "#0f766e" },
  { label: "Google Ads", value: 24, color: "#2f80ed" },
  { label: "Referral", value: 18, color: "#f59e0b" },
  { label: "Website", value: 14, color: "#8b5cf6" },
  { label: "Others", value: 10, color: "#94a3b8" }
];

const eventTypes = ["Social Event", "Corporate Event"];
const expenseCategories = ["Vendor", "Petrol", "Labour", "Food", "Accommodation", "Transport", "Porter", "Miscellaneous"];
const eventManagers = ["Aarav Mehta", "Nisha Rao", "Kabir Khan", "Tanvi Sethi"];
const staffPool = ["Operations Lead", "Floor Manager", "Guest Desk", "Production Supervisor", "Finance Coordinator", "Logistics Executive"];
const vendorPool = ["Royal Decor Studio", "Saffron Caterers", "Pixel Frame Films", "Metro Transport Co.", "SoundWave Audio", "Flora House"];
const investorPool = ["Apex Growth Partners", "Mehta Family Office", "Northstar Ventures", "Arora Angel Fund"];
const vendorCategories = [
  "Catering",
  "Decoration",
  "Photography",
  "Videography",
  "Sound & Lighting",
  "Venue",
  "Transportation",
  "Accommodation",
  "Event Staff",
  "Equipment Rental"
];

const defaultSettings = {
  role: "Operations Admin",
  referralRewardPercent: 5,
  minimumAdvancePercent: 20,
  corporateRepaymentDays: 45,
  notificationCadence: "Daily digest + critical alerts",
  documentTemplate: "Premium Event Pack",
  dashboardDensity: "Comfortable",
  defaultLanding: "Dashboard",
  auditRetention: "Permanent",
  permissions: {
    customerCreate: true,
    financeAccess: true,
    vendorOverride: true,
    investorReports: true,
    settingsAudit: true
  },
  notifications: {
    paymentReminders: true,
    approvalAlerts: true,
    eventChangeAlerts: true,
    vendorDueAlerts: true
  },
  templates: ["Quotation approval template", "Event closure report", "Vendor payment reminder"],
  audit: ["Settings baseline loaded", "Permanent audit retention enabled"]
};

function getPanelAnchor(event) {
  if (!event?.currentTarget || typeof window === "undefined") return null;
  const rect = event.currentTarget.getBoundingClientRect();
  const panelWidth = window.innerWidth <= 820 ? window.innerWidth - 20 : 460;
  const estimatedPanelHeight = window.innerWidth <= 820 ? 680 : 420;
  const preferredLeft = rect.left < window.innerWidth / 2 ? rect.left : rect.right - panelWidth;
  const left = Math.max(12, Math.min(preferredLeft, window.innerWidth - panelWidth - 12));
  const top = Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - estimatedPanelHeight));
  return {
    left: Math.round(left),
    top: Math.round(top)
  };
}

function calculateVendor(vendor) {
  const totalEvents = new Set(vendor.allocations.map((item) => item.eventId)).size;
  const activeEvents = vendor.allocations.filter((item) => ["Assigned", "In Progress"].includes(item.status)).length;
  const totalRevenuePaid = vendor.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalAgreed = vendor.allocations.reduce((sum, allocation) => sum + allocation.agreedAmount + allocation.additionalCharges, 0);
  const totalFinal = vendor.expenses.reduce((sum, expense) => sum + expense.finalAmount + expense.additionalCharges, 0);
  const pendingPayments = Math.max(totalAgreed - totalRevenuePaid, 0);
  const overduePayments = vendor.payments.filter((payment) => payment.status === "Overdue").length;
  const avgRating = vendor.feedback.length
    ? Number((vendor.feedback.reduce((sum, item) => sum + item.overall, 0) / vendor.feedback.length).toFixed(1))
    : 0;
  const lastEventDate = vendor.allocations.map((item) => item.eventDate).sort().at(-1) || "No events";
  return {
    ...vendor,
    totalEvents,
    activeEvents,
    totalRevenuePaid,
    pendingPayments,
    overduePayments,
    avgRating,
    lastEventDate,
    totalAgreed,
    totalFinal
  };
}

const seedVendors = [
  calculateVendor({
    id: "VEN-2024-0208",
    name: "Royal Decor Studio",
    contact: "Ramesh Soni",
    mobile: "+91 98888 12008",
    email: "ops@royaldecor.in",
    address: "Andheri West, Mumbai",
    gst: "27AAECR1208F1Z5",
    categories: ["Decoration", "Equipment Rental"],
    bank: "HDFC Bank - 0123",
    status: "Preferred",
    allocations: [
      { eventId: "EVT-2024-0502", eventName: "Rohit & Priya Wedding", serviceType: "Decoration", assignedDate: "2024-05-18", eventDate: "2024-07-05", agreedAmount: 420000, additionalCharges: 25000, status: "Assigned" }
    ],
    expenses: [
      { eventName: "Rohit & Priya Wedding", agreedAmount: 420000, advancePaid: 180000, pendingAmount: 265000, finalAmount: 445000, additionalCharges: 25000, bill: "decor-final.pdf" }
    ],
    payments: [
      { date: "2024-05-18", amount: 180000, method: "Bank Transfer", reference: "HDFC8821", status: "Paid" },
      { date: "2024-07-08", amount: 265000, method: "Bank Transfer", reference: "Due", status: "Overdue" }
    ],
    feedback: [
      { eventName: "Sangeet Night", quality: 5, timeliness: 4, professionalism: 5, communication: 4, cost: 4, overall: 4.4, comments: "Strong execution and good finish." }
    ],
    notifications: ["Event assignment sent", "Payment due reminder generated"],
    audit: ["Vendor created", "Assigned to Rohit & Priya Wedding", "Payment reminder generated"],
    history: ["Preferred vendor since 2023", "Handled 12 premium decor events"]
  }),
  calculateVendor({
    id: "VEN-2024-0145",
    name: "Saffron Caterers",
    contact: "Farah Khan",
    mobile: "+91 97777 55145",
    email: "events@saffroncaterers.in",
    address: "Bandra, Mumbai",
    gst: "27AAJCS0145L1Z2",
    categories: ["Catering", "Event Staff"],
    bank: "ICICI Bank - 7744",
    status: "Active",
    allocations: [
      { eventId: "EVT-2024-0502", eventName: "Rohit & Priya Wedding", serviceType: "Catering", assignedDate: "2024-05-19", eventDate: "2024-07-05", agreedAmount: 680000, additionalCharges: 0, status: "In Progress" }
    ],
    expenses: [
      { eventName: "Rohit & Priya Wedding", agreedAmount: 680000, advancePaid: 210000, pendingAmount: 470000, finalAmount: 680000, additionalCharges: 0, bill: "catering-hold.pdf" }
    ],
    payments: [{ date: "2024-05-19", amount: 210000, method: "UPI", reference: "UPI55145", status: "Paid" }],
    feedback: [{ eventName: "Corporate Lunch", quality: 4, timeliness: 4, professionalism: 4, communication: 5, cost: 4, overall: 4.2, comments: "Reliable service and flexible menu." }],
    notifications: ["Event assignment sent"],
    audit: ["Vendor created", "Assigned to wedding catering"],
    history: ["Active catering partner", "Handled 8 events"]
  }),
  calculateVendor({
    id: "VEN-2024-0312",
    name: "Pixel Frame Films",
    contact: "Nitin Rao",
    mobile: "+91 96666 40312",
    email: "bookings@pixelframe.in",
    address: "Koramangala, Bengaluru",
    gst: "",
    categories: ["Photography", "Videography"],
    bank: "Axis Bank - 4312",
    status: "Blacklisted",
    allocations: [],
    expenses: [],
    payments: [],
    feedback: [{ eventName: "Anniversary", quality: 2, timeliness: 2, professionalism: 3, communication: 2, cost: 3, overall: 2.4, comments: "Delayed delivery and weak communication." }],
    notifications: ["Blacklisted vendor hidden from recommendations"],
    audit: ["Vendor created", "Blacklisted after review"],
    history: ["Delivery issues recorded"]
  })
];

function calculateEvent(event) {
  const revenue = event.quotations.find((quote) => quote.approved)?.amount || event.estimatedRevenue || 0;
  const customerPaid = event.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalExpenses = event.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const investorTotal = event.investors.reduce((sum, investor) => sum + investor.amount, 0);
  const advanceRatio = revenue ? customerPaid / revenue : 0;
  const hasApprovedQuote = event.quotations.some((quote) => quote.approved);
  const autoConfirmed = hasApprovedQuote && advanceRatio >= 0.2 && !["Completed", "Closed", "Cancelled", "Archived"].includes(event.status);
  const status = autoConfirmed ? "Confirmed" : event.status;
  const profit = revenue - totalExpenses;
  const completionDate = event.completionDate ? new Date(event.completionDate) : null;
  const investorRepaymentDate = event.type === "Corporate Event" && completionDate
    ? new Date(completionDate.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : "Not applicable";

  return {
    ...event,
    status,
    revenue,
    customerPaid,
    totalExpenses,
    investorTotal,
    advanceRatio,
    hasApprovedQuote,
    profit,
    investorRepaymentDate
  };
}

const seedEvents = [
  calculateEvent({
    id: "EVT-2024-0502",
    name: "Rohit & Priya Wedding",
    customerId: "CUST-2024-1048",
    type: "Social Event",
    date: "2024-07-05",
    venue: "Taj Lands End, Mumbai",
    status: "Planning",
    manager: "Aarav Mehta",
    staff: [
      { name: "Operations Lead", paymentStatus: "Pending" },
      { name: "Floor Manager", paymentStatus: "Scheduled" }
    ],
    vendors: [
      { name: "Royal Decor Studio", category: "Decor", paymentStatus: "Advance Paid", cost: 420000, settlement: "Pending" },
      { name: "Saffron Caterers", category: "Food", paymentStatus: "Pending", cost: 680000, settlement: "Pending" }
    ],
    investors: [
      { name: "Mehta Family Office", amount: 300000, settlementStatus: "Pending" }
    ],
    quotations: [
      { version: "Q-248 v1", amount: 2250000, approved: false, date: "2024-05-16" },
      { version: "Q-248 v2", amount: 2485000, approved: true, date: "2024-05-18" }
    ],
    payments: [
      { label: "Advance", amount: 500000, date: "2024-05-18" },
      { label: "Second milestone", amount: 920000, date: "2024-05-22" }
    ],
    estimatedBudget: 1720000,
    estimatedRevenue: 2485000,
    expenses: [
      { category: "Vendor", description: "Decor advance", amount: 420000, receipt: "decor-advance.pdf" },
      { category: "Food", description: "Menu tasting and catering hold", amount: 210000, receipt: "catering-hold.pdf" },
      { category: "Transport", description: "Guest shuttle block", amount: 85000, receipt: "transport-block.pdf" }
    ],
    tasks: [
      { title: "Finalize mandap design", owner: "Operations Lead", status: "In Progress" },
      { title: "Confirm menu tasting", owner: "Floor Manager", status: "Pending" }
    ],
    milestones: [
      { title: "Quotation approved", done: true },
      { title: "Vendors assigned", done: true },
      { title: "Production run sheet", done: false }
    ],
    documents: ["Signed quotation.pdf", "Design board.png", "Guest list v2.xlsx"],
    audit: ["Event created as Draft", "Manager assigned", "Quotation v2 approved", "Advance payment received", "Status moved to Confirmed"],
    statusHistory: ["Draft", "Planning", "Confirmed"],
    feedback: "",
    cancellationReason: "",
    completionDate: ""
  }),
  calculateEvent({
    id: "EVT-2024-0503",
    name: "Neha Kapoor Annual Day",
    customerId: "CUST-2024-1046",
    type: "Corporate Event",
    date: "2024-08-12",
    venue: "JW Marriott Pune",
    status: "Draft",
    manager: "Nisha Rao",
    staff: [{ name: "Production Supervisor", paymentStatus: "Pending" }],
    vendors: [{ name: "SoundWave Audio", category: "Production", paymentStatus: "Pending", cost: 320000, settlement: "Pending" }],
    investors: [{ name: "Apex Growth Partners", amount: 500000, settlementStatus: "Committed" }],
    quotations: [{ version: "Q-301 v1", amount: 1450000, approved: false, date: "2024-05-20" }],
    payments: [],
    estimatedBudget: 1120000,
    estimatedRevenue: 1450000,
    expenses: [{ category: "Vendor", description: "Audio production hold", amount: 50000, receipt: "audio-hold.pdf" }],
    tasks: [{ title: "Confirm production scope", owner: "Production Supervisor", status: "Pending" }],
    milestones: [{ title: "Requirement brief", done: true }, { title: "Quotation approval", done: false }],
    documents: ["Requirement brief.pdf"],
    audit: ["Event created as Draft", "Corporate investor attached"],
    statusHistory: ["Draft"],
    feedback: "",
    cancellationReason: "",
    completionDate: ""
  })
];

function calculateInvestor(investor) {
  const deployed = investor.contributions.reduce((sum, item) => sum + item.amount, 0);
  const returned = investor.payouts.reduce((sum, item) => sum + item.amount, 0);
  const pendingSettlement = investor.contributions
    .filter((item) => item.settlementStatus !== "Settled")
    .reduce((sum, item) => sum + item.amount, 0);
  const projectedReturn = Math.round(deployed * (investor.expectedReturn / 100));
  return {
    ...investor,
    deployed,
    returned,
    pendingSettlement,
    projectedReturn,
    availableCommitment: Math.max(investor.committed - deployed, 0)
  };
}

const seedInvestors = [
  calculateInvestor({
    id: "INV-2024-1001",
    name: "Apex Growth Partners",
    type: "Strategic Investor",
    contact: "Rohan Malhotra",
    email: "rohan@apexgrowth.in",
    phone: "+91 98111 22001",
    status: "Active",
    committed: 8500000,
    expectedReturn: 14,
    risk: "Medium",
    kycStatus: "Verified",
    source: "Partner referral",
    followUp: "18 Jun 2026",
    referrals: ["Neha Kapoor Annual Day", "Enterprise offsite lead"],
    documents: ["KYC certificate.pdf", "Investment agreement.pdf"],
    contributions: [
      { eventId: "EVT-2024-0503", eventName: "Neha Kapoor Annual Day", amount: 500000, status: "Committed", settlementStatus: "Pending", repaymentDue: "45 days after completion" }
    ],
    payouts: [{ label: "Pilot event return", amount: 125000, date: "2024-04-12" }],
    communications: ["Requested updated corporate event pipeline.", "Asked for settlement schedule visibility."],
    notes: "Prefers corporate events with clear repayment windows.",
    audit: ["Investor onboarded", "KYC verified", "Corporate event contribution added"]
  }),
  calculateInvestor({
    id: "INV-2024-1002",
    name: "Mehta Family Office",
    type: "Family Office",
    contact: "Devika Mehta",
    email: "devika@mehtafamilyoffice.in",
    phone: "+91 98222 11004",
    status: "Active",
    committed: 6000000,
    expectedReturn: 11,
    risk: "Low",
    kycStatus: "Verified",
    source: "Existing investor",
    followUp: "21 Jun 2026",
    referrals: ["Luxury wedding lead"],
    documents: ["Family office mandate.pdf"],
    contributions: [
      { eventId: "EVT-2024-0502", eventName: "Rohit & Priya Wedding", amount: 300000, status: "Funded", settlementStatus: "Pending", repaymentDue: "Post-event settlement" }
    ],
    payouts: [],
    communications: ["Requested decor-side margin report."],
    notes: "Conservative allocation profile. Strong fit for premium social events.",
    audit: ["Investor onboarded", "Wedding contribution added"]
  }),
  calculateInvestor({
    id: "INV-2024-1003",
    name: "Northstar Ventures",
    type: "Venture Partner",
    contact: "Ishaan Rao",
    email: "ishaan@northstar.vc",
    phone: "+91 98770 11880",
    status: "Prospect",
    committed: 4000000,
    expectedReturn: 16,
    risk: "High",
    kycStatus: "Pending",
    source: "Investor event",
    followUp: "25 Jun 2026",
    referrals: [],
    documents: ["Pitch deck shared.pdf"],
    contributions: [],
    payouts: [],
    communications: ["Asked for three-month event forecast."],
    notes: "Needs KYC before funding allocation.",
    audit: ["Prospect created", "KYC pending"]
  })
];

const seedCustomers = [
  {
    id: "CUST-2024-1048",
    name: "Rohit & Priya Sharma",
    email: "rohit.sharma@gmail.com",
    phone: "+91 98765 43210",
    location: "Mumbai, Maharashtra",
    source: "WeddingBazaar",
    sourceType: "Marketing partner",
    stageIndex: 3,
    status: "Active",
    followUp: "21 May 2024, 11:00 AM",
    totalEvents: 3,
    upcomingEvents: 1,
    completedEvents: 1,
    activeEvents: 1,
    eventValue: 2485000,
    paid: 1420000,
    pending: 1065000,
    advance: 500000,
    refunds: 0,
    discounts: 65000,
    referralPayouts: 5000,
    referredBy: "Meera Iyer",
    referralsMade: 2,
    rewards: 5000,
    referralPayment: "Paid",
    loyaltyDiscount: "Eligible after July wedding closure",
    expectations: "Traditional decor, premium vegetarian menu, tight vendor coordination, daily planning updates.",
    contacts: ["Rohit Sharma - Primary", "Priya Sharma - Secondary"],
    documents: ["Signed quotation", "Design board", "Guest list v2"],
    history: [
      { name: "Sangeet Night", date: "23 Feb 2024", venue: "The Leela, Mumbai", value: 625000, status: "Completed" },
      { name: "Rohit & Priya Wedding", date: "05 Jul 2024", venue: "Taj Lands End, Mumbai", value: 1860000, status: "Active" },
      { name: "Reception", date: "06 Jul 2024", venue: "Taj Lands End, Mumbai", value: 625000, status: "Upcoming" }
    ],
    approvals: [
      { item: "Quotation Q-248", state: "Approved", date: "18 May 2024" },
      { item: "Mandap Design v3", state: "Approved", date: "19 May 2024" },
      { item: "Revised menu", state: "Pending", date: "21 May 2024" }
    ],
    communications: [
      { channel: "Email", note: "Sent revised quotation and stage decor deck.", date: "18 May 2024" },
      { channel: "Call", note: "Discussed package upgrade and guest count increase.", date: "20 May 2024" },
      { channel: "WhatsApp", note: "Shared checklist for family approvals.", date: "21 May 2024" }
    ],
    activities: ["Quotation approved", "Design feedback received", "Advance payment posted"],
    notes: "Client prefers minimal decor with traditional touch. Budget flexible for premium vendors. Follow up for menu tasting confirmation."
  },
  {
    id: "CUST-2024-1047",
    name: "Ananya & Karan Verma",
    email: "ananya.verma@icloud.com",
    phone: "+91 98101 22774",
    location: "Delhi NCR",
    source: "Instagram",
    sourceType: "Social media",
    stageIndex: 2,
    status: "Lead",
    followUp: "22 May 2024, 4:30 PM",
    totalEvents: 1,
    upcomingEvents: 1,
    completedEvents: 0,
    activeEvents: 1,
    eventValue: 875000,
    paid: 150000,
    pending: 725000,
    advance: 150000,
    refunds: 0,
    discounts: 25000,
    referralPayouts: 0,
    referredBy: "Instagram Reel",
    referralsMade: 0,
    rewards: 0,
    referralPayment: "Not Applicable",
    loyaltyDiscount: "Not eligible",
    expectations: "Intimate engagement ceremony, contemporary floral styling, photographer add-on.",
    contacts: ["Ananya Verma - Primary", "Karan Verma - Secondary"],
    documents: ["Initial quote", "Venue shortlist"],
    history: [
      { name: "Engagement", date: "16 Aug 2024", venue: "Andaz, Delhi", value: 875000, status: "Upcoming" }
    ],
    approvals: [
      { item: "Quotation Q-247", state: "Shared", date: "20 May 2024" },
      { item: "Moodboard v1", state: "Pending", date: "21 May 2024" }
    ],
    communications: [
      { channel: "Instagram", note: "Lead captured from campaign form.", date: "19 May 2024" },
      { channel: "Email", note: "Sent engagement package options.", date: "20 May 2024" }
    ],
    activities: ["Quotation shared", "Package comparison opened"],
    notes: "Needs a lower floral estimate before confirming."
  },
  {
    id: "CUST-2024-1046",
    name: "Neha Kapoor",
    email: "neha.kapoor@gmail.com",
    phone: "+91 99876 54321",
    location: "Pune, Maharashtra",
    source: "Google Ads",
    sourceType: "Marketing campaign",
    stageIndex: 0,
    status: "New",
    followUp: "20 May 2024, 10:00 AM",
    totalEvents: 1,
    upcomingEvents: 0,
    completedEvents: 0,
    activeEvents: 0,
    eventValue: 0,
    paid: 0,
    pending: 0,
    advance: 0,
    refunds: 0,
    discounts: 0,
    referralPayouts: 0,
    referredBy: "Google Search",
    referralsMade: 0,
    rewards: 0,
    referralPayment: "Not Applicable",
    loyaltyDiscount: "Not eligible",
    expectations: "Corporate annual day enquiry for 450 guests.",
    contacts: ["Neha Kapoor - Primary"],
    documents: ["Requirement brief"],
    history: [],
    approvals: [{ item: "Requirement brief", state: "Received", date: "20 May 2024" }],
    communications: [{ channel: "Call", note: "Captured initial guest count and date window.", date: "20 May 2024" }],
    activities: ["Enquiry received"],
    notes: "Confirm venue preference and production scope."
  },
  {
    id: "CUST-2024-1045",
    name: "Vikram Singh",
    email: "vikram.singh@gmail.com",
    phone: "+91 98711 00223",
    location: "Jaipur, Rajasthan",
    source: "Referral",
    sourceType: "Existing customer",
    stageIndex: 4,
    status: "Confirmed",
    followUp: "23 May 2024, 12:00 PM",
    totalEvents: 2,
    upcomingEvents: 1,
    completedEvents: 0,
    activeEvents: 1,
    eventValue: 1640000,
    paid: 800000,
    pending: 840000,
    advance: 300000,
    refunds: 0,
    discounts: 40000,
    referralPayouts: 7000,
    referredBy: "Rakesh Gupta",
    referralsMade: 1,
    rewards: 7000,
    referralPayment: "Pending",
    loyaltyDiscount: "Eligible for repeat booking",
    expectations: "Destination wedding logistics, guest travel coordination, add-on welcome dinner.",
    contacts: ["Vikram Singh - Primary", "Nisha Singh - Secondary"],
    documents: ["Approved quotation", "Rooming list"],
    history: [
      { name: "Welcome Dinner", date: "14 Nov 2024", venue: "Samode Palace", value: 420000, status: "Upcoming" },
      { name: "Wedding", date: "15 Nov 2024", venue: "Samode Palace", value: 1220000, status: "Active" }
    ],
    approvals: [
      { item: "Quotation Q-245", state: "Approved", date: "17 May 2024" },
      { item: "Travel plan", state: "Pending", date: "21 May 2024" }
    ],
    communications: [{ channel: "Call", note: "Confirmed booking and next advance date.", date: "20 May 2024" }],
    activities: ["Event confirmed", "Planning started"],
    notes: "Needs vendor lock by first week of June."
  },
  {
    id: "CUST-2024-1044",
    name: "Meera Iyer",
    email: "meera.iyer@yahoo.com",
    phone: "+91 90000 44556",
    location: "Bengaluru, Karnataka",
    source: "Walk-in",
    sourceType: "Walk-in",
    stageIndex: 5,
    status: "Planning",
    followUp: "24 May 2024, 3:00 PM",
    totalEvents: 4,
    upcomingEvents: 1,
    completedEvents: 3,
    activeEvents: 1,
    eventValue: 980000,
    paid: 620000,
    pending: 360000,
    advance: 200000,
    refunds: 0,
    discounts: 55000,
    referralPayouts: 0,
    referredBy: "Walk-in",
    referralsMade: 3,
    rewards: 12000,
    referralPayment: "Paid",
    loyaltyDiscount: "10% loyalty discount available",
    expectations: "Birthday celebration, premium kids entertainment, photographer upgrade.",
    contacts: ["Meera Iyer - Primary", "Arvind Iyer - Secondary"],
    documents: ["Event plan", "Entertainment add-ons"],
    history: [
      { name: "Housewarming", date: "12 Mar 2023", venue: "Private residence", value: 210000, status: "Completed" },
      { name: "Anniversary", date: "08 Sep 2023", venue: "Conrad Bengaluru", value: 460000, status: "Completed" }
    ],
    approvals: [{ item: "Event plan", state: "Approved", date: "21 May 2024" }],
    communications: [{ channel: "WhatsApp", note: "Requested additional magician service.", date: "21 May 2024" }],
    activities: ["Additional service requested", "Loyalty discount applied"],
    notes: "High-value repeat client. Keep response time under 2 hours."
  },
  {
    id: "CUST-2024-1043",
    name: "Arjun & Sneha Nair",
    email: "arjun.nair@gmail.com",
    phone: "+91 94444 22331",
    location: "Kochi, Kerala",
    source: "Website",
    sourceType: "Owned web",
    stageIndex: 3,
    status: "Active",
    followUp: "25 May 2024, 11:30 AM",
    totalEvents: 1,
    upcomingEvents: 1,
    completedEvents: 0,
    activeEvents: 1,
    eventValue: 1320000,
    paid: 400000,
    pending: 920000,
    advance: 400000,
    refunds: 0,
    discounts: 30000,
    referralPayouts: 0,
    referredBy: "Website enquiry",
    referralsMade: 0,
    rewards: 0,
    referralPayment: "Not Applicable",
    loyaltyDiscount: "Not eligible",
    expectations: "Beachside wedding with rain contingency and guest transport.",
    contacts: ["Arjun Nair - Primary", "Sneha Nair - Secondary"],
    documents: ["Quotation", "Beach venue permits"],
    history: [{ name: "Wedding", date: "22 Sep 2024", venue: "Marari Beach", value: 1320000, status: "Active" }],
    approvals: [{ item: "Quotation Q-243", state: "Under negotiation", date: "19 May 2024" }],
    communications: [{ channel: "Email", note: "Requested alternate vendor list.", date: "21 May 2024" }],
    activities: ["Negotiation in progress"],
    notes: "Likely to upgrade decor if transport estimate fits."
  }
];

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function classNames(...parts) {
  return parts.filter(Boolean).join(" ");
}

function App() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [customers, setCustomers] = useState(seedCustomers);
  const [events, setEvents] = useState(seedEvents);
  const [investors, setInvestors] = useState(seedInvestors);
  const [vendors, setVendors] = useState(seedVendors);
  const [selectedId, setSelectedId] = useState(seedCustomers[0].id);
  const [selectedEventId, setSelectedEventId] = useState(seedEvents[0].id);
  const [selectedInvestorId, setSelectedInvestorId] = useState(seedInvestors[0].id);
  const [selectedVendorId, setSelectedVendorId] = useState(seedVendors[0].id);
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [tab, setTab] = useState("history");
  const [eventTab, setEventTab] = useState("overview");
  const [investorTab, setInvestorTab] = useState("overview");
  const [vendorTab, setVendorTab] = useState("overview");
  const [noteDraft, setNoteDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [activePanel, setActivePanel] = useState(null);
  const [settings, setSettings] = useState(defaultSettings);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesQuery = [customer.id, customer.name, customer.email, customer.phone, customer.source]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesSource = sourceFilter === "All" || customer.source === sourceFilter;
      return matchesQuery && matchesSource;
    });
  }, [customers, query, sourceFilter]);

  const selected = customers.find((customer) => customer.id === selectedId) || filteredCustomers[0] || customers[0];
  const paidPercent = selected.eventValue ? Math.round((selected.paid / selected.eventValue) * 100) : 0;
  const totalCustomerValue = customers.reduce((sum, customer) => sum + customer.eventValue, 0);
  const totalPending = customers.reduce((sum, customer) => sum + customer.pending, 0);
  const uniqueSources = ["All", ...Array.from(new Set(customers.map((customer) => customer.source)))];
  const hasActiveFilters = query.trim() !== "" || sourceFilter !== "All";
  const activeEvents = customers.reduce((sum, customer) => sum + customer.activeEvents, 0);
  const upcomingEvents = customers.reduce((sum, customer) => sum + customer.upcomingEvents, 0);
  const completedEvents = customers.reduce((sum, customer) => sum + customer.completedEvents, 0);
  const calculatedEvents = useMemo(() => events.map(calculateEvent), [events]);
  const selectedEvent = calculatedEvents.find((event) => event.id === selectedEventId) || calculatedEvents[0];
  const eventCustomers = useMemo(() => {
    return Object.fromEntries(customers.map((customer) => [customer.id, customer]));
  }, [customers]);
  const eventStats = {
    active: calculatedEvents.filter((event) => !["Completed", "Closed", "Cancelled", "Archived"].includes(event.status)).length,
    completed: calculatedEvents.filter((event) => ["Completed", "Closed", "Archived"].includes(event.status)).length,
    revenue: calculatedEvents.reduce((sum, event) => sum + event.revenue, 0),
    expenses: calculatedEvents.reduce((sum, event) => sum + event.totalExpenses, 0)
  };
  const calculatedInvestors = useMemo(() => investors.map(calculateInvestor), [investors]);
  const selectedInvestor = calculatedInvestors.find((investor) => investor.id === selectedInvestorId) || calculatedInvestors[0];
  const investorStats = {
    active: calculatedInvestors.filter((investor) => investor.status === "Active").length,
    committed: calculatedInvestors.reduce((sum, investor) => sum + investor.committed, 0),
    deployed: calculatedInvestors.reduce((sum, investor) => sum + investor.deployed, 0),
    pendingSettlement: calculatedInvestors.reduce((sum, investor) => sum + investor.pendingSettlement, 0)
  };
  const calculatedVendors = useMemo(() => vendors.map(calculateVendor), [vendors]);
  const selectedVendor = calculatedVendors.find((vendor) => vendor.id === selectedVendorId) || calculatedVendors[0];
  const vendorStats = {
    active: calculatedVendors.filter((vendor) => ["Active", "Preferred"].includes(vendor.status)).length,
    paid: calculatedVendors.reduce((sum, vendor) => sum + vendor.totalRevenuePaid, 0),
    pending: calculatedVendors.reduce((sum, vendor) => sum + vendor.pendingPayments, 0),
    rating: calculatedVendors.length
      ? Number((calculatedVendors.reduce((sum, vendor) => sum + vendor.avgRating, 0) / calculatedVendors.length).toFixed(1))
      : 0
  };

  useEffect(() => {
    if (filteredCustomers.length && !filteredCustomers.some((customer) => customer.id === selectedId)) {
      setSelectedId(filteredCustomers[0].id);
    }
  }, [filteredCustomers, selectedId]);

  useEffect(() => {
    if (!activePanel) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape") setActivePanel(null);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activePanel]);

  function advanceStage() {
    const nextStage = journeyStages[Math.min(selected.stageIndex + 1, journeyStages.length - 1)];
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === selected.id
          ? {
              ...customer,
              stageIndex: Math.min(customer.stageIndex + 1, journeyStages.length - 1),
              activities: [`Moved to ${journeyStages[Math.min(customer.stageIndex + 1, journeyStages.length - 1)]}`, ...customer.activities]
            }
          : customer
      )
    );
    showNotice(`${selected.name} moved to ${nextStage}.`);
  }

  function addNote() {
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === selected.id
          ? {
              ...customer,
              notes: `${trimmed}\n${customer.notes}`,
              activities: ["Internal note added", ...customer.activities]
            }
          : customer
      )
    );
    setNoteDraft("");
    showNotice("Planning note added to the customer record.");
  }

  function clearFilters() {
    setQuery("");
    setSourceFilter("All");
    showNotice("Customer filters cleared.");
  }

  function exportCustomers() {
    const headers = ["Customer ID", "Name", "Email", "Phone", "Source", "Journey Stage", "Follow-up", "Event Value", "Paid", "Pending"];
    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.source,
      journeyStages[customer.stageIndex],
      customer.followUp,
      customer.eventValue,
      customer.paid,
      customer.pending
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "customers.csv";
    link.click();
    URL.revokeObjectURL(url);
    showNotice(`Exported ${filteredCustomers.length} visible customers.`);
  }

  function createCustomer(event) {
    const idNumber = 1048 + customers.length;
    const next = {
      ...seedCustomers[2],
      id: `CUST-2024-${idNumber}`,
      name: "New Customer",
      email: "new.customer@example.com",
      phone: "+91 90000 00000",
      location: "To be confirmed",
      source: "Walk-in",
      sourceType: "Walk-in",
      followUp: "Set follow-up",
      activities: ["Customer created"],
      notes: "Capture requirements and assign an event owner."
    };
    setCustomers((current) => [next, ...current]);
    setSelectedId(next.id);
    setQuery("");
    setSourceFilter("All");
    setTab("history");
    setActiveSection("customers");
    setActivePanel({ type: "customer-created", customerId: next.id, anchor: getPanelAnchor(event) });
    showNotice(`${next.name} created and selected.`);
  }

  function openSection(section) {
    setActiveSection(section);
    setActivePanel(null);
    if (section !== "customers") {
      setQuery("");
      setSourceFilter("All");
    }
  }

  function openCustomer(customerId, nextTab = "history", message) {
    setActiveSection("customers");
    setSelectedId(customerId);
    setTab(nextTab);
    setActivePanel(null);
    if (message) showNotice(message);
  }

  function openCustomerAction(type, customer = selected, event) {
    setSelectedId(customer.id);
    setActiveSection("customers");
    setActivePanel({ type, customerId: customer.id, anchor: getPanelAnchor(event) });
  }

  function openPriority(type) {
    const first = customers[0];
    if (type === "approvals") {
      openCustomer(first.id, "approvals", "Opened pending customer approvals.");
      return;
    }
    if (type === "changes") {
      openCustomer(first.id, "history", "Opened event change requests for the active customer.");
      return;
    }
    if (type === "payments") {
      openCustomer(first.id, "history", "Opened customer payment tracking.");
      return;
    }
    openCustomer(first.id, "communications", "Opened upcoming customer follow-ups.");
  }

  function openTopPanel(type, event) {
    setActivePanel((current) => current?.type === type ? null : { type, anchor: getPanelAnchor(event) });
  }

  function updateEvent(eventId, updater, auditNote) {
    setEvents((current) =>
      current.map((event) => {
        if (event.id !== eventId) return event;
        const next = typeof updater === "function" ? updater(event) : { ...event, ...updater };
        const calculated = calculateEvent(next);
        const statusChanged = calculated.status !== event.status;
        return {
          ...calculated,
          audit: [auditNote, ...(statusChanged ? [`Status moved to ${calculated.status}`] : []), ...event.audit].filter(Boolean),
          statusHistory: statusChanged ? [...event.statusHistory, calculated.status] : event.statusHistory
        };
      })
    );
  }

  function createEvent(form) {
    const eventNumber = 504 + events.length;
    const next = calculateEvent({
      id: `EVT-2024-${String(eventNumber).padStart(4, "0")}`,
      name: form.name,
      customerId: form.customerId,
      type: form.type,
      date: form.date,
      venue: form.venue,
      status: "Draft",
      manager: form.manager || eventManagers[0],
      staff: [],
      vendors: [],
      investors: [],
      quotations: [],
      payments: [],
      estimatedBudget: Number(form.estimatedBudget || 0),
      estimatedRevenue: Number(form.estimatedRevenue || 0),
      expenses: [],
      tasks: [],
      milestones: [{ title: "Draft created", done: true }],
      documents: [],
      audit: ["Event created as Draft"],
      statusHistory: ["Draft"],
      feedback: "",
      cancellationReason: "",
      completionDate: ""
    });
    setEvents((current) => [next, ...current]);
    setSelectedEventId(next.id);
    setActiveSection("events");
    setEventTab("overview");
    showNotice(`${next.id} created in Draft status.`);
  }

  function editSelectedEvent(field, value) {
    if (!["Draft", "Planning"].includes(selectedEvent.status)) {
      showNotice("Event details can be edited only in Draft or Planning status.");
      return;
    }
    updateEvent(selectedEvent.id, { [field]: value }, `${field} updated`);
  }

  function addEventItem(type, payload) {
    updateEvent(selectedEvent.id, (event) => {
      if (type === "document") return { ...event, documents: [payload, ...event.documents] };
      if (type === "staff") return { ...event, staff: [{ name: payload, paymentStatus: "Pending" }, ...event.staff] };
      if (type === "vendor") return { ...event, vendors: [{ name: payload, category: "Vendor", paymentStatus: "Pending", cost: 0, settlement: "Pending" }, ...event.vendors] };
      if (type === "investor") return { ...event, investors: [{ name: payload.name, amount: Number(payload.amount || 0), settlementStatus: "Committed" }, ...event.investors] };
      if (type === "quotation") return { ...event, quotations: [{ version: `Q-${event.quotations.length + 1} v${event.quotations.length + 1}`, amount: Number(payload || 0), approved: false, date: new Date().toISOString().slice(0, 10) }, ...event.quotations] };
      if (type === "expense") return { ...event, expenses: [{ category: payload.category, description: payload.description, amount: Number(payload.amount || 0), receipt: payload.receipt || "receipt-uploaded.pdf" }, ...event.expenses] };
      if (type === "task") return { ...event, tasks: [{ title: payload, owner: event.manager, status: "Pending" }, ...event.tasks] };
      if (type === "milestone") return { ...event, milestones: [{ title: payload, done: false }, ...event.milestones] };
      if (type === "payment") return { ...event, payments: [{ label: payload.label, amount: Number(payload.amount || 0), date: new Date().toISOString().slice(0, 10) }, ...event.payments] };
      return event;
    }, `${type} added`);
    showNotice(`${type[0].toUpperCase()}${type.slice(1)} added to ${selectedEvent.name}.`);
  }

  function approveLatestQuotation() {
    updateEvent(selectedEvent.id, (event) => ({
      ...event,
      quotations: event.quotations.map((quote, index) => index === 0 ? { ...quote, approved: true } : quote)
    }), "Quotation approved by customer");
    showNotice("Quotation approved. Event confirms automatically once 20% advance is received.");
  }

  function markEventComplete() {
    updateEvent(selectedEvent.id, (event) => ({
      ...event,
      status: "Completed",
      completionDate: new Date().toISOString().slice(0, 10),
      milestones: event.milestones.map((milestone) => ({ ...milestone, done: true }))
    }), "Event completed and profitability calculated");
    showNotice("Event marked Completed and final profitability calculated.");
  }

  function closeOrArchiveEvent(status) {
    updateEvent(selectedEvent.id, { status }, `Event moved to ${status}`);
    showNotice(`Event moved to ${status}.`);
  }

  function cancelEvent(reason) {
    if (!reason.trim()) {
      showNotice("Cancellation reason is mandatory.");
      return;
    }
    updateEvent(selectedEvent.id, { status: "Cancelled", cancellationReason: reason }, "Event cancelled with reason");
    showNotice("Event cancelled and reason saved.");
  }

  function recordFeedback(feedback) {
    updateEvent(selectedEvent.id, { feedback }, "Customer feedback recorded");
    showNotice("Customer feedback saved.");
  }

  function updateEventProgress(type) {
    updateEvent(selectedEvent.id, (event) => {
      if (type === "task") {
        return {
          ...event,
          tasks: event.tasks.map((task, index) => index === 0 ? { ...task, status: task.status === "Completed" ? "Completed" : "Completed" } : task)
        };
      }
      return {
        ...event,
        milestones: event.milestones.map((milestone, index) => index === 0 ? { ...milestone, done: true } : milestone)
      };
    }, `${type} progress updated`);
    showNotice(`${type === "task" ? "Task" : "Milestone"} progress updated.`);
  }

  function processSettlements() {
    updateEvent(selectedEvent.id, (event) => ({
      ...event,
      vendors: event.vendors.map((vendor) => ({ ...vendor, paymentStatus: "Paid", settlement: "Settled" })),
      staff: event.staff.map((staff) => ({ ...staff, paymentStatus: "Paid" })),
      investors: event.investors.map((investor) => ({ ...investor, settlementStatus: "Settled" }))
    }), "Post-event settlements processed");
    showNotice("Vendor, staff, and investor settlements processed.");
  }

  function updateInvestor(investorId, updater, auditNote) {
    setInvestors((current) =>
      current.map((investor) => {
        if (investor.id !== investorId) return investor;
        const next = typeof updater === "function" ? updater(investor) : { ...investor, ...updater };
        return calculateInvestor({
          ...next,
          audit: [auditNote, ...investor.audit].filter(Boolean)
        });
      })
    );
  }

  function createInvestor(form) {
    const next = calculateInvestor({
      id: `INV-2024-${1001 + investors.length}`,
      name: form.name,
      type: form.type,
      contact: form.contact,
      email: form.email,
      phone: form.phone,
      status: "Prospect",
      committed: Number(form.committed || 0),
      expectedReturn: Number(form.expectedReturn || 10),
      risk: form.risk,
      kycStatus: "Pending",
      source: form.source,
      followUp: form.followUp,
      referrals: [],
      documents: [],
      contributions: [],
      payouts: [],
      communications: ["Investor created"],
      notes: "Capture mandate, KYC, and preferred event categories.",
      audit: ["Investor created as Prospect"]
    });
    setInvestors((current) => [next, ...current]);
    setSelectedInvestorId(next.id);
    setActiveSection("investors");
    showNotice(`${next.id} created and selected.`);
  }

  function editInvestor(field, value) {
    updateInvestor(selectedInvestor.id, { [field]: field === "committed" || field === "expectedReturn" ? Number(value || 0) : value }, `${field} updated`);
  }

  function addInvestorContribution(eventId, amount) {
    const event = calculatedEvents.find((item) => item.id === eventId) || calculatedEvents[0];
    updateInvestor(selectedInvestor.id, (investor) => ({
      ...investor,
      status: "Active",
      contributions: [{
        eventId: event.id,
        eventName: event.name,
        amount: Number(amount || 0),
        status: "Funded",
        settlementStatus: "Pending",
        repaymentDue: event.type === "Corporate Event" ? "45 days after completion" : "Post-event settlement"
      }, ...investor.contributions]
    }), `Contribution added to ${event.name}`);
    showNotice("Investor contribution added and settlement tracking started.");
  }

  function processInvestorSettlement() {
    updateInvestor(selectedInvestor.id, (investor) => ({
      ...investor,
      contributions: investor.contributions.map((item) => ({ ...item, settlementStatus: "Settled" })),
      payouts: [{ label: "Settlement payout", amount: investor.pendingSettlement + investor.projectedReturn, date: new Date().toISOString().slice(0, 10) }, ...investor.payouts]
    }), "Investor settlements processed");
    showNotice("Investor settlements processed.");
  }

  function addInvestorRecord(type, value) {
    updateInvestor(selectedInvestor.id, (investor) => {
      if (type === "document") return { ...investor, documents: [value, ...investor.documents] };
      if (type === "referral") return { ...investor, referrals: [value, ...investor.referrals] };
      if (type === "communication") return { ...investor, communications: [value, ...investor.communications] };
      if (type === "note") return { ...investor, notes: `${value}\n${investor.notes}` };
      return investor;
    }, `${type} added`);
    showNotice(`${type[0].toUpperCase()}${type.slice(1)} added to investor record.`);
  }

  function verifyInvestorKyc() {
    updateInvestor(selectedInvestor.id, { kycStatus: "Verified", status: "Active" }, "KYC verified");
    showNotice("Investor KYC verified.");
  }

  function updateVendor(vendorId, updater, auditNote) {
    setVendors((current) =>
      current.map((vendor) => {
        if (vendor.id !== vendorId) return vendor;
        const next = typeof updater === "function" ? updater(vendor) : { ...vendor, ...updater };
        return calculateVendor({
          ...next,
          audit: [auditNote, ...vendor.audit].filter(Boolean)
        });
      })
    );
  }

  function createVendor(form) {
    const next = calculateVendor({
      id: `VEN-2024-${String(208 + vendors.length).padStart(4, "0")}`,
      name: form.name,
      contact: form.contact,
      mobile: form.mobile,
      email: form.email,
      address: form.address,
      gst: form.gst,
      categories: [form.category],
      bank: form.bank,
      status: "Active",
      allocations: [],
      expenses: [],
      payments: [],
      feedback: [],
      notifications: ["Vendor master created"],
      audit: ["Vendor created"],
      history: ["Vendor onboarded"]
    });
    setVendors((current) => [next, ...current]);
    setSelectedVendorId(next.id);
    setActiveSection("vendors");
    showNotice(`${next.id} created and selected.`);
  }

  function editVendor(field, value) {
    updateVendor(selectedVendor.id, { [field]: field === "categories" ? [value] : value }, `${field} updated`);
  }

  function assignVendor(eventId, serviceType, agreedAmount, overrideConflict = false) {
    const event = calculatedEvents.find((item) => item.id === eventId) || calculatedEvents[0];
    const hasConflict = selectedVendor.allocations.some((allocation) => allocation.eventDate === event.date && allocation.status !== "Cancelled");
    updateVendor(selectedVendor.id, (vendor) => ({
      ...vendor,
      allocations: [{
        eventId: event.id,
        eventName: event.name,
        serviceType,
        assignedDate: new Date().toISOString().slice(0, 10),
        eventDate: event.date,
        agreedAmount: Number(agreedAmount || 0),
        additionalCharges: 0,
        status: hasConflict && !overrideConflict ? "Conflict Review" : "Assigned"
      }, ...vendor.allocations],
      notifications: [`Event assignment: ${event.name}`, ...vendor.notifications]
    }), hasConflict ? "Vendor assignment overlap warning recorded" : `Vendor assigned to ${event.name}`);
    showNotice(hasConflict && !overrideConflict ? "Availability overlap detected. Assignment saved for conflict review." : "Vendor assigned to event.");
  }

  function addVendorExpense(payload) {
    updateVendor(selectedVendor.id, (vendor) => ({
      ...vendor,
      expenses: [{
        eventName: payload.eventName,
        agreedAmount: Number(payload.agreedAmount || 0),
        advancePaid: Number(payload.advancePaid || 0),
        pendingAmount: Math.max(Number(payload.finalAmount || 0) + Number(payload.additionalCharges || 0) - Number(payload.advancePaid || 0), 0),
        finalAmount: Number(payload.finalAmount || 0),
        additionalCharges: Number(payload.additionalCharges || 0),
        bill: payload.bill || "vendor-bill.pdf"
      }, ...vendor.expenses]
    }), "Vendor expense added");
    showNotice("Vendor expense and bill recorded.");
  }

  function addVendorPayment(payload) {
    updateVendor(selectedVendor.id, (vendor) => ({
      ...vendor,
      payments: [{
        date: new Date().toISOString().slice(0, 10),
        amount: Number(payload.amount || 0),
        method: payload.method,
        reference: payload.reference,
        status: payload.status
      }, ...vendor.payments],
      notifications: [`Payment release: ${formatMoney(Number(payload.amount || 0))}`, ...vendor.notifications]
    }), "Vendor payment added");
    showNotice("Vendor payment recorded and history updated.");
  }

  function addVendorFeedback(payload) {
    const overall = Number(((payload.quality + payload.timeliness + payload.professionalism + payload.communication + payload.cost) / 5).toFixed(1));
    updateVendor(selectedVendor.id, (vendor) => ({
      ...vendor,
      feedback: [{ ...payload, overall }, ...vendor.feedback]
    }), "Vendor feedback submitted");
    showNotice("Vendor feedback submitted and average rating recalculated.");
  }

  function updateVendorStatus(status) {
    updateVendor(selectedVendor.id, { status }, `Vendor marked ${status}`);
    showNotice(`Vendor marked ${status}.`);
  }

  function addVendorCategory(category) {
    updateVendor(selectedVendor.id, (vendor) => ({
      ...vendor,
      categories: Array.from(new Set([category, ...vendor.categories]))
    }), "Vendor category added");
    showNotice("Vendor category added.");
  }

  function updateSetting(field, value, label = field) {
    setSettings((current) => ({
      ...current,
      [field]: value,
      audit: [`${label} updated`, ...current.audit]
    }));
    showNotice(`${label} updated.`);
  }

  function updateSettingGroup(group, field, value, label) {
    setSettings((current) => ({
      ...current,
      [group]: {
        ...current[group],
        [field]: value
      },
      audit: [`${label} ${value ? "enabled" : "disabled"}`, ...current.audit]
    }));
    showNotice(`${label} ${value ? "enabled" : "disabled"}.`);
  }

  function addSettingsTemplate(name) {
    const trimmed = name.trim();
    if (!trimmed) {
      showNotice("Template name is required.");
      return;
    }
    setSettings((current) => ({
      ...current,
      templates: Array.from(new Set([trimmed, ...current.templates])),
      documentTemplate: trimmed,
      audit: [`Template added: ${trimmed}`, ...current.audit]
    }));
    showNotice("Document template added and selected.");
  }

  function runSettingsAudit() {
    setSettings((current) => ({
      ...current,
      audit: ["Configuration audit passed", "Permission matrix verified", ...current.audit]
    }));
    showNotice("Settings audit completed.");
  }

  function saveSettings() {
    setSettings((current) => ({
      ...current,
      audit: ["Settings saved by Aarav Mehta", ...current.audit]
    }));
    showNotice("Settings saved.");
  }

  function resetSettings() {
    setSettings({
      ...defaultSettings,
      audit: ["Settings reset to defaults", ...defaultSettings.audit]
    });
    showNotice("Settings reset to defaults.");
  }

  function showNotice(message) {
    setNotice(message);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandMark"><CalendarDays size={23} /></div>
          <div>
            <strong>EventCraft</strong>
            <span>Plan. Execute. Delight.</span>
          </div>
        </div>

        <nav className="nav">
          <button className={classNames("navItem", activeSection === "dashboard" && "active")} onClick={() => openSection("dashboard")}><Sparkles size={21} />Dashboard</button>
          <button className={classNames("navItem", activeSection === "customers" && "active")} onClick={() => openSection("customers")}><UsersRound size={21} />Customers</button>
          <button className={classNames("navItem", activeSection === "investors" && "active")} onClick={() => openSection("investors")}><Building2 size={21} />Investors</button>
          <button className={classNames("navItem", activeSection === "vendors" && "active")} onClick={() => openSection("vendors")}><Store size={21} />Vendors</button>
          <button className={classNames("navItem", activeSection === "events" && "active")} onClick={() => openSection("events")}><CalendarDays size={21} />Events</button>
        </nav>

        <div className="sidebarFoot">
          <button className={classNames("navItem subtle", activeSection === "settings" && "active")} onClick={() => openSection("settings")}><Settings size={21} />Settings</button>
          <button className="profile" onClick={(event) => openTopPanel("account", event)} aria-label="Open account menu">
            <div className="avatar">AM</div>
            <div>
              <strong>Aarav Mehta</strong>
              <span>Admin</span>
            </div>
            <ChevronDown size={16} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="iconButton" aria-label="Open quick menu" onClick={(event) => openTopPanel("menu", event)}><Menu size={22} /></button>
          <label className="searchBox">
            <Search size={19} />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (activeSection !== "customers") setActiveSection("customers");
              }}
              placeholder="Search customers, events, email, phone..."
            />
          </label>
          <span className="topbarSpacer" aria-hidden="true" />
          {activeSection === "customers" && (
            <button className="primaryButton" onClick={(event) => createCustomer(event)}><Plus size={18} />Create Customer</button>
          )}
          {activeSection !== "customers" && <span className="topbarCreateSlot" aria-hidden="true" />}
          <button className="iconButton notify" aria-label="Open notifications" onClick={(event) => openTopPanel("notifications", event)}><Bell size={20} /><span>12</span></button>
          <button className="iconButton" aria-label="Open messages" onClick={(event) => openTopPanel("messages", event)}><MessageSquare size={20} /></button>
          <button className="miniAvatar" aria-label="Open account menu" onClick={(event) => openTopPanel("account", event)}>AM</button>
        </header>
        {activePanel && (
          <div
            className="panelOverlay"
            style={activePanel.anchor ? { "--panel-left": `${activePanel.anchor.left}px`, "--panel-top": `${activePanel.anchor.top}px` } : undefined}
            onClick={() => setActivePanel(null)}
          >
            <ActionPanel
              panel={activePanel}
              customers={customers}
              selected={customers.find((customer) => customer.id === activePanel.customerId) || selected}
              onClose={() => setActivePanel(null)}
              onOpenSection={openSection}
              onOpenCustomer={openCustomer}
              onOpenCustomerAction={openCustomerAction}
              onShowNotice={showNotice}
            />
          </div>
        )}

        {activeSection === "dashboard" && (
          <MainDashboard
            customers={customers}
            activeEvents={activeEvents}
            upcomingEvents={upcomingEvents}
            completedEvents={completedEvents}
            totalCustomerValue={totalCustomerValue}
            totalPending={totalPending}
            onOpen={openSection}
            onOpenPriority={openPriority}
          />
        )}

        {activeSection === "customers" && (
          <>
        <section className="metricsStrip">
          <Metric icon={<UsersRound size={18} />} label="Customers" value={customers.length} />
          <Metric icon={<CalendarDays size={18} />} label="Active Events" value={activeEvents} />
          <Metric icon={<IndianRupee size={18} />} label="Event Value" value={formatMoney(totalCustomerValue)} />
          <Metric icon={<WalletCards size={18} />} label="Pending" value={formatMoney(totalPending)} tone="danger" />
        </section>

        <div className="workspace">
          <section className="panel customerPanel">
            <div className="panelHeader">
              <div className="titleLine">
                <UsersRound size={20} />
                <h2>All Customers ({filteredCustomers.length})</h2>
              </div>
              <div className="actions">
                <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
                  {uniqueSources.map((source) => <option key={source}>{source}</option>)}
                </select>
                <button className="softButton" onClick={clearFilters} disabled={!hasActiveFilters}>
                  <Filter size={16} />{hasActiveFilters ? "Clear" : "Filters"}
                </button>
                <button className="iconButton" onClick={exportCustomers} aria-label="Export visible customers"><Download size={17} /></button>
              </div>
            </div>

            <div className="table">
              <div className="tableHead">
                <span></span>
                <span>Customer ID</span>
                <span>Customer Name</span>
                <span>Source</span>
                <span>Journey Stage</span>
                <span>Upcoming Follow-up</span>
                <span></span>
              </div>
              {filteredCustomers.map((customer) => (
                <div
                  className={classNames("tableRow", customer.id === selected.id && "selected")}
                  key={customer.id}
                >
                  <button className="rowSelect" onClick={() => openCustomer(customer.id)} aria-label={`Select ${customer.name}`}>
                    <span className={classNames("checkCell", customer.id === selected.id && "checked")}>
                    {customer.id === selected.id && <Check size={13} />}
                    </span>
                    <span className="mono">{customer.id}</span>
                    <span>
                      <strong>{customer.name}</strong>
                      <small>{customer.email}</small>
                    </span>
                    <span><Tag>{customer.source}</Tag></span>
                    <span><Tag tone={customer.stageIndex >= 4 ? "success" : customer.stageIndex >= 2 ? "warn" : "neutral"}>{journeyStages[customer.stageIndex]}</Tag></span>
                    <span>{customer.followUp}</span>
                  </button>
                  <button className="rowMenuButton" aria-label={`Open actions for ${customer.name}`} onClick={(event) => openCustomerAction("customer-menu", customer, event)}>
                    <MoreVertical size={17} />
                  </button>
                </div>
              ))}
              {!filteredCustomers.length && (
                <div className="emptyTable">
                  <History size={22} />
                  <strong>No customers match the current filters.</strong>
                  <span>Clear the search or source filter to return to the full customer list.</span>
                  <button className="softButton" onClick={clearFilters}>Clear Filters</button>
                </div>
              )}
            </div>

            <div className="customerCards">
              {filteredCustomers.map((customer) => (
                <button
                  className={classNames("customerCard", customer.id === selected.id && "selected")}
                  key={customer.id}
                  onClick={() => openCustomer(customer.id)}
                >
                  <div>
                    <strong>{customer.name}</strong>
                    <span>{customer.id}</span>
                  </div>
                  <Tag>{customer.source}</Tag>
                  <div className="cardMeta">
                    <span>{journeyStages[customer.stageIndex]}</span>
                    <span>{customer.followUp}</span>
                  </div>
                </button>
              ))}
              {!filteredCustomers.length && (
                <div className="emptyTable">
                  <History size={22} />
                  <strong>No customers match the current filters.</strong>
                  <span>Clear the search or source filter to return to the full customer list.</span>
                  <button className="softButton" onClick={clearFilters}>Clear Filters</button>
                </div>
              )}
            </div>

            <div className="pagination">
              <span>
                {filteredCustomers.length
                  ? `Showing ${filteredCustomers.length} of ${customers.length} customers`
                  : `No matching customers out of ${customers.length}`}
              </span>
              <div>
                <button className="iconButton" disabled aria-label="Previous page"><ChevronLeft size={16} /></button>
                <button className="pageActive" aria-current="page" onClick={() => showNotice("Showing page 1 of 1 for the current customer list.")}>1</button>
                <button className="iconButton" disabled aria-label="Next page"><ChevronRight size={16} /></button>
              </div>
            </div>
          </section>

          <section className="panel detailPanel">
            <div className="customerTop">
              <div>
                <div className="nameLine">
                  <h1>{selected.name}</h1>
                  <Tag tone={selected.status === "Confirmed" ? "success" : selected.status === "New" ? "neutral" : "success"}>{selected.status}</Tag>
                </div>
                <p>{selected.id} <ClipboardCheck size={14} /></p>
              </div>
              <div className="actions">
                <button className="iconButton" aria-label="Edit customer" onClick={(event) => openCustomerAction("edit-customer", selected, event)}><Edit3 size={17} /></button>
                <button className="iconButton" aria-label="Email customer" onClick={(event) => openCustomerAction("email-customer", selected, event)}><Mail size={17} /></button>
                <button className="iconButton" aria-label="Call customer" onClick={(event) => openCustomerAction("call-customer", selected, event)}><Phone size={17} /></button>
                <button className="iconButton" aria-label="More customer actions" onClick={(event) => openCustomerAction("customer-menu", selected, event)}><MoreVertical size={17} /></button>
              </div>
            </div>

            <div className="contactLine">
              <span><Mail size={17} />{selected.email}</span>
              <span><Phone size={17} />{selected.phone}</span>
              <span><MapPin size={17} />{selected.location}</span>
            </div>

            <div className="statGrid">
              <Stat label="Total Events" value={selected.totalEvents} />
              <Stat label="Upcoming Events" value={selected.upcomingEvents} />
              <Stat label="Completed Events" value={selected.completedEvents} />
              <Stat label="Active Events" value={selected.activeEvents} />
              <Stat label="Event Value" value={formatMoney(selected.eventValue)} />
              <Stat label="Amount Paid" value={formatMoney(selected.paid)} tone="positive" />
              <Stat label="Amount Pending" value={formatMoney(selected.pending)} tone="negative" />
            </div>
          </section>
        </div>

        <section className="panel journeyPanel">
          <div className="panelHeader">
            <div className="titleLine"><Sparkles size={19} /><h2>Customer Event Journey</h2></div>
            <span className="muted">Current event: Wedding, 05 Jul 2024</span>
          </div>
          <div className="journey">
            {journeyStages.map((stage, index) => (
              <div className="stage" key={stage}>
                <div className={classNames("stageDot", index < selected.stageIndex && "done", index === selected.stageIndex && "current")}>
                  {index < selected.stageIndex ? <Check size={16} /> : index + 1}
                </div>
                <strong>{stage}</strong>
                <span>{index <= selected.stageIndex ? `${10 + index} May 2024` : "Pending"}</span>
              </div>
            ))}
          </div>
          <div className="journeyFooter">
            <span><strong>Current Stage:</strong> {journeyStages[selected.stageIndex]}</span>
            <span><strong>Next Step:</strong> {journeyStages[selected.stageIndex + 1] || "Collect feedback and close account"}</span>
            <button className="primaryButton" onClick={advanceStage}>Mark Stage Complete</button>
          </div>
        </section>

        <div className="lowerGrid">
          <section className="panel timelinePanel">
            <div className="tabs">
              <button className={classNames(tab === "history" && "active")} onClick={() => setTab("history")}>Event History</button>
              <button className={classNames(tab === "approvals" && "active")} onClick={() => setTab("approvals")}>Quotation & Approvals</button>
              <button className={classNames(tab === "communications" && "active")} onClick={() => setTab("communications")}>Communications</button>
            </div>
            {tab === "history" && <EventHistory events={selected.history} onViewDetails={(event) => showNotice(`Opened previous event details for ${event.name}.`)} />}
            {tab === "approvals" && <ApprovalList approvals={selected.approvals} />}
            {tab === "communications" && <CommunicationList communications={selected.communications} />}
          </section>

          <section className="panel financePanel">
            <div className="panelHeader compact"><div className="titleLine"><Banknote size={19} /><h2>Financial Tracking</h2></div></div>
            <FinanceRow label="Total Event Value" value={formatMoney(selected.eventValue)} />
            <FinanceRow label="Total Amount Paid" value={`${formatMoney(selected.paid)} (${paidPercent}%)`} tone="positive" />
            <FinanceRow label="Total Amount Pending" value={formatMoney(selected.pending)} tone="negative" />
            <FinanceRow label="Advance Received" value={formatMoney(selected.advance)} tone="positive" />
            <FinanceRow label="Discounts Provided" value={formatMoney(selected.discounts)} />
            <FinanceRow label="Refunds" value={formatMoney(selected.refunds)} />
            <div className="progressLabel"><span>{paidPercent}% Paid</span></div>
            <div className="progress"><span style={{ width: `${paidPercent}%` }} /></div>
          </section>

          <div className="sideStack">
            <section className="panel referralPanel">
              <div className="panelHeader compact"><div className="titleLine"><Handshake size={19} /><h2>Referral Management</h2></div></div>
              <div className="referralGrid">
                <Mini label="Referred By" value={selected.referredBy} note={selected.sourceType} onClick={(event) => openCustomerAction("referral-source", selected, event)} />
                <Mini label="Referrals Made" value={selected.referralsMade} note="View referrals" onClick={(event) => openCustomerAction("referrals-made", selected, event)} />
                <Mini label="Rewards Earned" value={formatMoney(selected.rewards)} note="Business-rule based" onClick={(event) => openCustomerAction("referral-rewards", selected, event)} />
                <Mini label="Payment Status" value={selected.referralPayment} note={`Payouts ${formatMoney(selected.referralPayouts)}`} onClick={(event) => openCustomerAction("referral-payment", selected, event)} />
              </div>
            </section>

            <section className="panel sourcePanel">
              <div className="panelHeader compact"><div className="titleLine"><CircleDollarSign size={19} /><h2>Source Performance</h2></div><span className="muted">This month</span></div>
              <div className="sourceBody">
                <div className="donut" />
                <div className="sourceRows">
                  {sourceMix.map((source) => (
                    <div key={source.label}>
                      <span><i style={{ background: source.color }} />{source.label}</span>
                      <strong>{source.value}</strong>
                      <small>{Math.round((source.value / 126) * 100)}%</small>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        <section className="panel notesPanel">
          <div className="notesTop">
            <div className="titleLine"><NotebookPen size={18} /><h2>Customer Planning Record</h2></div>
            <div className="actions">
              <Tag>{selected.loyaltyDiscount}</Tag>
              <button className="softButton" onClick={addNote}><Plus size={16} />Add Note</button>
            </div>
          </div>
          <div className="recordGrid">
            <RecordBlock title="Requirements & Expectations" items={[selected.expectations]} />
            <RecordBlock title="Contact Persons" items={selected.contacts} />
            <RecordBlock title="Documents" items={selected.documents} />
            <RecordBlock title="Recent Activities" items={selected.activities} />
          </div>
          <textarea
            value={noteDraft}
            onChange={(event) => setNoteDraft(event.target.value)}
            placeholder="Add a planning note, change request, package upgrade, guest update, cancellation, postponement, or feedback detail..."
          />
          <p className="noteText">{selected.notes}</p>
        </section>
          </>
        )}

        {activeSection === "investors" && (
          <InvestorDashboard
            investors={calculatedInvestors}
            selectedInvestor={selectedInvestor}
            events={calculatedEvents}
            stats={investorStats}
            investorTab={investorTab}
            setInvestorTab={setInvestorTab}
            setSelectedInvestorId={setSelectedInvestorId}
            createInvestor={createInvestor}
            editInvestor={editInvestor}
            addInvestorContribution={addInvestorContribution}
            processInvestorSettlement={processInvestorSettlement}
            addInvestorRecord={addInvestorRecord}
            verifyInvestorKyc={verifyInvestorKyc}
          />
        )}

        {activeSection === "vendors" && (
          <VendorDashboard
            vendors={calculatedVendors}
            selectedVendor={selectedVendor}
            events={calculatedEvents}
            stats={vendorStats}
            vendorTab={vendorTab}
            setVendorTab={setVendorTab}
            setSelectedVendorId={setSelectedVendorId}
            createVendor={createVendor}
            editVendor={editVendor}
            assignVendor={assignVendor}
            addVendorExpense={addVendorExpense}
            addVendorPayment={addVendorPayment}
            addVendorFeedback={addVendorFeedback}
            updateVendorStatus={updateVendorStatus}
            addVendorCategory={addVendorCategory}
          />
        )}

        {activeSection === "events" && (
          <EventDashboard
            events={calculatedEvents}
            selectedEvent={selectedEvent}
            customers={customers}
            customerMap={eventCustomers}
            stats={eventStats}
            eventTab={eventTab}
            setEventTab={setEventTab}
            setSelectedEventId={setSelectedEventId}
            createEvent={createEvent}
            editSelectedEvent={editSelectedEvent}
            addEventItem={addEventItem}
            approveLatestQuotation={approveLatestQuotation}
            markEventComplete={markEventComplete}
            closeOrArchiveEvent={closeOrArchiveEvent}
            cancelEvent={cancelEvent}
            recordFeedback={recordFeedback}
            updateEventProgress={updateEventProgress}
            processSettlements={processSettlements}
          />
        )}
        {activeSection === "settings" && (
          <SettingsDashboard
            settings={settings}
            onUpdateSetting={updateSetting}
            onUpdateGroup={updateSettingGroup}
            onAddTemplate={addSettingsTemplate}
            onRunAudit={runSettingsAudit}
            onSave={saveSettings}
            onReset={resetSettings}
          />
        )}
        {notice && (
          <div className="toast" role="status">
            <span>{notice}</span>
            <button className="iconButton" aria-label="Dismiss message" onClick={() => setNotice("")}>×</button>
          </div>
        )}
      </main>
    </div>
  );
}

function Metric({ icon, label, value, tone }) {
  return <div className={classNames("metric", tone)}>{icon}<span>{label}</span><strong>{value}</strong></div>;
}

function Tag({ children, tone }) {
  return <span className={classNames("tag", tone)}>{children}</span>;
}

function Stat({ label, value, tone }) {
  return <div className="stat"><span>{label}</span><strong className={tone}>{value}</strong></div>;
}

function MainDashboard({ customers, activeEvents, upcomingEvents, completedEvents, totalCustomerValue, totalPending, onOpen, onOpenPriority }) {
  const sections = [
    {
      id: "customers",
      icon: <UsersRound size={24} />,
      title: "Customers",
      description: "Customer records, event history, referrals, source tracking, approvals, communication, and financial status.",
      metrics: [`${customers.length} customers`, `${activeEvents} active events`, `${formatMoney(totalPending)} pending`]
    },
    {
      id: "investors",
      icon: <Building2 size={24} />,
      title: "Investors",
      description: "Investor relationships, commitments, funding updates, referral influence, and payout oversight.",
      metrics: ["14 active", formatMoney(18500000), "6 follow-ups"]
    },
    {
      id: "vendors",
      icon: <Store size={24} />,
      title: "Vendors",
      description: "Vendor onboarding, rate cards, assignments, settlement tracking, performance, and service categories.",
      metrics: ["86 vendors", "24 assignments", "3 alerts"]
    },
    {
      id: "events",
      icon: <CalendarDays size={24} />,
      title: "Events",
      description: "Event pipeline, planning progress, approvals, guest changes, vendor tasks, execution, closure, and feedback.",
      metrics: [`${activeEvents} active`, `${upcomingEvents} upcoming`, `${completedEvents} completed`]
    }
  ];

  return (
    <section className="mainDashboard">
      <div className="dashboardHeader">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Operate the event business from one control center, then drill into each section for detailed management.</p>
        </div>
        <div className="dashboardValue">
          <span>Total pipeline value</span>
          <strong>{formatMoney(totalCustomerValue)}</strong>
        </div>
      </div>

      <div className="metricsStrip dashboardMetrics">
        <Metric icon={<UsersRound size={18} />} label="Customers" value={customers.length} />
        <Metric icon={<CalendarDays size={18} />} label="Active Events" value={activeEvents} />
        <Metric icon={<IndianRupee size={18} />} label="Pipeline Value" value={formatMoney(totalCustomerValue)} />
        <Metric icon={<WalletCards size={18} />} label="Pending" value={formatMoney(totalPending)} tone="danger" />
      </div>

      <div className="sectionGrid">
        {sections.map((section) => (
          <button className="sectionCard" key={section.id} onClick={() => onOpen(section.id)}>
            <div className="sectionIcon">{section.icon}</div>
            <div>
              <h2>{section.title}</h2>
              <p>{section.description}</p>
            </div>
            <div className="sectionMetrics">
              {section.metrics.map((metric) => <span key={metric}>{metric}</span>)}
            </div>
            <span className="openSection">Open {section.title} <ArrowRight size={15} /></span>
          </button>
        ))}
      </div>

      <div className="dashboardRows">
        <section className="panel">
          <div className="panelHeader compact"><div className="titleLine"><History size={19} /><h2>Recent Operational Activity</h2></div></div>
          <div className="listStack">
            <div className="listItem"><ClipboardCheck size={18} /><div><strong>Quotation Q-248 approved</strong><span>Rohit & Priya Sharma moved toward confirmation.</span></div><small>Today</small></div>
            <div className="listItem"><Store size={18} /><div><strong>Vendor assignment pending</strong><span>Saffron Caterers settlement needs review.</span></div><small>2h</small></div>
            <div className="listItem"><Building2 size={18} /><div><strong>Investor follow-up due</strong><span>Apex Growth Partners requested updated event pipeline.</span></div><small>4h</small></div>
          </div>
        </section>

        <section className="panel">
          <div className="panelHeader compact"><div className="titleLine"><Sparkles size={19} /><h2>Priority Work</h2></div></div>
          <div className="priorityList">
            <Mini label="Customer approvals" value="5 pending" note="Quotations and designs" onClick={() => onOpenPriority("approvals")} />
            <Mini label="Event changes" value="3 requests" note="Guest and package updates" onClick={() => onOpenPriority("changes")} />
            <Mini label="Payments" value={formatMoney(totalPending)} note="Pending collections" onClick={() => onOpenPriority("payments")} />
            <Mini label="Follow-ups" value="11 due" note="Across all sections" onClick={() => onOpenPriority("followups")} />
          </div>
        </section>
      </div>
    </section>
  );
}

function SettingsDashboard({ settings, onUpdateSetting, onUpdateGroup, onAddTemplate, onRunAudit, onSave, onReset }) {
  const [templateDraft, setTemplateDraft] = useState("Contract approval checklist");
  const approvalRules = [
    "Quotation approval required before event confirmation",
    `${settings.minimumAdvancePercent}% advance gate before auto-confirmation`,
    `${settings.corporateRepaymentDays} day corporate investor repayment window`,
    `${settings.referralRewardPercent}% customer referral incentive`
  ];

  return (
    <section className="settingsDashboard">
      <div className="eventsHero panel">
        <div>
          <h1>Settings</h1>
          <p>Control admin roles, approval rules, business rules, notifications, document templates, dashboard preferences, and compliance history.</p>
        </div>
        <div className="eventSummaryTiles">
          <Mini label="Admin Roles" value="4" note={settings.role} />
          <Mini label="Approval Rules" value={approvalRules.length} note="Business controlled" />
          <Mini label="Templates" value={settings.templates.length} note={settings.documentTemplate} />
          <Mini label="Automations" value="12" note={settings.notificationCadence} />
        </div>
      </div>

      <div className="settingsShell">
        <section className="panel settingsSidePanel">
          <div className="panelHeader compact"><div className="titleLine"><Settings size={18} /><h2>Administration</h2></div></div>
          <div className="settingsNavList">
            {["Roles & Permissions", "Business Rules", "Notifications", "Templates", "Audit"].map((item, index) => (
              <button key={item} onClick={() => {
                document.querySelector(`[data-settings-card="${item}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                if (index === 4) onRunAudit();
              }}>
                <span>{item}</span>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
          <div className="settingsActions">
            <button className="primaryButton" onClick={onSave}><Check size={16} />Save Settings</button>
            <button className="softButton" onClick={onReset}>Reset Defaults</button>
          </div>
        </section>

        <section className="panel settingsMainPanel">
          <div className="eventDetailHeader">
            <div>
              <div className="nameLine"><h1>Business Configuration</h1><Tag tone="success">Active</Tag></div>
              <p>Changes are logged immediately and reflected across dashboard controls.</p>
            </div>
            <div className="eventHeaderActions">
              <button className="softButton" onClick={onRunAudit}>Run Audit Check</button>
              <button className="primaryButton" onClick={onSave}>Save Settings</button>
            </div>
          </div>

          <div className="settingsGrid">
            <section className="eventCollection" data-settings-card="Roles & Permissions">
              <h3>Roles & Permissions</h3>
              <label className="eventEditField">
                <span>Active Role</span>
                <select value={settings.role} onChange={(event) => onUpdateSetting("role", event.target.value, "Active role")}>
                  {["Super Admin", "Operations Admin", "Finance Admin", "Planning Coordinator"].map((role) => <option key={role}>{role}</option>)}
                </select>
              </label>
              <SettingToggle label="Create and edit customers" checked={settings.permissions.customerCreate} onChange={(value) => onUpdateGroup("permissions", "customerCreate", value, "Customer create permission")} />
              <SettingToggle label="Finance and payment access" checked={settings.permissions.financeAccess} onChange={(value) => onUpdateGroup("permissions", "financeAccess", value, "Finance access")} />
              <SettingToggle label="Vendor recommendation override" checked={settings.permissions.vendorOverride} onChange={(value) => onUpdateGroup("permissions", "vendorOverride", value, "Vendor override")} />
              <SettingToggle label="Investor report generation" checked={settings.permissions.investorReports} onChange={(value) => onUpdateGroup("permissions", "investorReports", value, "Investor reports")} />
              <SettingToggle label="Settings audit access" checked={settings.permissions.settingsAudit} onChange={(value) => onUpdateGroup("permissions", "settingsAudit", value, "Settings audit access")} />
            </section>

            <section className="eventCollection" data-settings-card="Business Rules">
              <h3>Business Rules</h3>
              <label className="eventEditField">
                <span>Referral Reward Percent</span>
                <input type="number" min="0" max="25" value={settings.referralRewardPercent} onChange={(event) => onUpdateSetting("referralRewardPercent", Number(event.target.value), "Referral reward percent")} />
              </label>
              <label className="eventEditField">
                <span>Minimum Advance Percent</span>
                <input type="number" min="0" max="100" value={settings.minimumAdvancePercent} onChange={(event) => onUpdateSetting("minimumAdvancePercent", Number(event.target.value), "Minimum advance percent")} />
              </label>
              <label className="eventEditField">
                <span>Corporate Repayment Days</span>
                <input type="number" min="1" max="180" value={settings.corporateRepaymentDays} onChange={(event) => onUpdateSetting("corporateRepaymentDays", Number(event.target.value), "Corporate repayment days")} />
              </label>
              <div className="eventCollectionList">
                {approvalRules.map((rule) => <span key={rule}>{rule}</span>)}
              </div>
            </section>

            <section className="eventCollection" data-settings-card="Notifications">
              <h3>Notifications</h3>
              <label className="eventEditField">
                <span>Cadence</span>
                <select value={settings.notificationCadence} onChange={(event) => onUpdateSetting("notificationCadence", event.target.value, "Notification cadence")}>
                  {["Instant alerts", "Daily digest + critical alerts", "Weekly operations digest"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <SettingToggle label="Payment reminders" checked={settings.notifications.paymentReminders} onChange={(value) => onUpdateGroup("notifications", "paymentReminders", value, "Payment reminders")} />
              <SettingToggle label="Approval alerts" checked={settings.notifications.approvalAlerts} onChange={(value) => onUpdateGroup("notifications", "approvalAlerts", value, "Approval alerts")} />
              <SettingToggle label="Event change alerts" checked={settings.notifications.eventChangeAlerts} onChange={(value) => onUpdateGroup("notifications", "eventChangeAlerts", value, "Event change alerts")} />
              <SettingToggle label="Vendor due alerts" checked={settings.notifications.vendorDueAlerts} onChange={(value) => onUpdateGroup("notifications", "vendorDueAlerts", value, "Vendor due alerts")} />
            </section>

            <section className="eventCollection" data-settings-card="Templates">
              <h3>Documents & Templates</h3>
              <label className="eventEditField">
                <span>Default Template</span>
                <select value={settings.documentTemplate} onChange={(event) => onUpdateSetting("documentTemplate", event.target.value, "Default template")}>
                  {settings.templates.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <InlineAdder label="Add Template" value={templateDraft} onChange={setTemplateDraft} onAdd={() => onAddTemplate(templateDraft)} />
              <div className="eventCollectionList">
                {settings.templates.map((template) => <span key={template}>{template}</span>)}
              </div>
            </section>

            <section className="eventCollection" data-settings-card="Dashboard Preferences">
              <h3>Dashboard Preferences</h3>
              <label className="eventEditField">
                <span>Density</span>
                <select value={settings.dashboardDensity} onChange={(event) => onUpdateSetting("dashboardDensity", event.target.value, "Dashboard density")}>
                  {["Compact", "Comfortable", "Expanded"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="eventEditField">
                <span>Default Landing</span>
                <select value={settings.defaultLanding} onChange={(event) => onUpdateSetting("defaultLanding", event.target.value, "Default landing")}>
                  {["Dashboard", "Customers", "Events", "Vendors", "Investors"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="eventEditField">
                <span>Audit Retention</span>
                <select value={settings.auditRetention} onChange={(event) => onUpdateSetting("auditRetention", event.target.value, "Audit retention")}>
                  {["Permanent", "7 years", "5 years"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </section>

            <section className="eventCollection" data-settings-card="Audit">
              <h3>Audit & Compliance</h3>
              <div className="eventCollectionList settingsAuditList">
                {settings.audit.slice(0, 8).map((item, index) => <span key={`${item}-${index}`}>{item}</span>)}
              </div>
              <button className="softButton" onClick={onRunAudit}>Run Audit Check</button>
            </section>
          </div>
        </section>
      </div>
    </section>
  );
}

function SettingToggle({ label, checked, onChange }) {
  return (
    <label className="settingToggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function EventDashboard({
  events,
  selectedEvent,
  customers,
  customerMap,
  stats,
  eventTab,
  setEventTab,
  setSelectedEventId,
  createEvent,
  editSelectedEvent,
  addEventItem,
  approveLatestQuotation,
  markEventComplete,
  closeOrArchiveEvent,
  cancelEvent,
  recordFeedback,
  updateEventProgress,
  processSettlements
}) {
  const [form, setForm] = useState({
    name: "",
    customerId: customers[0]?.id || "",
    type: "Social Event",
    date: "",
    venue: "",
    manager: eventManagers[0],
    estimatedBudget: "",
    estimatedRevenue: ""
  });
  const [drafts, setDrafts] = useState({
    document: "",
    staff: staffPool[0],
    vendor: vendorPool[0],
    investor: investorPool[0],
    investorAmount: "250000",
    quotation: "1000000",
    paymentLabel: "Advance",
    paymentAmount: "500000",
    expenseCategory: "Vendor",
    expenseDescription: "New expense",
    expenseAmount: "50000",
    expenseReceipt: "receipt.pdf",
    task: "New event task",
    milestone: "New milestone",
    cancelReason: "",
    feedback: selectedEvent.feedback || ""
  });
  const customer = customerMap[selectedEvent.customerId];
  const canEdit = ["Draft", "Planning"].includes(selectedEvent.status);
  const advancePercent = selectedEvent.revenue ? Math.round(selectedEvent.advanceRatio * 100) : 0;
  const canConfirm = selectedEvent.hasApprovedQuote && advancePercent >= 20;
  const canComplete = ["Confirmed", "Planning"].includes(selectedEvent.status);

  function updateDraft(field, value) {
    setDrafts((current) => ({ ...current, [field]: value }));
  }

  function submitEvent(event) {
    event.preventDefault();
    if (!form.name || !form.customerId || !form.type || !form.date || !form.venue) return;
    createEvent(form);
    setForm((current) => ({ ...current, name: "", date: "", venue: "", estimatedBudget: "", estimatedRevenue: "" }));
  }

  return (
    <section className="eventsDashboard">
      <div className="eventsHero panel">
        <div>
          <h1>Events Dashboard</h1>
          <p>Single event control center for creation, assignments, quotations, payments, budgets, expenses, tasks, lifecycle, audit, settlement, and closure.</p>
        </div>
        <div className="eventSummaryTiles">
          <Mini label="Active Events" value={stats.active} note="Draft, planning, confirmed" />
          <Mini label="Completed / Archived" value={stats.completed} note="Reference-ready" />
          <Mini label="Total Revenue" value={formatMoney(stats.revenue)} note="Approved quotations" />
          <Mini label="Total Expenses" value={formatMoney(stats.expenses)} note="Recorded costs" />
        </div>
      </div>

      <div className="eventShell">
        <section className="panel eventCreatePanel">
          <div className="panelHeader compact"><div className="titleLine"><Plus size={18} /><h2>Create Event</h2></div></div>
          <form className="eventForm" onSubmit={submitEvent}>
            <label>Event Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
            <label>Customer<select value={form.customerId} onChange={(event) => setForm({ ...form, customerId: event.target.value })} required>{customers.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
            <label>Event Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>{eventTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Event Date<input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></label>
            <label>Venue<input value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} required /></label>
            <label>Event Manager<select value={form.manager} onChange={(event) => setForm({ ...form, manager: event.target.value })}>{eventManagers.map((manager) => <option key={manager}>{manager}</option>)}</select></label>
            <label>Estimated Revenue<input type="number" value={form.estimatedRevenue} onChange={(event) => setForm({ ...form, estimatedRevenue: event.target.value })} /></label>
            <label>Estimated Budget<input type="number" value={form.estimatedBudget} onChange={(event) => setForm({ ...form, estimatedBudget: event.target.value })} /></label>
            <button className="primaryButton" type="submit"><Plus size={16} />Create Draft Event</button>
          </form>
        </section>

        <section className="panel eventListPanel">
          <div className="panelHeader compact"><div className="titleLine"><CalendarDays size={18} /><h2>Event Register</h2></div><span className="muted">{events.length} events</span></div>
          <div className="eventList">
            {events.map((event) => (
              <button className={classNames("eventListItem", event.id === selectedEvent.id && "selected")} key={event.id} onClick={() => setSelectedEventId(event.id)}>
                <span><strong>{event.name}</strong><small>{event.id} | {customerMap[event.customerId]?.name}</small></span>
                <Tag tone={event.status === "Confirmed" || event.status === "Completed" ? "success" : event.status === "Cancelled" ? "warn" : "neutral"}>{event.status}</Tag>
                <small>{event.date} | {event.venue}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel eventMainPanel">
          <div className="eventDetailHeader">
            <div>
              <div className="nameLine"><h1>{selectedEvent.name}</h1><Tag tone={selectedEvent.status === "Confirmed" || selectedEvent.status === "Completed" ? "success" : selectedEvent.status === "Cancelled" ? "warn" : "neutral"}>{selectedEvent.status}</Tag></div>
              <p>{selectedEvent.id} | {selectedEvent.type} | {selectedEvent.date} | {selectedEvent.venue}</p>
            </div>
            <div className="eventHeaderActions">
              <button className="softButton" onClick={approveLatestQuotation}>Approve Quote</button>
              <button className="softButton" onClick={() => addEventItem("payment", { label: drafts.paymentLabel, amount: drafts.paymentAmount })}>Add Payment</button>
              <button className="primaryButton" onClick={markEventComplete} disabled={!canComplete}>Complete Event</button>
            </div>
          </div>

          <div className="eventRuleStrip">
            <Mini label="Quotation Gate" value={selectedEvent.hasApprovedQuote ? "Approved" : "Blocked"} note="Required before confirm" />
            <Mini label="Advance Gate" value={`${advancePercent}%`} note="Minimum 20% required" />
            <Mini label="Auto Confirmation" value={canConfirm ? "Ready" : "Not ready"} note="System controlled" />
            <Mini label="Profit / Loss" value={formatMoney(selectedEvent.profit)} note={selectedEvent.profit >= 0 ? "Estimated profit" : "Estimated loss"} />
          </div>

          <div className="tabs eventTabs">
            {["overview", "people", "finance", "work", "lifecycle", "reports"].map((item) => (
              <button key={item} className={classNames(eventTab === item && "active")} onClick={() => setEventTab(item)}>{item[0].toUpperCase() + item.slice(1)}</button>
            ))}
          </div>

          {eventTab === "overview" && (
            <div className="eventTabBody">
              <div className="eventInfoGrid">
                <EditableEventField label="Event Name" value={selectedEvent.name} disabled={!canEdit} onSave={(value) => editSelectedEvent("name", value)} />
                <EditableEventField label="Event Date" value={selectedEvent.date} disabled={!canEdit} type="date" onSave={(value) => editSelectedEvent("date", value)} />
                <EditableEventField label="Venue" value={selectedEvent.venue} disabled={!canEdit} onSave={(value) => editSelectedEvent("venue", value)} />
                <label className="eventEditField"><span>Event Manager</span><select value={selectedEvent.manager} disabled={!canEdit} onChange={(event) => editSelectedEvent("manager", event.target.value)}>{eventManagers.map((manager) => <option key={manager}>{manager}</option>)}</select></label>
              </div>
              <div className="recordGrid">
                <RecordBlock title="Customer Details" items={[customer?.name, customer?.email, customer?.phone].filter(Boolean)} />
                <RecordBlock title="Documents & Attachments" items={selectedEvent.documents} />
                <RecordBlock title="Status History" items={selectedEvent.statusHistory} />
                <RecordBlock title="Audit History" items={selectedEvent.audit.slice(0, 5)} />
              </div>
              <InlineAdder label="Upload Document" value={drafts.document} onChange={(value) => updateDraft("document", value)} onAdd={() => addEventItem("document", drafts.document || "event-document.pdf")} />
            </div>
          )}

          {eventTab === "people" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Supporting Staff" items={selectedEvent.staff.map((item) => `${item.name} - ${item.paymentStatus}`)} control={<InlineSelectAdder value={drafts.staff} options={staffPool} onChange={(value) => updateDraft("staff", value)} onAdd={() => addEventItem("staff", drafts.staff)} />} />
              <EventCollection title="Vendors" items={selectedEvent.vendors.map((item) => `${item.name} - ${item.paymentStatus} - ${formatMoney(item.cost)}`)} control={<InlineSelectAdder value={drafts.vendor} options={vendorPool} onChange={(value) => updateDraft("vendor", value)} onAdd={() => addEventItem("vendor", drafts.vendor)} />} />
              <EventCollection title="Investors" items={selectedEvent.investors.map((item) => `${item.name} - ${formatMoney(item.amount)} - ${item.settlementStatus}`)} control={<div className="inlineAdder"><select value={drafts.investor} onChange={(event) => updateDraft("investor", event.target.value)}>{investorPool.map((item) => <option key={item}>{item}</option>)}</select><input type="number" value={drafts.investorAmount} onChange={(event) => updateDraft("investorAmount", event.target.value)} /><button className="softButton" onClick={() => addEventItem("investor", { name: drafts.investor, amount: drafts.investorAmount })}>Add</button></div>} />
            </div>
          )}

          {eventTab === "finance" && (
            <div className="eventTabBody">
              <div className="financeMatrix">
                <FinanceRow label="Total Revenue" value={formatMoney(selectedEvent.revenue)} tone="positive" />
                <FinanceRow label="Customer Paid" value={`${formatMoney(selectedEvent.customerPaid)} (${advancePercent}%)`} tone="positive" />
                <FinanceRow label="Investor Contributions" value={formatMoney(selectedEvent.investorTotal)} />
                <FinanceRow label="Estimated Budget" value={formatMoney(selectedEvent.estimatedBudget)} />
                <FinanceRow label="Total Expenses" value={formatMoney(selectedEvent.totalExpenses)} tone="negative" />
                <FinanceRow label="Estimated Profit / Loss" value={formatMoney(selectedEvent.profit)} tone={selectedEvent.profit >= 0 ? "positive" : "negative"} />
              </div>
              <div className="eventColumns">
                <EventCollection title="Quotation Version History" items={selectedEvent.quotations.map((quote) => `${quote.version} - ${formatMoney(quote.amount)} - ${quote.approved ? "Approved" : "Pending"}`)} control={<InlineAdder label="Add Quotation" type="number" value={drafts.quotation} onChange={(value) => updateDraft("quotation", value)} onAdd={() => addEventItem("quotation", drafts.quotation)} />} />
                <EventCollection title="Expenses & Receipts" items={selectedEvent.expenses.map((expense) => `${expense.category}: ${expense.description} - ${formatMoney(expense.amount)} - ${expense.receipt}`)} control={<div className="expenseAdder"><select value={drafts.expenseCategory} onChange={(event) => updateDraft("expenseCategory", event.target.value)}>{expenseCategories.map((item) => <option key={item}>{item}</option>)}</select><input value={drafts.expenseDescription} onChange={(event) => updateDraft("expenseDescription", event.target.value)} /><input type="number" value={drafts.expenseAmount} onChange={(event) => updateDraft("expenseAmount", event.target.value)} /><input value={drafts.expenseReceipt} onChange={(event) => updateDraft("expenseReceipt", event.target.value)} /><button className="softButton" onClick={() => addEventItem("expense", { category: drafts.expenseCategory, description: drafts.expenseDescription, amount: drafts.expenseAmount, receipt: drafts.expenseReceipt })}>Add Expense</button></div>} />
              </div>
            </div>
          )}

          {eventTab === "work" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Tasks" items={selectedEvent.tasks.map((task) => `${task.title} - ${task.owner} - ${task.status}`)} control={<><InlineAdder label="Add Task" value={drafts.task} onChange={(value) => updateDraft("task", value)} onAdd={() => addEventItem("task", drafts.task)} /><button className="softButton" onClick={() => updateEventProgress("task")}>Complete First Task</button></>} />
              <EventCollection title="Checklists & Milestones" items={selectedEvent.milestones.map((item) => `${item.done ? "Done" : "Open"} - ${item.title}`)} control={<><InlineAdder label="Add Milestone" value={drafts.milestone} onChange={(value) => updateDraft("milestone", value)} onAdd={() => addEventItem("milestone", drafts.milestone)} /><button className="softButton" onClick={() => updateEventProgress("milestone")}>Complete First Milestone</button></>} />
            </div>
          )}

          {eventTab === "lifecycle" && (
            <div className="eventTabBody">
              <div className="eventLifecycle">
                <button className="softButton" onClick={() => closeOrArchiveEvent("Planning")}>Move to Planning</button>
                <button className="softButton" onClick={markEventComplete} disabled={!canComplete}>Mark Completed</button>
                <button className="softButton" onClick={() => closeOrArchiveEvent("Closed")}>Close Event</button>
                <button className="softButton" onClick={() => closeOrArchiveEvent("Archived")}>Archive Event</button>
              </div>
              <div className="cancelBox">
                <input value={drafts.cancelReason} onChange={(event) => updateDraft("cancelReason", event.target.value)} placeholder="Mandatory cancellation reason" />
                <button className="softButton" onClick={() => cancelEvent(drafts.cancelReason)}>Cancel Event</button>
              </div>
              <textarea value={drafts.feedback} onChange={(event) => updateDraft("feedback", event.target.value)} placeholder="Record customer feedback after event completion..." />
              <button className="primaryButton" onClick={() => recordFeedback(drafts.feedback)}>Save Feedback</button>
              <div className="recordGrid">
                <RecordBlock title="Status History" items={selectedEvent.statusHistory} />
                <RecordBlock title="Audit History" items={selectedEvent.audit} />
                <RecordBlock title="Cancellation Reason" items={[selectedEvent.cancellationReason || "No cancellation recorded"]} />
                <RecordBlock title="Customer Feedback" items={[selectedEvent.feedback || "No feedback recorded"]} />
              </div>
            </div>
          )}

          {eventTab === "reports" && (
            <div className="eventTabBody">
              <div className="reportPanel">
                <h2>Event Summary & Closure Report</h2>
                <p>{selectedEvent.name} for {customer?.name} has revenue of {formatMoney(selectedEvent.revenue)}, expenses of {formatMoney(selectedEvent.totalExpenses)}, and final/estimated profitability of {formatMoney(selectedEvent.profit)}.</p>
                <p>Corporate investor repayment eligibility: {selectedEvent.investorRepaymentDate}</p>
              </div>
              <div className="financeMatrix">
                <FinanceRow label="Customer Payments" value={formatMoney(selectedEvent.customerPaid)} />
                <FinanceRow label="Investor Contributions" value={formatMoney(selectedEvent.investorTotal)} />
                <FinanceRow label="Vendor Costs" value={formatMoney(selectedEvent.vendors.reduce((sum, item) => sum + item.cost, 0))} />
                <FinanceRow label="Staff Costs" value={formatMoney(selectedEvent.staff.length * 15000)} />
                <FinanceRow label="Other Expenses" value={formatMoney(selectedEvent.expenses.filter((item) => item.category !== "Vendor").reduce((sum, item) => sum + item.amount, 0))} />
                <FinanceRow label="Net Profit / Loss" value={formatMoney(selectedEvent.profit)} tone={selectedEvent.profit >= 0 ? "positive" : "negative"} />
              </div>
              <EventCollection title="Post-event Settlements" control={<button className="softButton" onClick={processSettlements}>Process Settlements</button>} items={[
                ...selectedEvent.vendors.map((item) => `Vendor: ${item.name} - ${item.settlement}`),
                ...selectedEvent.staff.map((item) => `Staff: ${item.name} - ${item.paymentStatus}`),
                ...selectedEvent.investors.map((item) => `Investor: ${item.name} - ${item.settlementStatus}`)
              ]} />
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

function EditableEventField({ label, value, onSave, disabled, type = "text" }) {
  return (
    <label className="eventEditField">
      <span>{label}</span>
      <input type={type} value={value} disabled={disabled} onChange={(event) => onSave(event.target.value)} />
    </label>
  );
}

function InlineAdder({ label, value, onChange, onAdd, type = "text" }) {
  return (
    <div className="inlineAdder">
      <input aria-label={label} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
      <button className="softButton" onClick={onAdd}>{label}</button>
    </div>
  );
}

function InlineSelectAdder({ value, options, onChange, onAdd }) {
  return (
    <div className="inlineAdder">
      <select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((item) => <option key={item}>{item}</option>)}</select>
      <button className="softButton" onClick={onAdd}>Add</button>
    </div>
  );
}

function EventCollection({ title, items, control }) {
  return (
    <section className="eventCollection">
      <h3>{title}</h3>
      {control}
      <div className="eventCollectionList">
        {items.length ? items.map((item, index) => <span key={`${title}-${index}-${item}`}>{item}</span>) : <span>No records yet.</span>}
      </div>
    </section>
  );
}

function InvestorDashboard({
  investors,
  selectedInvestor,
  events,
  stats,
  investorTab,
  setInvestorTab,
  setSelectedInvestorId,
  createInvestor,
  editInvestor,
  addInvestorContribution,
  processInvestorSettlement,
  addInvestorRecord,
  verifyInvestorKyc
}) {
  const [form, setForm] = useState({
    name: "",
    type: "Strategic Investor",
    contact: "",
    email: "",
    phone: "",
    committed: "",
    expectedReturn: "12",
    risk: "Medium",
    source: "",
    followUp: ""
  });
  const [drafts, setDrafts] = useState({
    eventId: events[0]?.id || "",
    amount: "250000",
    document: "investor-document.pdf",
    referral: "New investor-sourced lead",
    communication: "Follow-up discussion logged",
    note: "Investor note"
  });

  function updateDraft(field, value) {
    setDrafts((current) => ({ ...current, [field]: value }));
  }

  function submitInvestor(event) {
    event.preventDefault();
    if (!form.name || !form.contact || !form.email || !form.phone || !form.committed) return;
    createInvestor(form);
    setForm((current) => ({ ...current, name: "", contact: "", email: "", phone: "", committed: "", source: "", followUp: "" }));
  }

  return (
    <section className="investorDashboard">
      <div className="eventsHero panel">
        <div>
          <h1>Investor Dashboard</h1>
          <p>Manage investor onboarding, commitments, event allocations, contribution settlements, referrals, documents, communications, and financial exposure from one workspace.</p>
        </div>
        <div className="eventSummaryTiles">
          <Mini label="Active Investors" value={stats.active} note="KYC-ready relationships" />
          <Mini label="Committed Capital" value={formatMoney(stats.committed)} note="Total mandates" />
          <Mini label="Deployed Capital" value={formatMoney(stats.deployed)} note="Event allocations" />
          <Mini label="Pending Settlement" value={formatMoney(stats.pendingSettlement)} note="Open repayments" />
        </div>
      </div>

      <div className="investorShell">
        <section className="panel investorCreatePanel">
          <div className="panelHeader compact"><div className="titleLine"><Plus size={18} /><h2>Create Investor</h2></div></div>
          <form className="eventForm" onSubmit={submitInvestor}>
            <label>Investor Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
            <label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option>Strategic Investor</option><option>Family Office</option><option>Venture Partner</option><option>Angel Investor</option></select></label>
            <label>Contact Person<input value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} required /></label>
            <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
            <label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label>
            <label>Committed Capital<input type="number" value={form.committed} onChange={(event) => setForm({ ...form, committed: event.target.value })} required /></label>
            <label>Expected Return %<input type="number" value={form.expectedReturn} onChange={(event) => setForm({ ...form, expectedReturn: event.target.value })} /></label>
            <label>Risk Profile<select value={form.risk} onChange={(event) => setForm({ ...form, risk: event.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label>Source<input value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })} /></label>
            <label>Follow-up Date<input type="date" value={form.followUp} onChange={(event) => setForm({ ...form, followUp: event.target.value })} /></label>
            <button className="primaryButton" type="submit"><Plus size={16} />Create Investor</button>
          </form>
        </section>

        <section className="panel investorListPanel">
          <div className="panelHeader compact"><div className="titleLine"><Building2 size={18} /><h2>Investor Register</h2></div><span className="muted">{investors.length} investors</span></div>
          <div className="eventList">
            {investors.map((investor) => (
              <button className={classNames("eventListItem", investor.id === selectedInvestor.id && "selected")} key={investor.id} onClick={() => setSelectedInvestorId(investor.id)}>
                <span><strong>{investor.name}</strong><small>{investor.id} | {investor.type}</small></span>
                <Tag tone={investor.status === "Active" ? "success" : investor.status === "Prospect" ? "neutral" : "warn"}>{investor.status}</Tag>
                <small>{formatMoney(investor.deployed)} deployed | {investor.kycStatus} KYC</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel investorMainPanel">
          <div className="eventDetailHeader">
            <div>
              <div className="nameLine"><h1>{selectedInvestor.name}</h1><Tag tone={selectedInvestor.status === "Active" ? "success" : "neutral"}>{selectedInvestor.status}</Tag></div>
              <p>{selectedInvestor.id} | {selectedInvestor.type} | {selectedInvestor.contact} | {selectedInvestor.email}</p>
            </div>
            <div className="eventHeaderActions">
              <button className="softButton" onClick={verifyInvestorKyc}>Verify KYC</button>
              <button className="softButton" onClick={() => addInvestorContribution(drafts.eventId, drafts.amount)}>Allocate Funds</button>
              <button className="primaryButton" onClick={processInvestorSettlement}>Process Settlement</button>
            </div>
          </div>

          <div className="eventRuleStrip">
            <Mini label="Committed" value={formatMoney(selectedInvestor.committed)} note="Investor mandate" />
            <Mini label="Available" value={formatMoney(selectedInvestor.availableCommitment)} note="Not yet deployed" />
            <Mini label="Projected Return" value={formatMoney(selectedInvestor.projectedReturn)} note={`${selectedInvestor.expectedReturn}% target`} />
            <Mini label="Pending Settlement" value={formatMoney(selectedInvestor.pendingSettlement)} note="Contribution exposure" />
          </div>

          <div className="tabs eventTabs">
            {["overview", "allocations", "settlements", "records"].map((item) => (
              <button key={item} className={classNames(investorTab === item && "active")} onClick={() => setInvestorTab(item)}>{item[0].toUpperCase() + item.slice(1)}</button>
            ))}
          </div>

          {investorTab === "overview" && (
            <div className="eventTabBody">
              <div className="eventInfoGrid">
                <EditableEventField label="Investor Name" value={selectedInvestor.name} onSave={(value) => editInvestor("name", value)} />
                <EditableEventField label="Contact Person" value={selectedInvestor.contact} onSave={(value) => editInvestor("contact", value)} />
                <EditableEventField label="Committed Capital" type="number" value={selectedInvestor.committed} onSave={(value) => editInvestor("committed", value)} />
                <EditableEventField label="Expected Return %" type="number" value={selectedInvestor.expectedReturn} onSave={(value) => editInvestor("expectedReturn", value)} />
              </div>
              <div className="recordGrid">
                <RecordBlock title="Contact Details" items={[selectedInvestor.email, selectedInvestor.phone, selectedInvestor.source]} />
                <RecordBlock title="Investor Profile" items={[selectedInvestor.type, `${selectedInvestor.risk} risk`, `${selectedInvestor.kycStatus} KYC`]} />
                <RecordBlock title="Documents" items={selectedInvestor.documents} />
                <RecordBlock title="Audit History" items={selectedInvestor.audit.slice(0, 5)} />
              </div>
            </div>
          )}

          {investorTab === "allocations" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Event Contributions" items={selectedInvestor.contributions.map((item) => `${item.eventName} - ${formatMoney(item.amount)} - ${item.status} - ${item.settlementStatus}`)} control={<div className="inlineAdder"><select value={drafts.eventId} onChange={(event) => updateDraft("eventId", event.target.value)}>{events.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><input type="number" value={drafts.amount} onChange={(event) => updateDraft("amount", event.target.value)} /><button className="softButton" onClick={() => addInvestorContribution(drafts.eventId, drafts.amount)}>Allocate</button></div>} />
              <EventCollection title="Investor Referrals" items={selectedInvestor.referrals} control={<InlineAdder label="Add Referral" value={drafts.referral} onChange={(value) => updateDraft("referral", value)} onAdd={() => addInvestorRecord("referral", drafts.referral)} />} />
              <EventCollection title="Follow-ups" items={[`Next follow-up: ${selectedInvestor.followUp}`, ...selectedInvestor.communications.slice(0, 3)]} control={<InlineAdder label="Log Communication" value={drafts.communication} onChange={(value) => updateDraft("communication", value)} onAdd={() => addInvestorRecord("communication", drafts.communication)} />} />
            </div>
          )}

          {investorTab === "settlements" && (
            <div className="eventTabBody">
              <div className="financeMatrix">
                <FinanceRow label="Committed Capital" value={formatMoney(selectedInvestor.committed)} />
                <FinanceRow label="Deployed Capital" value={formatMoney(selectedInvestor.deployed)} />
                <FinanceRow label="Returned / Paid Out" value={formatMoney(selectedInvestor.returned)} tone="positive" />
                <FinanceRow label="Pending Settlement" value={formatMoney(selectedInvestor.pendingSettlement)} tone="negative" />
                <FinanceRow label="Projected Return" value={formatMoney(selectedInvestor.projectedReturn)} />
                <FinanceRow label="Available Commitment" value={formatMoney(selectedInvestor.availableCommitment)} />
              </div>
              <EventCollection title="Settlement Schedule" items={[
                ...selectedInvestor.contributions.map((item) => `${item.eventName}: ${item.repaymentDue} - ${item.settlementStatus}`),
                ...selectedInvestor.payouts.map((item) => `${item.label}: ${formatMoney(item.amount)} on ${item.date}`)
              ]} control={<button className="softButton" onClick={processInvestorSettlement}>Process Settlement</button>} />
            </div>
          )}

          {investorTab === "records" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Documents & KYC" items={selectedInvestor.documents} control={<><InlineAdder label="Upload Document" value={drafts.document} onChange={(value) => updateDraft("document", value)} onAdd={() => addInvestorRecord("document", drafts.document)} /><button className="softButton" onClick={verifyInvestorKyc}>Verify KYC</button></>} />
              <EventCollection title="Communications" items={selectedInvestor.communications} control={<InlineAdder label="Add Communication" value={drafts.communication} onChange={(value) => updateDraft("communication", value)} onAdd={() => addInvestorRecord("communication", drafts.communication)} />} />
              <EventCollection title="Notes" items={selectedInvestor.notes.split("\n")} control={<InlineAdder label="Add Note" value={drafts.note} onChange={(value) => updateDraft("note", value)} onAdd={() => addInvestorRecord("note", drafts.note)} />} />
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

function VendorDashboard({
  vendors,
  selectedVendor,
  events,
  stats,
  vendorTab,
  setVendorTab,
  setSelectedVendorId,
  createVendor,
  editVendor,
  assignVendor,
  addVendorExpense,
  addVendorPayment,
  addVendorFeedback,
  updateVendorStatus,
  addVendorCategory
}) {
  const [form, setForm] = useState({
    name: "",
    contact: "",
    mobile: "",
    email: "",
    address: "",
    gst: "",
    category: "Catering",
    bank: ""
  });
  const [drafts, setDrafts] = useState({
    category: "Accommodation",
    eventId: events[0]?.id || "",
    serviceType: selectedVendor.categories[0] || "Catering",
    agreedAmount: "250000",
    expenseEvent: events[0]?.name || "",
    expenseAgreed: "250000",
    expenseAdvance: "50000",
    expenseFinal: "275000",
    expenseAdditional: "25000",
    bill: "vendor-invoice.pdf",
    paymentAmount: "50000",
    paymentMethod: "Bank Transfer",
    paymentRef: "REF-001",
    paymentStatus: "Paid",
    comments: "Reliable delivery and responsive coordination.",
    quality: 5,
    timeliness: 4,
    professionalism: 5,
    communication: 4,
    cost: 4
  });

  const recommendations = vendors
    .filter((vendor) => vendor.status !== "Blacklisted")
    .sort((a, b) => {
      const preferredScore = (b.status === "Preferred") - (a.status === "Preferred");
      if (preferredScore) return preferredScore;
      return b.avgRating - a.avgRating;
    })
    .slice(0, 5);

  function updateDraft(field, value) {
    setDrafts((current) => ({ ...current, [field]: value }));
  }

  function submitVendor(event) {
    event.preventDefault();
    if (!form.name || !form.contact || !form.mobile || !form.email || !form.address || !form.category || !form.bank) return;
    createVendor(form);
    setForm((current) => ({ ...current, name: "", contact: "", mobile: "", email: "", address: "", gst: "", bank: "" }));
  }

  return (
    <section className="vendorDashboard">
      <div className="eventsHero panel">
        <div>
          <h1>Vendor Dashboard</h1>
          <p>Manage vendor master data, categories, event allocations, expenses, payments, availability, feedback, recommendations, reports, notifications, and audit history.</p>
        </div>
        <div className="eventSummaryTiles">
          <Mini label="Active Vendors" value={stats.active} note="Active and preferred" />
          <Mini label="Total Paid" value={formatMoney(stats.paid)} note="Payment history" />
          <Mini label="Pending Payments" value={formatMoney(stats.pending)} note="Outstanding balances" />
          <Mini label="Average Rating" value={stats.rating || "N/A"} note="Across vendors" />
        </div>
      </div>

      <div className="vendorShell">
        <section className="panel vendorCreatePanel">
          <div className="panelHeader compact"><div className="titleLine"><Plus size={18} /><h2>Create Vendor</h2></div></div>
          <form className="eventForm" onSubmit={submitVendor}>
            <label>Vendor Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
            <label>Contact Person<input value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} required /></label>
            <label>Mobile Number<input value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} required /></label>
            <label>Email Address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
            <label>Address<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} required /></label>
            <label>GST Number<input value={form.gst} onChange={(event) => setForm({ ...form, gst: event.target.value })} /></label>
            <label>Service Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{vendorCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label>Bank Details<input value={form.bank} onChange={(event) => setForm({ ...form, bank: event.target.value })} required /></label>
            <button className="primaryButton" type="submit"><Plus size={16} />Create Vendor</button>
          </form>
        </section>

        <section className="panel vendorListPanel">
          <div className="panelHeader compact"><div className="titleLine"><Store size={18} /><h2>Vendor Master</h2></div><span className="muted">{vendors.length} vendors</span></div>
          <div className="eventList">
            {vendors.map((vendor) => (
              <button className={classNames("eventListItem", vendor.id === selectedVendor.id && "selected")} key={vendor.id} onClick={() => setSelectedVendorId(vendor.id)}>
                <span><strong>{vendor.name}</strong><small>{vendor.id} | {vendor.categories.join(", ")}</small></span>
                <Tag tone={vendor.status === "Preferred" || vendor.status === "Active" ? "success" : vendor.status === "Blacklisted" ? "warn" : "neutral"}>{vendor.status}</Tag>
                <small>{vendor.totalEvents} events | Rating {vendor.avgRating || "N/A"} | Pending {formatMoney(vendor.pendingPayments)}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel vendorMainPanel">
          <div className="eventDetailHeader">
            <div>
              <div className="nameLine"><h1>{selectedVendor.name}</h1><Tag tone={selectedVendor.status === "Preferred" || selectedVendor.status === "Active" ? "success" : selectedVendor.status === "Blacklisted" ? "warn" : "neutral"}>{selectedVendor.status}</Tag></div>
              <p>{selectedVendor.id} | {selectedVendor.contact} | {selectedVendor.mobile} | {selectedVendor.email}</p>
            </div>
            <div className="eventHeaderActions">
              <button className="softButton" onClick={() => updateVendorStatus("Preferred")}>Mark Preferred</button>
              <button className="softButton" onClick={() => updateVendorStatus("Blacklisted")}>Blacklist</button>
              <button className="primaryButton" onClick={() => assignVendor(drafts.eventId, drafts.serviceType, drafts.agreedAmount)}>Assign Vendor</button>
            </div>
          </div>

          <div className="eventRuleStrip">
            <Mini label="Total Events" value={selectedVendor.totalEvents} note="Assignment history" />
            <Mini label="Active Events" value={selectedVendor.activeEvents} note="Current allocation" />
            <Mini label="Paid Revenue" value={formatMoney(selectedVendor.totalRevenuePaid)} note="Payment history" />
            <Mini label="Average Rating" value={selectedVendor.avgRating || "N/A"} note="Feedback score" />
          </div>

          <div className="tabs eventTabs">
            {["overview", "allocation", "payments", "feedback", "reports", "audit"].map((item) => (
              <button key={item} className={classNames(vendorTab === item && "active")} onClick={() => setVendorTab(item)}>{item[0].toUpperCase() + item.slice(1)}</button>
            ))}
          </div>

          {vendorTab === "overview" && (
            <div className="eventTabBody">
              <div className="eventInfoGrid">
                <EditableEventField label="Vendor Name" value={selectedVendor.name} onSave={(value) => editVendor("name", value)} />
                <EditableEventField label="Contact Person" value={selectedVendor.contact} onSave={(value) => editVendor("contact", value)} />
                <EditableEventField label="Mobile Number" value={selectedVendor.mobile} onSave={(value) => editVendor("mobile", value)} />
                <EditableEventField label="Email Address" value={selectedVendor.email} onSave={(value) => editVendor("email", value)} />
              </div>
              <div className="recordGrid">
                <RecordBlock title="Vendor Details" items={[selectedVendor.address, selectedVendor.gst || "GST not provided", selectedVendor.bank]} />
                <RecordBlock title="Service Categories" items={selectedVendor.categories} />
                <RecordBlock title="History" items={selectedVendor.history} />
                <RecordBlock title="Upcoming Bookings" items={selectedVendor.allocations.map((item) => `${item.eventName} - ${item.eventDate}`)} />
              </div>
              <div className="inlineAdder">
                <select value={drafts.category} onChange={(event) => updateDraft("category", event.target.value)}>{vendorCategories.map((category) => <option key={category}>{category}</option>)}</select>
                <button className="softButton" onClick={() => addVendorCategory(drafts.category)}>Add Category</button>
              </div>
            </div>
          )}

          {vendorTab === "allocation" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Vendor Recommendations" items={recommendations.map((vendor) => `${vendor.status === "Preferred" ? "Preferred" : "Ranked"}: ${vendor.name} - ${vendor.categories.join(", ")} - Rating ${vendor.avgRating || "N/A"}`)} control={<button className="softButton" onClick={() => setSelectedVendorId(recommendations[0].id)}>Override With Top Recommendation</button>} />
              <EventCollection title="Event Allocation" items={selectedVendor.allocations.map((item) => `${item.eventName} - ${item.serviceType} - ${item.eventDate} - ${formatMoney(item.agreedAmount)} - ${item.status}`)} control={<div className="inlineAdder"><select value={drafts.eventId} onChange={(event) => updateDraft("eventId", event.target.value)}>{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select><input value={drafts.serviceType} onChange={(event) => updateDraft("serviceType", event.target.value)} /><input type="number" value={drafts.agreedAmount} onChange={(event) => updateDraft("agreedAmount", event.target.value)} /><button className="softButton" onClick={() => assignVendor(drafts.eventId, drafts.serviceType, drafts.agreedAmount)}>Assign</button></div>} />
              <EventCollection title="Availability Warnings" items={selectedVendor.allocations.filter((item) => item.status === "Conflict Review").length ? selectedVendor.allocations.filter((item) => item.status === "Conflict Review").map((item) => `${item.eventName} overlaps existing booking on ${item.eventDate}`) : ["No unresolved conflicts"]} />
            </div>
          )}

          {vendorTab === "payments" && (
            <div className="eventTabBody">
              <div className="financeMatrix">
                <FinanceRow label="Agreed Amount" value={formatMoney(selectedVendor.totalAgreed)} />
                <FinanceRow label="Final Vendor Cost" value={formatMoney(selectedVendor.totalFinal)} />
                <FinanceRow label="Paid" value={formatMoney(selectedVendor.totalRevenuePaid)} tone="positive" />
                <FinanceRow label="Outstanding" value={formatMoney(selectedVendor.pendingPayments)} tone="negative" />
                <FinanceRow label="Overdue Payments" value={selectedVendor.overduePayments} tone={selectedVendor.overduePayments ? "negative" : undefined} />
                <FinanceRow label="All Event Spending" value={formatMoney(vendors.reduce((sum, vendor) => sum + vendor.totalFinal, 0))} />
              </div>
              <div className="eventColumns">
                <EventCollection title="Expense Entries & Bills" items={selectedVendor.expenses.map((expense) => `${expense.eventName}: agreed ${formatMoney(expense.agreedAmount)}, advance ${formatMoney(expense.advancePaid)}, pending ${formatMoney(expense.pendingAmount)}, final ${formatMoney(expense.finalAmount)}, bill ${expense.bill}`)} control={<div className="expenseAdder"><input value={drafts.expenseEvent} onChange={(event) => updateDraft("expenseEvent", event.target.value)} /><input type="number" value={drafts.expenseAgreed} onChange={(event) => updateDraft("expenseAgreed", event.target.value)} /><input type="number" value={drafts.expenseAdvance} onChange={(event) => updateDraft("expenseAdvance", event.target.value)} /><input value={drafts.bill} onChange={(event) => updateDraft("bill", event.target.value)} /><button className="softButton" onClick={() => addVendorExpense({ eventName: drafts.expenseEvent, agreedAmount: drafts.expenseAgreed, advancePaid: drafts.expenseAdvance, finalAmount: drafts.expenseFinal, additionalCharges: drafts.expenseAdditional, bill: drafts.bill })}>Add Expense</button></div>} />
                <EventCollection title="Payment History" items={selectedVendor.payments.map((payment) => `${payment.date} - ${formatMoney(payment.amount)} - ${payment.method} - ${payment.reference} - ${payment.status}`)} control={<div className="inlineAdder"><input type="number" value={drafts.paymentAmount} onChange={(event) => updateDraft("paymentAmount", event.target.value)} /><input value={drafts.paymentRef} onChange={(event) => updateDraft("paymentRef", event.target.value)} /><button className="softButton" onClick={() => addVendorPayment({ amount: drafts.paymentAmount, method: drafts.paymentMethod, reference: drafts.paymentRef, status: drafts.paymentStatus })}>Add Payment</button></div>} />
                <EventCollection title="Payment Reminders" items={selectedVendor.pendingPayments ? [`Outstanding balance ${formatMoney(selectedVendor.pendingPayments)}`, `${selectedVendor.overduePayments} overdue payment(s)`] : ["No pending reminders"]} control={<button className="softButton" onClick={() => addVendorPayment({ amount: 0, method: "Reminder", reference: "REMINDER", status: "Overdue" })}>Generate Reminder</button>} />
              </div>
            </div>
          )}

          {vendorTab === "feedback" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Historical Feedback" items={selectedVendor.feedback.map((item) => `${item.eventName}: ${item.overall}/5 - ${item.comments}`)} />
              <section className="eventCollection">
                <h3>Submit Feedback</h3>
                <div className="ratingGrid">
                  {["quality", "timeliness", "professionalism", "communication", "cost"].map((key) => (
                    <label key={key}>{key}<input type="number" min="1" max="5" value={drafts[key]} onChange={(event) => updateDraft(key, Number(event.target.value))} /></label>
                  ))}
                </div>
                <textarea value={drafts.comments} onChange={(event) => updateDraft("comments", event.target.value)} />
                <button className="primaryButton" onClick={() => addVendorFeedback({ eventName: selectedVendor.allocations[0]?.eventName || "General Review", quality: drafts.quality, timeliness: drafts.timeliness, professionalism: drafts.professionalism, communication: drafts.communication, cost: drafts.cost, comments: drafts.comments })}>Submit Feedback</button>
              </section>
              <EventCollection title="Performance Trends" items={[`Average rating: ${selectedVendor.avgRating || "N/A"}`, `Total feedback records: ${selectedVendor.feedback.length}`, selectedVendor.avgRating < 3 ? "Poor rating: deprioritized" : "Recommendation eligible"]} />
            </div>
          )}

          {vendorTab === "reports" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Reports & Analytics" items={[
                "Vendor Master Report",
                "Vendor Performance Report",
                "Vendor Rating Report",
                "Vendor Payment Report",
                "Pending Vendor Payment Report",
                "Event-wise Vendor Cost Report",
                "Vendor Utilization Report",
                "Vendor Category Report",
                "Vendor Feedback Report",
                "Preferred Vendor Report"
              ]} />
              <EventCollection title="Expense Summary" items={[`Total vendor cost for selected vendor: ${formatMoney(selectedVendor.totalFinal)}`, `Total spending across all vendors: ${formatMoney(vendors.reduce((sum, vendor) => sum + vendor.totalFinal, 0))}`, `Last event date: ${selectedVendor.lastEventDate}`]} />
              <EventCollection title="Future Enhancements" items={["Vendor self-service portal", "Digital contracts", "Vendor mobile app", "Invoice approval workflow", "SLA tracking", "Vendor referral program"]} />
            </div>
          )}

          {vendorTab === "audit" && (
            <div className="eventTabBody eventColumns">
              <EventCollection title="Notification History" items={selectedVendor.notifications} />
              <EventCollection title="Activity & Audit History" items={selectedVendor.audit} />
              <EventCollection title="Compliance Notes" items={["All assignments audited", "All payments audited", "Feedback changes retained", "Historical records are never deleted"]} />
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

function SectionWorkbench({ icon, title, description, metrics, rows }) {
  return (
    <section className="sectionWorkbench">
      <div className="dashboardHeader">
        <div className="titleLine">{icon}<div><h1>{title}</h1><p>{description}</p></div></div>
      </div>

      <div className="metricsStrip">
        {metrics.map(([label, value]) => (
          <Metric key={label} icon={<ClipboardCheck size={18} />} label={label} value={value} />
        ))}
      </div>

      <section className="panel sectionTablePanel">
        <div className="panelHeader compact"><div className="titleLine"><History size={19} /><h2>Section Snapshot</h2></div></div>
        <div className="sectionTable">
          <div className="sectionTableHead"><span>ID</span><span>Name</span><span>Type / Stage</span><span>Status / Date</span></div>
          {rows.map((row) => (
            <div className="sectionTableRow" key={row.join("-")}>
              {row.map((cell) => <span key={cell}>{cell}</span>)}
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

function ActionPanel({ panel, customers, selected, onClose, onOpenSection, onOpenCustomer, onOpenCustomerAction, onShowNotice }) {
  const primaryCustomer = customers[0];
  const secondCustomer = customers[1] || primaryCustomer;

  function action(message) {
    onShowNotice(message);
    onClose();
  }

  const customerName = selected?.name || "Selected customer";
  const panelCopy = {
    "customer-menu": {
      title: `${customerName} actions`,
      body: "Manage this customer across planning, approvals, payments, event changes, and follow-ups."
    },
    "edit-customer": {
      title: `Edit ${customerName}`,
      body: "Customer profile editing is ready for this record. Changes can be saved into the central customer record."
    },
    "email-customer": {
      title: `Email ${customerName}`,
      body: `Compose an event update to ${selected.email}. Communication will be tracked against the active event.`
    },
    "call-customer": {
      title: `Call ${customerName}`,
      body: `Create a call follow-up for ${selected.phone} and attach the outcome to the event record.`
    },
    "customer-created": {
      title: `${customerName} created`,
      body: "The customer has been added with a unique customer ID and is ready for requirement capture."
    },
    "referral-source": {
      title: "Referral Source",
      body: `${customerName} was referred by ${selected.referredBy}. Source type: ${selected.sourceType}.`
    },
    "referrals-made": {
      title: "Referrals Made",
      body: `${customerName} has referred ${selected.referralsMade} customer(s). Relationship tracking is available from this record.`
    },
    "referral-rewards": {
      title: "Referral Rewards",
      body: `${customerName} has earned ${formatMoney(selected.rewards)} based on configured referral rules.`
    },
    "referral-payment": {
      title: "Referral Payment",
      body: `Payment status is ${selected.referralPayment}. Recorded payout total: ${formatMoney(selected.referralPayouts)}.`
    }
  };

  if (panel.type === "menu") {
    return (
      <section className="actionPanel compactPanel" role="dialog" aria-modal="true" aria-label="Quick menu" onClick={(event) => event.stopPropagation()}>
        <PanelHeader title="Quick Menu" onClose={onClose} />
        <div className="panelActionGrid">
          <button onClick={() => onOpenSection("dashboard")}>Dashboard</button>
          <button onClick={() => onOpenSection("customers")}>Customers</button>
          <button onClick={() => onOpenSection("investors")}>Investors</button>
          <button onClick={() => onOpenSection("vendors")}>Vendors</button>
          <button onClick={() => onOpenSection("events")}>Events</button>
          <button onClick={() => onOpenSection("settings")}>Settings</button>
        </div>
      </section>
    );
  }

  if (panel.type === "notifications") {
    return (
      <section className="actionPanel" role="dialog" aria-modal="true" aria-label="Notifications" onClick={(event) => event.stopPropagation()}>
        <PanelHeader title="Notifications" onClose={onClose} />
        <div className="panelList">
          <button onClick={() => onOpenCustomer(primaryCustomer.id, "approvals", "Opened 5 pending approvals.")}>
            <strong>5 approvals pending</strong><span>Quotations, designs, and event plans need customer approval.</span>
          </button>
          <button onClick={() => onOpenCustomer(primaryCustomer.id, "communications", "Opened upcoming customer follow-ups.")}>
            <strong>4 follow-ups due</strong><span>Customers need requirement and payment follow-up today.</span>
          </button>
          <button onClick={() => onOpenCustomer(primaryCustomer.id, "history", "Opened payment reminder context.")}>
            <strong>3 payment reminders</strong><span>Pending advances and balance collections need action.</span>
          </button>
          <button onClick={() => action("Notifications marked as read.")}>
            <strong>Mark all read</strong><span>Clear the visible notification queue.</span>
          </button>
        </div>
      </section>
    );
  }

  if (panel.type === "messages") {
    return (
      <section className="actionPanel" role="dialog" aria-modal="true" aria-label="Messages" onClick={(event) => event.stopPropagation()}>
        <PanelHeader title="Messages" onClose={onClose} />
        <div className="panelList">
          <button onClick={() => onOpenCustomer(primaryCustomer.id, "communications", `Opened communication history for ${primaryCustomer.name}.`)}>
            <strong>{primaryCustomer.name}</strong><span>Revised quotation and decor deck discussion.</span>
          </button>
          <button onClick={() => onOpenCustomer(secondCustomer.id, "communications", `Opened communication history for ${secondCustomer.name}.`)}>
            <strong>{secondCustomer.name}</strong><span>Engagement package options and campaign lead notes.</span>
          </button>
          <button onClick={() => action("New customer message composer opened.")}>
            <strong>Compose message</strong><span>Start a customer communication thread.</span>
          </button>
        </div>
      </section>
    );
  }

  if (panel.type === "account") {
    return (
      <section className="actionPanel compactPanel" role="dialog" aria-modal="true" aria-label="Account menu" onClick={(event) => event.stopPropagation()}>
        <PanelHeader title="Aarav Mehta" onClose={onClose} />
        <p className="panelText">Admin account for EventCraft operations.</p>
        <div className="panelActionGrid">
          <button onClick={() => action("Profile details opened for Aarav Mehta.")}>View Profile</button>
          <button onClick={() => onOpenSection("settings")}>Settings</button>
          <button onClick={() => action("Session status checked. You are signed in as Aarav Mehta.")}>Session Status</button>
          <button onClick={() => action("Sign out flow started.")}>Sign Out</button>
        </div>
      </section>
    );
  }

  const copy = panelCopy[panel.type] || panelCopy["customer-menu"];

  return (
    <section className="actionPanel" role="dialog" aria-modal="true" aria-label={copy.title} onClick={(event) => event.stopPropagation()}>
      <PanelHeader title={copy.title} onClose={onClose} />
      <p className="panelText">{copy.body}</p>
      <div className="panelActionGrid">
        <button onClick={() => onOpenCustomerAction("edit-customer", selected)}>Edit</button>
        <button onClick={() => onOpenCustomerAction("email-customer", selected)}>Email</button>
        <button onClick={() => onOpenCustomerAction("call-customer", selected)}>Call</button>
        <button onClick={() => onOpenCustomer(selected.id, "approvals", `Opened approvals for ${selected.name}.`)}>Approvals</button>
        <button onClick={() => onOpenCustomer(selected.id, "history", `Opened event history for ${selected.name}.`)}>Event History</button>
        <button onClick={() => action(`Change request created for ${selected.name}.`)}>Change Request</button>
        <button onClick={() => action(`Package upgrade task created for ${selected.name}.`)}>Upgrade Package</button>
        <button onClick={() => action(`Feedback request queued for ${selected.name}.`)}>Request Feedback</button>
      </div>
    </section>
  );
}

function PanelHeader({ title, onClose }) {
  return (
    <div className="panelActionHeader">
      <strong>{title}</strong>
      <button className="iconButton" aria-label="Close panel" onClick={onClose}>×</button>
    </div>
  );
}

function EventHistory({ events, onViewDetails }) {
  if (!events.length) return <EmptyState text="No previous event history yet." />;
  return <div className="timeline">{events.map((event) => (
    <div className="timelineItem" key={`${event.name}-${event.date}`}>
      <div className="timelineIcon"><CalendarDays size={18} /></div>
      <div><strong>{event.name}</strong><span>{event.date} | {event.venue}</span></div>
      <Tag tone={event.status === "Completed" ? "success" : event.status === "Active" ? "neutral" : "warn"}>{event.status}</Tag>
      <div className="timelineValue"><span>Event Value</span><strong>{formatMoney(event.value)}</strong></div>
      <button className="softButton" onClick={() => onViewDetails(event)}>View Details</button>
    </div>
  ))}</div>;
}

function ApprovalList({ approvals }) {
  return <div className="listStack">{approvals.map((approval) => (
    <div className="listItem" key={approval.item}>
      <ClipboardCheck size={18} />
      <div><strong>{approval.item}</strong><span>{approval.date}</span></div>
      <Tag tone={approval.state === "Approved" ? "success" : approval.state === "Pending" ? "warn" : "neutral"}>{approval.state}</Tag>
    </div>
  ))}</div>;
}

function CommunicationList({ communications }) {
  return <div className="listStack">{communications.map((item) => (
    <div className="listItem" key={`${item.channel}-${item.date}`}>
      <MessageSquare size={18} />
      <div><strong>{item.channel}</strong><span>{item.note}</span></div>
      <small>{item.date}</small>
    </div>
  ))}</div>;
}

function EmptyState({ text }) {
  return <div className="empty"><History size={22} /><span>{text}</span></div>;
}

function FinanceRow({ label, value, tone }) {
  return <div className="financeRow"><span>{label}</span><strong className={tone}>{value}</strong></div>;
}

function Mini({ label, value, note, onClick }) {
  if (onClick) {
    return (
      <button className="mini" onClick={onClick}>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note} <ArrowRight size={12} /></small>
      </button>
    );
  }

  return <div className="mini"><span>{label}</span><strong>{value}</strong><small>{note} <ArrowRight size={12} /></small></div>;
}

function RecordBlock({ title, items }) {
  return <div className="recordBlock"><strong>{title}</strong>{items.map((item) => <span key={item}>{item}</span>)}</div>;
}

createRoot(document.getElementById("root")).render(<App />);
