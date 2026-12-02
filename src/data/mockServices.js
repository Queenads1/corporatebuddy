export const consultants = [
  {
    id: 1,
    name: "Uchedu Chidimma Esther, SICBC",
    role: "Lead Consultant — Queen Corporate Services Ltd (QCS)",
    experience: "3+ Years Experience",
    bio: "Founder & Director of Queen Corporate Services Ltd with over 3 years of hands-on experience facilitating 2,000+ business registrations and protecting Nigerian enterprises from tax and regulatory penalties."
  }
];

export const mockServices = [
  {
    id: 1,
    title: "Business Name, LLC & NGO Registration (CAC)",
    category: "Start My Business",
    price: 45000,
    duration: "45 mins Advisory + Filing",
    applicabilityNote: "Mandatory for all formal businesses, startups, companies, and non-profits operating in Nigeria.",
    deliverables: [
      "CAC Name Availability Search & Reservation",
      "Business Name (BN), Limited Liability Company (LLC), or Incorporated Trustees (NGO) Filing",
      "Company Limited by Guarantee & Foreign-Owned Company Guidance",
      "CAC Certificate, Status Report & Memorandum/Articles of Association"
    ],
    image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80",
    description:
      "Formalize your enterprise remotely with Queen Corporate Services Ltd (QCS)—covering Business Name, LLC, NGO/Incorporated Trustees, and restructuring support."
  },
  {
    id: 2,
    title: "Post-Incorporation & Annual Returns Filing",
    category: "Set Up My Business",
    price: 35000,
    duration: "30 mins Advisory + Filing",
    applicabilityNote: "Required annually for all registered Business Names, LLCs, and NGOs to remain active on the CAC portal.",
    deliverables: [
      "CAC Annual Returns Filing & Penalty Prevention",
      "Change of Registered Address, Directors, Shareholders or Objects",
      "Share Allotment, Share Transfer & Increase of Share Capital",
      "Board Resolutions, Status Reports & Certified True Copies (CTC)"
    ],
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80",
    description:
      "Keep your company particulars up to date on the CAC portal—covering Annual Returns, director/shareholder updates, share capital changes, and CTC requests."
  },
  {
    id: 3,
    title: "FIRS / LIRS Tax Registration & TaxPro Max Filing",
    category: "Keep My Business Compliant - Tax",
    price: 40000,
    duration: "45 mins Tax Review + Filing",
    applicabilityNote: "Applicable to registered businesses and companies based on entity type, turnover, and tax jurisdiction.",
    deliverables: [
      "TIN Verification & TaxPro Max Account Setup",
      "VAT Registration & Monthly Returns Filing",
      "Company Income Tax (CIT) & Personal Income Tax (PIT) Support",
      "Tax Clearance Certificate (TCC) Application & Compliance Review"
    ],
    image: "https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?auto=format&fit=crop&w=800&q=80",
    description:
      "End-to-end TIN support, TaxPro Max filing, VAT, CIT/PIT returns, and Tax Clearance Certificate (TCC) assistance."
  },
  {
    id: 4,
    title: "SCUML, NEPC, NSITF, ITF & PENCOM Registrations",
    category: "Regulatory Registrations",
    price: 50000,
    duration: "45 mins Eligibility & Filing",
    applicabilityNote: "Important: These registrations do NOT apply to every business. QCS conducts an eligibility assessment based on your sector, staff size, and contracts.",
    deliverables: [
      "EFCC SCUML Registration (for DNFBPs & corporate bank accounts)",
      "NEPC Export Certificate (for exporting businesses)",
      "NSITF, ITF & PENCOM Employer Compliance (based on staff threshold)",
      "BPP Federal Contractor Registration Support"
    ],
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    description:
      "Sector-specific regulatory registrations including SCUML, NEPC, NSITF, ITF, PENCOM, and BPP contractor documentation—backed by an applicability check."
  },
  {
    id: 5,
    title: "Trademark & Brand Intellectual Property Protection",
    category: "Protect My Brand",
    price: 65000,
    duration: "40 mins IP Search + Filing",
    applicabilityNote: "Recommended for brands, product owners, and companies seeking exclusive nationwide rights to their name or logo.",
    deliverables: [
      "Trademark Availability & Preliminary Class Search",
      "Official Trademark Application & Acceptance Letter Follow-Up",
      "Trademark Certificate Processing & Renewal Tracking",
      "Brand & Intellectual Property Documentation Guidance"
    ],
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80",
    description:
      "Protect your brand name, slogan, and logo nationwide through official Trademark availability searches, registration, and renewals."
  },
  {
    id: 6,
    title: "Corporate Structuring & Compliance Advisory",
    category: "Corporate Advisory",
    price: 30000,
    duration: "60 mins Strategy Session",
    applicabilityNote: "Ideal before registering a new venture, onboarding foreign partners, or restructuring an existing enterprise.",
    deliverables: [
      "Entity Structure & Registration Roadmap",
      "Full Corporate & Tax Compliance Audit",
      "Corporate Document Review & Governance Setup",
      "Tailored Restructuring & Regulatory Action Plan"
    ],
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80",
    description:
      "One-on-one strategic corporate advisory to select the right business structure, audit existing filings, and plan regulatory compliance."
  }
];

export const consultationCategories = [
  "Business registration and business structure",
  "CAC post-incorporation matters",
  "Tax registration, filing and compliance",
  "SCUML and other regulatory registrations",
  "Trademark and brand protection",
  "General corporate compliance and business advisory"
];

export const availableSlots = [
  { id: 101, date: "2026-12-08", time: "10:00 AM", fee: 15000, duration: "30 mins" },
  { id: 102, date: "2026-12-08", time: "01:00 PM", fee: 15000, duration: "30 mins" },
  { id: 103, date: "2026-12-09", time: "11:00 AM", fee: 25000, duration: "60 mins" },
  { id: 104, date: "2026-12-09", time: "03:00 PM", fee: 25000, duration: "60 mins" },
  { id: 105, date: "2026-12-10", time: "10:30 AM", fee: 0, duration: "15 mins Free Assessment" }
];

export const subscriptionPlans = [
  {
    name: "Essential",
    price: "₦5,000 / month",
    note: "Illustrative monitoring plan (government filing fees quoted separately)",
    features: [
      "Basic CAC & tax compliance deadline reminders",
      "Secure Digital Document Vault organisation",
      "Periodic compliance status review by QCS"
    ]
  },
  {
    name: "Professional",
    price: "₦10,000 / month",
    note: "Illustrative monitoring plan (government filing fees quoted separately)",
    features: [
      "Everything in Essential plan",
      "Monthly entity compliance summary report",
      "Priority QCS consultant support & fast-track reviews"
    ]
  },
  {
    name: "Enterprise",
    price: "Custom Quote",
    note: "Tailored for multi-entity groups & regulated sectors",
    features: [
      "Multi-business compliance dashboard",
      "Dedicated QCS compliance officer",
      "Custom regulatory & audit calendar management"
    ]
  }
];

export const sampleComplianceRecords = [
  {
    id: 1,
    obligation: "CAC Certificate of Incorporation & Status Report",
    dueDate: "Completed (Verified)",
    status: "Green - Current",
    badgeColor: "#15803d",
    bgColor: "#dcfce7",
    verification: "Verified by QCS",
    note: "Relevant incorporation record confirmed complete and active."
  },
  {
    id: 2,
    obligation: "CAC Annual Returns Filing (2026 Cycle)",
    dueDate: "Due in 28 Days",
    status: "Yellow - Review due",
    badgeColor: "#b45309",
    bgColor: "#fef3c7",
    verification: "Verified by QCS",
    note: "Approaching statutory deadline; prepare financial summary."
  },
  {
    id: 3,
    obligation: "FIRS Monthly VAT & TaxPro Max Return",
    dueDate: "Overdue by 5 Days",
    status: "Red - Attention required",
    badgeColor: "#b91c1c",
    bgColor: "#fee2e2",
    verification: "Verified by QCS",
    note: "Action required immediately to avoid statutory late-filing penalties."
  },
  {
    id: 4,
    obligation: "EFCC SCUML / Sectoral Regulatory Certificate",
    dueDate: "Pending Document Upload",
    status: "Grey - Unverified",
    badgeColor: "#475569",
    bgColor: "#f1f5f9",
    verification: "Client-Declared (Unverified)",
    note: "Upload existing certificate or request eligibility check from QCS."
  }
];

export const sampleServiceRequests = [
  {
    ref: "QCS-REQ-2026-014",
    service: "FIRS / LIRS Tax Registration & TaxPro Max Filing",
    submittedDate: "2026-11-28",
    status: "Submitted to the relevant authority",
    latestUpdate: "TIN validated; TaxPro Max profile mapping submitted for approval.",
    clientAction: "None required at this stage."
  },
  {
    ref: "QCS-REQ-2026-019",
    service: "Trademark & Brand Intellectual Property Protection",
    submittedDate: "2026-12-01",
    status: "Awaiting information or documents",
    latestUpdate: "Preliminary class search passed.",
    clientAction: "Upload high-resolution brand logo in the Document Vault."
  }
];

export const sampleDocuments = [
  {
    id: 1,
    name: "Certificate_of_Incorporation_CAC.pdf",
    category: "CAC Incorporation",
    issueDate: "2024-03-14",
    expiryDate: "No Expiry",
    verified: true
  },
  {
    id: 2,
    name: "FIRS_Tax_Identification_Notice.pdf",
    category: "Tax & TCC",
    issueDate: "2024-04-02",
    expiryDate: "Annual Renewal",
    verified: true
  }
];