export const WHY_PILLARS = [
  {
    title: "One Digital Hub",
    description:
      "Start a company, file annual returns, and store certificates in one encrypted vault."
  },
  {
    title: "Real-Time Tracking",
    description:
      "Know the exact status of every CAC, tax, or regulatory application."
  },
  {
    title: "Proactive Reminders",
    description:
      "Automated alerts before key statutory deadlines catch you off guard."
  },
  {
    title: "Direct Human Expertise",
    description:
      "Book structured consultations with QCS specialists whenever you need clarity."
  }
];

export const SERVICE_CATEGORIES = [
  "Business registration",
  "Post-incorporation",
  "Tax services",
  "Regulatory",
  "Intellectual property",
  "Advisory"
];

export const STANDALONE_SERVICES = [
  {
    slug: "business-name-registration",
    category: "Business registration",
    stage: "Formation",
    title: "Business Name (BN) Registration",
    price: 35000,
    priceType: "fixed",
    estimatedPeriod: "3 – 5 Working Days",
    consultationMode: "Recommended",
    active: true,
    summary:
      "Register your sole proprietorship or partnership with the Corporate Affairs Commission (CAC) to trade legally under your chosen brand name and open a business bank account.",
    whoFor:
      "Solo founders, freelancers, retailers, and small partnerships launching commercial operations in Nigeria.",
    eligibility: "Nigerian citizens or residents aged 18+ with valid government identification.",
    whatQcsHandles: [
      "Name availability search and reservation with the Corporate Affairs Commission (CAC)",
      "Proprietor / partner identity verification and statutory form preparation",
      "Full CAC portal submission and follow-up",
      "Delivery of your official Business Name Certificate and Status Report to your Ashcombe Vault"
    ],
    whatYouPrepare: [
      "Two proposed business names (1st and 2nd choice)",
      "Nature of business / core commercial activities",
      "Business address (State, LGA, Street)",
      "Valid government-issued ID (NIN Slip, Passport, Driver's License, or Voter's Card), passport photo & signature specimen"
    ],
    pricingNote:
      "Transparent starting professional + statutory CAC filing fee confirmed before payment.",
    cta: "Register Business Name",
    intakeFields: [
      { name: "proposedNames", label: "2 Proposed Business Names (1st & 2nd Choice)", type: "text", required: true, placeholder: "e.g., 1. Cedarline Ventures  2. Cedarline Trading" },
      { name: "natureOfBusiness", label: "Nature of Business / Core Activities", type: "textarea", required: true, placeholder: "Describe the goods or services you will offer" },
      { name: "businessAddress", label: "Business Address (State, LGA, Street)", type: "text", required: true, placeholder: "e.g., 14 Independence Layout, Enugu" },
      { name: "proprietorDetails", label: "Proprietor(s) Full Name, DOB, Gender & Residential Address", type: "textarea", required: true, placeholder: "List details for each proprietor" }
    ],
    requiredUploads: "Valid Gov ID (NIN/Passport/Driver's License/Voter's Card), Passport Photo & Signature Specimen"
  },
  {
    slug: "limited-liability-company",
    category: "Business registration",
    stage: "Formation",
    title: "Limited Liability Company (LLC) Registration",
    price: 85000,
    priceType: "starting",
    estimatedPeriod: "5 – 10 Working Days",
    consultationMode: "Recommended",
    active: true,
    summary:
      "Establish a distinct legal entity in Nigeria with personal liability protection, corporate banking eligibility, and scalability for investors or contracts.",
    whoFor:
      "Growing startups, SMEs, partnerships, and businesses bidding for corporate or government contracts.",
    eligibility: "Minimum 1 director and 1 shareholder with valid government ID and Nigerian registered address.",
    whatQcsHandles: [
      "Name availability search and reservation with the Corporate Affairs Commission (CAC)",
      "Drafting of Memorandum and Articles of Association (MEMART) tailored to your business objects",
      "Filing of incorporation forms, directors/shareholders particulars, and Persons with Significant Control (PSC) details",
      "Delivery of your official CAC Certificate of Incorporation, Status Report, and MEMART to your Ashcombe Vault"
    ],
    whatYouPrepare: [
      "Two proposed business names (in order of preference)",
      "Clear description of your core business objectives and proposed share capital",
      "Registered Nigerian office address, email, and phone number",
      "Valid government-issued ID, signature specimen, and residential details for all directors, shareholders, and secretaries"
    ],
    pricingNote:
      "Starting fee covers standard ₦1,000,000 share capital; higher share capitals attract statutory CAC & stamp duty adjustments confirmed before payment.",
    cta: "Start LLC Registration",
    secondaryCta: "Not sure between Business Name and LLC? Book a 15-Minute Structure Assessment",
    intakeFields: [
      { name: "proposedNames", label: "2 Proposed Company Names (1st & 2nd Choice)", type: "text", required: true, placeholder: "e.g., 1. Ashcombe Advisory Ltd  2. Ashcombe Holdings Ltd" },
      { name: "businessObjectives", label: "Principal Business Objectives", type: "textarea", required: true, placeholder: "Core commercial objects for your MEMART" },
      { name: "registeredAddress", label: "Registered Nigerian Office Address", type: "text", required: true, placeholder: "Full street address, city & state" },
      { name: "shareCapital", label: "Proposed Share Capital & Share Allocation %", type: "text", required: true, placeholder: "e.g., ₦1,000,000 (Director A: 70%, Director B: 30%)" },
      { name: "directorsDetails", label: "Directors, Shareholders & PSC Full Details", type: "textarea", required: true, placeholder: "Full names, residential addresses, emails, phones & shareholding" }
    ],
    requiredUploads: "Valid Gov ID & Signature Specimen for all Directors, Shareholders & PSCs"
  },
  {
    slug: "incorporated-trustees-ngo",
    category: "Business registration",
    stage: "Formation",
    title: "Incorporated Trustees (NGO / Association) Registration",
    price: 165000,
    priceType: "starting",
    estimatedPeriod: "3 – 6 Weeks",
    consultationMode: "Required",
    active: true,
    summary:
      "Establish a legally recognized non-profit organization, charity, foundation, religious body, or club in Nigeria.",
    whoFor:
      "Foundations, charitable initiatives, faith-based organizations, community associations, and alumni bodies.",
    eligibility: "Minimum of 2 trustees with clean statutory standing and mandatory 28-day national newspaper publication.",
    whatQcsHandles: [
      "Name availability search and reservation with CAC",
      "Trustee eligibility verification and governance review",
      "Drafting of the Organization Constitution and Trustee Declaration guidance",
      "Mandatory national newspaper publication support and full CAC filing through to certificate issuance"
    ],
    whatYouPrepare: [
      "Two proposed organization names",
      "Aims and objectives of the organization",
      "Registered office address",
      "Chairman, Secretary, and Trustees details (minimum of 2 trustees) with valid IDs, passport photos & signatures"
    ],
    pricingNote:
      "Includes QCS advisory, constitution drafting, statutory CAC fees, and mandatory newspaper publication coordination.",
    cta: "Register an NGO / Trustee",
    intakeFields: [
      { name: "proposedNames", label: "2 Proposed Organization Names", type: "text", required: true },
      { name: "aimsObjectives", label: "Aims & Objectives of the Organization", type: "textarea", required: true },
      { name: "registeredAddress", label: "Registered Office Address", type: "text", required: true },
      { name: "trusteesDetails", label: "Chairman, Secretary & Trustees Details (Minimum 2 Trustees)", type: "textarea", required: true }
    ],
    requiredUploads: "Valid Gov ID, Passport Photo & Signature Specimen for each Trustee (+ Signed Minutes if available)"
  },
  {
    slug: "company-limited-by-guarantee",
    category: "Business registration",
    stage: "Formation",
    title: "Company Limited by Guarantee (Ltd/Gte)",
    price: 0,
    priceType: "quote",
    estimatedPeriod: "Subject to AG Consent",
    consultationMode: "Required",
    active: true,
    summary:
      "Incorporate a non-profit company structure ideal for professional bodies, research institutes, and social enterprises that reinvest surplus into their objectives.",
    whoFor:
      "Research institutes, chambers of commerce, advocacy organizations, and non-profit enterprises.",
    eligibility: "Charitable, educational, scientific, or public-interest objects subject to Attorney-General consent.",
    whatQcsHandles: [
      "Advisory on statutory eligibility and guarantee structure",
      "Custom MEMART drafting aligned with non-distribution clauses",
      "Attorney-General of the Federation consent processing support",
      "Complete CAC incorporation filing and certificate delivery"
    ],
    whatYouPrepare: [
      "Two proposed names",
      "Detailed charitable or public benefit objectives",
      "Guarantors details, guarantee amounts, and directors/secretary details"
    ],
    pricingNote:
      "Scoped following initial structure review due to Attorney-General consent and statutory filing requirements.",
    cta: "Request Ltd/Gte Setup",
    intakeFields: [
      { name: "proposedNames", label: "2 Proposed Names", type: "text", required: true },
      { name: "charitableObjectives", label: "Detailed Charitable / Public Benefit Objectives", type: "textarea", required: true },
      { name: "guarantorsDetails", label: "Guarantors Details & Guarantee Amount", type: "textarea", required: true },
      { name: "directorsDetails", label: "Directors & Company Secretary Details", type: "textarea", required: true }
    ],
    requiredUploads: "Valid Gov ID & Signature Specimen for all Directors/Guarantors + Organization Profile"
  },
  {
    slug: "foreign-owned-company",
    category: "Business registration",
    stage: "Market Entry",
    title: "Foreign-Owned Company Registration",
    price: 0,
    priceType: "quote",
    estimatedPeriod: "2 – 4 Weeks",
    consultationMode: "Required",
    active: true,
    summary:
      "Full market-entry incorporation for foreign individuals or parent companies establishing a Nigerian subsidiary, aligned with statutory minimum share capital rules.",
    whoFor:
      "International companies, foreign founders, and cross-border joint ventures entering the Nigerian market.",
    eligibility: "Minimum ₦100,000,000 issued share capital per CAC rules for companies with foreign participation.",
    whatQcsHandles: [
      "CAC subsidiary incorporation aligned with statutory minimum share capital (₦100,000,000+ for foreign participation)",
      "Guidance on Nigerian Investment Promotion Commission (NIPC) registration",
      "Expatriate quota and business permit regulatory onboarding advisory",
      "Structured delivery of incorporation pack to your encrypted Ashcombe Vault"
    ],
    whatYouPrepare: [
      "Two proposed company names and Nigerian registered address",
      "Proposed share capital (minimum ₦100,000,000 per CAC regulations for foreign-owned entities)",
      "International passport data pages and corporate parent registration documents (if applicable)"
    ],
    pricingNote:
      "Includes statutory stamp duties on share capital, CAC filing charges, and QCS market-entry coordination.",
    cta: "Start Foreign Entity Setup",
    intakeFields: [
      { name: "proposedNames", label: "2 Proposed Company Names", type: "text", required: true },
      { name: "nigerianAddress", label: "Nigerian Registered Address", type: "text", required: true },
      { name: "shareCapital", label: "Proposed Share Capital (Minimum ₦100,000,000)", type: "text", required: true, placeholder: "e.g., ₦100,000,000" },
      { name: "foreignShareholders", label: "Foreign Corporate Parent or Individual Shareholder Details", type: "textarea", required: true }
    ],
    requiredUploads: "International Passport Data Pages, Signature Specimens & Parent Company Certificate/Board Resolution (if corporate)"
  },
  {
    slug: "tin-taxpromax-setup",
    category: "Tax services",
    stage: "Tax & Fiscal",
    title: "TIN Support & TaxPro Max Setup",
    price: 25000,
    priceType: "fixed",
    estimatedPeriod: "2 – 5 Working Days",
    consultationMode: "Optional",
    active: true,
    summary:
      "Verify your Tax Identification Number (TIN) and activate your FIRS TaxPro Max profile so your business is ready for banking, invoicing, and tax filings.",
    whoFor:
      "Newly registered companies, sole proprietors opening corporate bank accounts, and businesses onboarding onto FIRS TaxPro Max.",
    eligibility: "Registered CAC Business Name, Limited Liability Company, or Incorporated Trustees.",
    whatQcsHandles: [
      "JTB / FIRS TIN validation and retrieval",
      "FIRS TaxPro Max profile activation and primary admin onboarding",
      "Tax office mapping and resolution of TIN profile discrepancies"
    ],
    whatYouPrepare: [
      "Entity type (BN, LLC, NGO), RC/BN number, and date of incorporation",
      "Preferred FIRS tax office location",
      "Official company email and phone number for OTP verification"
    ],
    pricingNote:
      "Fixed QCS processing fee confirmed upfront prior to submission.",
    cta: "Verify TIN / Setup TaxPro Max",
    intakeFields: [
      { name: "entityType", label: "Entity Type (Business Name, LLC, or NGO)", type: "text", required: true },
      { name: "rcNumber", label: "RC / BN / IT Number & Date of Incorporation", type: "text", required: true },
      { name: "taxOffice", label: "Preferred FIRS Tax Office Location", type: "text", required: true },
      { name: "otpContact", label: "Official Company Email & Phone for OTPs", type: "text", required: true }
    ],
    requiredUploads: "CAC Certificate of Incorporation/Registration, CAC Status Report & Utility Bill (if required)"
  },
  {
    slug: "tax-filings-clearance",
    category: "Tax services",
    stage: "Tax & Fiscal",
    title: "Tax Filings & Clearance (VAT, CIT, PIT & TCC)",
    price: 45000,
    priceType: "starting",
    estimatedPeriod: "5 – 14 Working Days",
    consultationMode: "Recommended",
    active: true,
    summary:
      "Stay compliant with Federal and State tax authorities through accurate, timely filings and official clearance certificates.",
    whoFor:
      "Active companies bidding for tenders, renewing vendor registrations, or maintaining monthly/annual tax compliance.",
    eligibility: "Registered entity with valid TIN and active TaxPro Max / State IRS profile.",
    whatQcsHandles: [
      "VAT registration and monthly returns filing support",
      "Company Income Tax (CIT) and Personal Income Tax (PIT) filing coordination",
      "Tax Clearance Certificate (TCC) processing and tracking"
    ],
    whatYouPrepare: [
      "Tax service needed (VAT, CIT, PIT, or TCC)",
      "Company TIN, TaxPro Max status, and accounting year-end date",
      "Financial statements / management accounts and prior tax receipts"
    ],
    pricingNote:
      "Quoted clearly after reviewing entity size, filing period, and applicable statutory tax assessments.",
    cta: "Request Tax Filing / TCC Support",
    intakeFields: [
      { name: "taxServiceNeeded", label: "Tax Service Needed (VAT Registration, Monthly VAT, CIT, PIT, or TCC)", type: "text", required: true },
      { name: "tinStatus", label: "Company TIN & TaxPro Max Login Status", type: "text", required: true },
      { name: "yearEnd", label: "Accounting Year-End Date & Years Requiring Clearance", type: "text", required: true }
    ],
    requiredUploads: "CAC Documents, TIN Printout, Management Accounts / Financial Statements & Previous TCC (if renewal)"
  },
  {
    slug: "scuml-registration",
    category: "Regulatory",
    stage: "Regulatory",
    title: "SCUML Registration & AML Compliance",
    price: 40000,
    priceType: "fixed",
    estimatedPeriod: "7 – 15 Working Days",
    consultationMode: "Recommended",
    active: true,
    summary:
      "Obtain your Special Control Unit Against Money Laundering (SCUML) certificate to unlock corporate bank accounts and meet EFCC regulatory obligations.",
    guardrail:
      "Applicability Check: Under Nigerian regulations, SCUML registration is mandatory specifically for Designated Non-Financial Businesses and Professions (DNFBPs)—such as real estate firms, construction companies, NGOs, hotels/hospitality, car dealers, jewelry dealers, consultants, and accounting/legal practices. Not every Nigerian company requires SCUML.",
    whoFor:
      "DNFBP businesses and NGOs required by their commercial bank or EFCC regulations to hold SCUML certification.",
    eligibility: "Entities classified as DNFBPs under Nigeria's Money Laundering (Prevention & Prohibition) Act.",
    whatQcsHandles: [
      "Pre-application eligibility assessment to confirm whether your CAC business objects trigger SCUML requirements",
      "Document verification and compliance checklist preparation",
      "Application submission and follow-up with the relevant SCUML office",
      "Secure upload of your SCUML Certificate and compliance guidance into your Ashcombe Vault"
    ],
    whatYouPrepare: [
      "CAC business objectives / sector details",
      "Corporate bank name and account number (if already opened)",
      "CAC Certificate, Status Report, MEMART/Constitution, TIN printout & Director IDs"
    ],
    pricingNote:
      "Includes pre-application DNFBP eligibility check and full application filing support.",
    cta: "Request SCUML Eligibility Check & Filing",
    secondaryCta: "Speak With a Compliance Advisor",
    intakeFields: [
      { name: "businessSector", label: "CAC Business Objectives / DNFBP Sector", type: "text", required: true, placeholder: "e.g., Real Estate, Construction, NGO, Consulting" },
      { name: "bankDetails", label: "Corporate Bank Name & Account Number (if opened)", type: "text", required: false },
      { name: "directorBvnNote", label: "Primary Director / Proprietor Full Name & Contact", type: "text", required: true }
    ],
    requiredUploads: "CAC Certificate, Status Report, MEMART/Constitution, TIN Printout & Valid ID of Directors/Trustees"
  },
  {
    slug: "sector-regulatory-registrations",
    category: "Regulatory",
    stage: "Regulatory",
    title: "Sector & Regulatory Registrations (NEPC, NSITF, ITF, PENCOM, BPP)",
    price: 55000,
    priceType: "starting",
    estimatedPeriod: "1 – 3 Weeks",
    consultationMode: "Recommended",
    active: true,
    summary:
      "Obtain essential statutory compliance certificates required for government procurement, export trade, and employer obligations in Nigeria.",
    guardrail:
      "Applicability Notice: Agency requirements depend on your business sector, staff strength, and contract eligibility (e.g., NEPC applies to exporters; BPP, NSITF, ITF, and PENCOM are typically required for federal/corporate tender pre-qualification).",
    whoFor:
      "Contractors, exporters, and growing employers preparing for public procurement or statutory workforce compliance.",
    eligibility: "Incorporated Limited Liability Companies or eligible entities meeting agency thresholds.",
    whatQcsHandles: [
      "Eligibility review across NEPC, NSITF, ITF, PENCOM, and Bureau of Public Procurement (BPP)",
      "Documentation compilation and portal/agency filings",
      "Certificate tracking and renewal reminders in your Ashcombe Vault"
    ],
    whatYouPrepare: [
      "Target agencies (NEPC, NSITF, ITF, PENCOM, BPP)",
      "Number of employees or export product category",
      "CAC incorporation pack, Tax Clearance Certificate (TCC), and staff schedule"
    ],
    pricingNote:
      "Itemized per selected regulatory agency before payment.",
    cta: "Request Regulatory Clearance",
    intakeFields: [
      { name: "selectedAgencies", label: "Select Agency / Agencies (NEPC, NSITF, ITF, PENCOM, BPP)", type: "text", required: true },
      { name: "employeeOrExportInfo", label: "Number of Employees (for NSITF/ITF/PENCOM) or Export Product Category (for NEPC)", type: "text", required: true }
    ],
    requiredUploads: "CAC Certificate, Status Report, MEMART, Tax Clearance Certificate (TCC) & Staff Schedule (if applicable)"
  },
  {
    slug: "trademark-brand-protection",
    category: "Intellectual property",
    stage: "Brand Protection",
    title: "Trademark Search & Brand Protection",
    price: 75000,
    priceType: "starting",
    estimatedPeriod: "Search: 3 Days | Filing: 7 Days",
    consultationMode: "Recommended",
    active: true,
    summary:
      "Protect your brand name, logo, or slogan at the Nigerian Trademarks Registry so competitors cannot infringe on your market identity.",
    whoFor:
      "Product brands, tech startups, service companies, and creators securing exclusive intellectual property rights.",
    eligibility: "Distinctive wordmarks, logos, or combined brand marks within an eligible Nice Classification.",
    whatQcsHandles: [
      "Preliminary availability search across relevant Nice Classification classes",
      "Filing of Trademark Application and tracking of Acceptance Letter",
      "Journal publication monitoring and Trademark Certificate processing"
    ],
    whatYouPrepare: [
      "Brand name, slogan, or high-resolution logo image",
      "Trademark type (Wordmark, Logo, or Combined)",
      "Description of goods or services to determine the correct Nice Class"
    ],
    pricingNote:
      "Priced per class with clear separation between official Registry fees and QCS filing fees.",
    cta: "Start Trademark Protection",
    intakeFields: [
      { name: "brandName", label: "Brand Name / Slogan to Protect", type: "text", required: true },
      { name: "trademarkType", label: "Trademark Type (Wordmark, Logo, or Combined)", type: "text", required: true },
      { name: "goodsServices", label: "Description of Goods / Services (for Nice Classification)", type: "textarea", required: true }
    ],
    requiredUploads: "High-Resolution Logo Image (JPEG/PNG, if applicable) & Signed Authorization Form (provided by QCS)"
  },
  {
    slug: "corporate-compliance-advisory",
    category: "Advisory",
    stage: "Advisory",
    title: "Corporate & Compliance Advisory",
    price: 20000,
    priceType: "starting",
    estimatedPeriod: "24 – 48 Hours",
    consultationMode: "Required",
    active: true,
    summary:
      "Structured legal-corporate structuring, compliance health audits, and governance advisory tailored to Nigerian founders and boards.",
    whoFor:
      "Founders restructuring equity, onboarding co-founders/investors, or auditing multi-agency compliance readiness.",
    eligibility: "Open to startups, SMEs, NGOs, and established enterprises.",
    whatQcsHandles: [
      "Entity structuring and shareholder/co-founder governance review",
      "Comprehensive CAC, tax, and regulatory compliance gap audit",
      "Actionable compliance roadmap delivered inside your Ashcombe workspace"
    ],
    whatYouPrepare: [
      "Area of advisory (Structuring, Compliance Audit, Restructuring, or Governance)",
      "Brief summary of your current business situation and objectives",
      "Existing corporate records or agreements for review (optional)"
    ],
    pricingNote:
      "Structured advisory session or custom project scope confirmed upfront.",
    cta: "Book Corporate Advisory",
    intakeFields: [
      { name: "advisoryArea", label: "Area of Advisory (Structuring, Compliance Audit, Restructuring, Governance)", type: "text", required: true },
      { name: "situationSummary", label: "Brief Summary of Situation & Goals", type: "textarea", required: true },
      { name: "preferredFormat", label: "Preferred Consultation Format (Online Video, WhatsApp Call, Phone, In-Person)", type: "text", required: true }
    ],
    requiredUploads: "Any Existing Agreements, Queries, or Corporate Records for Review (Optional)"
  }
];

export const POST_INCORPORATION_ITEMS = [
  { id: "annual-returns", title: "Annual Returns Filing (Business Name, LLC & NGO)", tag: "Annual Returns" },
  { id: "change-of-address", title: "Change of Registered Office Address", tag: "Change of Address" },
  { id: "change-of-directors", title: "Appointment, Removal, or Change of Directors / Trustees", tag: "Change of Directors" },
  { id: "name-change", title: "Change of Business Name or Company Name", tag: "Name Change" },
  { id: "alteration-memart", title: "Alteration of Memorandum & Articles of Association (Objects)", tag: "MEMART" },
  { id: "share-allotment", title: "Allotment of New Shares & Share Transfers", tag: "Share Allotment" },
  { id: "share-capital", title: "Increase or Reduction of Share Capital", tag: "Share Capital Increase" },
  { id: "company-secretary", title: "Appointment or Change of Company Secretary", tag: "Governance" },
  { id: "update-psc", title: "Update of Persons with Significant Control (PSC)", tag: "PSC" },
  { id: "status-report-ctc", title: "CAC Status Report & Certified True Copies (CTC) Retrieval", tag: "Status Report" },
  { id: "entity-conversion", title: "Entity Conversion (e.g., Business Name to LLC) & Restructuring", tag: "CTC Retrieval" }
];

export const POST_INC_FILTER_PILLS = [
  "All",
  "Annual Returns",
  "Change of Directors",
  "Share Allotment",
  "Change of Address",
  "Status Report",
  "Share Capital Increase",
  "Name Change",
  "CTC Retrieval"
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Select a Service or Book a Consultation",
    description:
      "Browse our lifecycle catalogue or schedule a session with QCS if you are unsure what your business needs."
  },
  {
    step: "02",
    title: "Submit Your Details Securely",
    description:
      "Create your account, complete a guided intake form, and upload supporting documents directly to your encrypted vault."
  },
  {
    step: "03",
    title: "Scope Confirmation & Payment",
    description:
      "QCS reviews your submission, confirms the exact scope and applicable statutory/service fees, and unlocks secure payment."
  },
  {
    step: "04",
    title: "Track Progress in Real Time",
    description:
      "Follow every milestone—from Under QCS Review to Submitted to Authority and Completed—right from your dashboard."
  },
  {
    step: "05",
    title: "Access Documents & Future Reminders",
    description:
      "Download your completed certificates anytime and receive automated alerts for future renewals or annual filings."
  }
];

export const PRICING_PLANS = [
  {
    name: "One-Off Services & Consultations",
    price: "Pay Per Filing",
    period: "No subscription required",
    highlight: false,
    description:
      "Priced transparently per service or advisory session. Government statutory fees and official filing charges are itemized clearly before you pay.",
    features: [
      "Single CAC, Tax, SCUML, or Trademark filings",
      "Clear breakdown of QCS vs. statutory fees",
      "Encrypted Ashcombe Vault storage for completed documents",
      "Real-time milestone status tracking"
    ],
    cta: "Explore Services"
  },
  {
    name: "Essential Plan",
    price: "₦5,000",
    period: "/ month (Illustrative)",
    highlight: false,
    description:
      "Basic compliance reminders, secure document organization, and periodic status reviews for early-stage businesses.",
    features: [
      "Automated Annual Returns & renewal deadline alerts",
      "Encrypted Corporate Document Vault",
      "Periodic compliance calendar check-in",
      "Priority email & portal messaging"
    ],
    cta: "Select Essential Plan"
  },
  {
    name: "Professional Plan",
    price: "₦10,000",
    period: "/ month (Illustrative)",
    highlight: true,
    description:
      "Frequent compliance monitoring, monthly compliance status summaries, and priority support for active SMEs.",
    features: [
      "Everything in Essential Plan",
      "Monthly Compliance Health Summary report",
      "Proactive CAC, Tax & Regulatory deadline tracking",
      "Priority QCS specialist support channel"
    ],
    cta: "Select Professional Plan"
  },
  {
    name: "Enterprise Plan",
    price: "Custom Quote",
    period: "Multi-entity & governance",
    highlight: false,
    description:
      "Tailored corporate governance and multi-entity compliance management for complex organizations.",
    features: [
      "Multi-company & subsidiary dashboard management",
      "Dedicated QCS compliance relationship lead",
      "Board & statutory register governance support",
      "Custom SLA & quarterly compliance audits"
    ],
    cta: "Request Enterprise Quote"
  }
];

export const CONSULTATION_CATEGORIES = [
  "Business Registration & Entity Structure",
  "CAC Post-Incorporation & Restructuring",
  "Tax Registration, TaxPro Max & Filings",
  "SCUML & Sector Regulatory Clearances",
  "Trademark & Brand Protection",
  "General Corporate Compliance Advisory"
];

export const DEFAULT_CONSULTATION_SLOTS = [
  "09:30 AM WAT",
  "11:00 AM WAT",
  "01:00 PM WAT",
  "03:00 PM WAT",
  "04:30 PM WAT"
];

export const CONSULTATION_STATUSES = [
  "Pending",
  "Confirmed",
  "Rescheduled",
  "Completed",
  "Cancelled"
];

export const FAQ_ITEMS = [
  {
    question: "Is Ashcombe a separate law firm or agency?",
    answer:
      "No. Ashcombe is the official digital client platform operated by Queen Corporate Services Ltd (QCS). All professional advisory, filings, and compliance reviews are handled directly by the QCS team."
  },
  {
    question: "Do I have to subscribe to a monthly plan to use Ashcombe?",
    answer:
      "Not at all. You can create an account to request a single service—such as registering a company or obtaining a TIN—and only opt into a compliance plan later if you want ongoing deadline tracking."
  },
  {
    question: "Are my CAC certificates and tax documents safe on the platform?",
    answer:
      "Yes. Documents are stored privately with strict role-based access controls and time-limited access links—never in public folders. Our platform is designed in alignment with the Nigeria Data Protection Act (NDPA)."
  },
  {
    question: "How long do registrations and filings take?",
    answer:
      "Processing timelines depend on the specific service and turnaround times at external regulatory bodies (such as CAC, FIRS, or SCUML). While we cannot guarantee exact government processing dates, you will see real-time status updates every step of the way."
  }
];

// 7-Stage Service Request Workflow
export const REQUEST_STATUS_FLOW = [
  {
    status: "Request submitted",
    note: "Client has submitted a service request. A QCS specialist is reviewing your details."
  },
  {
    status: "Awaiting documents",
    note: "Client needs to provide missing information or upload supporting documents."
  },
  {
    status: "Awaiting payment",
    note: "Payment is outstanding or awaiting verification."
  },
  {
    status: "Under review",
    note: "QCS is checking the application and verifying statutory compliance details."
  },
  {
    status: "Processing",
    note: "The work is being actively handled by our corporate operations team."
  },
  {
    status: "Submitted to authority",
    note: "Where relevant, the application has been submitted to CAC / FIRS / SCUML / Registry."
  },
  {
    status: "Completed",
    note: "The service is completed and the client can access the outcome in their Secure Vault."
  }
];

export const STAFF_ROLES = [
  {
    role: "Super Admin",
    permissions: "Full system control, billing, staff roles, vault, requests, and settings."
  },
  {
    role: "Operations Manager",
    permissions: "Manages clients, businesses, service requests, consultations, and staff assignments."
  },
  {
    role: "Compliance Officer",
    permissions: "Handles compliance audits, regulatory clearances, and document verification."
  },
  {
    role: "Processing Officer",
    permissions: "Handles assigned CAC, tax, and trademark registrations and uploads outcomes."
  },
  {
    role: "Customer Support",
    permissions: "Manages enquiries, consultation schedules, and client status updates."
  }
];