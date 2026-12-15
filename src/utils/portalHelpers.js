import { STANDALONE_SERVICES } from "../data/ashcombeData";

// Verified QCS Advisory Team (Visible on Home, About & Consultation Booking)
export const VERIFIED_ADVISORS = [
  {
    id: "adv-uchedu",
    name: "Uchedu Chidimma Esther, SICBC",
    role: "Lead Corporate & CAC Compliance Consultant",
    specialty: "CAC Incorporation, Annual Returns, SCUML & Corporate Governance",
    experience: "8+ Years Experience",
    feeLabel: "Free 15-Min Discovery / From ₦15,000"
  },
  {
    id: "adv-nwosu",
    name: "Barr. Chukwuma Nwosu, LL.M",
    role: "Senior Tax, IP & Regulatory Advisor",
    specialty: "FIRS/LIRS Tax Advisory, TCC, Trademark & NGO Trustees",
    experience: "6+ Years Practice",
    feeLabel: "From ₦20,000 / Session"
  },
  {
    id: "adv-adeyemi",
    name: "Tunde Adeyemi, ACA",
    role: "TaxPro Max & Financial Compliance Specialist",
    specialty: "VAT Registration, Corporate Tax Filings & Audit Readiness",
    experience: "7+ Years Experience",
    feeLabel: "From ₦25,000 / Session"
  }
];

export function getSessionUser() {
  const raw = localStorage.getItem("cb_user") || localStorage.getItem("ashcombe_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearSessionUser() {
  localStorage.removeItem("cb_token");
  localStorage.removeItem("cb_user");
  localStorage.removeItem("ashcombe_token");
  localStorage.removeItem("ashcombe_user");
}

export function getDynamicServices() {
  const stored = localStorage.getItem("ashcombe_services");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return STANDALONE_SERVICES;
    }
  }
  return STANDALONE_SERVICES;
}

export function getLagosDateOffset(daysToAdd = 1) {
  const now = new Date();
  const lagosNow = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
  lagosNow.setDate(lagosNow.getDate() + daysToAdd);
  const year = lagosNow.getFullYear();
  const month = String(lagosNow.getMonth() + 1).padStart(2, "0");
  const day = String(lagosNow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(dateStr) {
  if (!dateStr) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function logPlatformActivity(text) {
  const existing = JSON.parse(localStorage.getItem("ashcombe_activity") || "[]");
  const entry = {
    id: Date.now(),
    text,
    time:
      new Date().toLocaleString("en-NG", {
        timeZone: "Africa/Lagos",
        dateStyle: "medium",
        timeStyle: "short"
      }) + " WAT"
  };
  localStorage.setItem("ashcombe_activity", JSON.stringify([entry, ...existing.slice(0, 29)]));
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }
    const maxBytes = 4 * 1024 * 1024;
    if (file.size > maxBytes) {
      resolve({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
        fileData: "",
        tooLargeForInlinePreview: true
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
        fileData: typeof reader.result === "string" ? reader.result : "",
        tooLargeForInlinePreview: false
      });
    };
    reader.onerror = () => {
      resolve({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
        fileData: "",
        tooLargeForInlinePreview: false
      });
    };
    reader.readAsDataURL(file);
  });
}

export function saveVaultDocsLocally(docs) {
  try {
    localStorage.setItem("ashcombe_vault_docs", JSON.stringify(docs));
  } catch {
    const slimDocs = docs.map((d) => ({ ...d, fileData: "" }));
    try {
      localStorage.setItem("ashcombe_vault_docs", JSON.stringify(slimDocs));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function triggerFileDownload(doc) {
  if (!doc?.fileData) return;
  const link = document.createElement("a");
  link.href = doc.fileData;
  link.download = doc.fileName || "document";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatFileSize(bytes) {
  const num = Number(bytes || 0);
  if (!num) return "";
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function createRefId(prefix = "QCS") {
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function createTimeId(prefix = "DOC") {
  return `${prefix}-${Date.now()}`;
}
