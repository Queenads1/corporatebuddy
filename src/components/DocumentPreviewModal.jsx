import { useState } from "react";
import { formatFileSize, triggerFileDownload } from "../utils/portalHelpers";

export default function DocumentPreviewModal({
  doc,
  loadingFile = false,
  onClose,
  canVerify = false,
  onVerifyToggle
}) {
  const [reviewNote, setReviewNote] = useState(doc?.reviewNote || "");

  if (!doc) return null;

  const isImage =
    doc.mimeType?.startsWith("image/") ||
    doc.fileData?.startsWith("data:image/") ||
    (/\.(png|jpe?g|gif|webp)$/i.test(doc.fileName || "") && Boolean(doc.fileData));

  const isPdf =
    doc.mimeType === "application/pdf" ||
    doc.fileData?.startsWith("data:application/pdf") ||
    (/\.pdf$/i.test(doc.fileName || "") && Boolean(doc.fileData));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem", marginBottom: "1rem" }}>
          <div style={{ minWidth: 0 }}>
            <span className="card-tag" style={{ marginBottom: "0.35rem" }}>
              {doc.category || "Vault Document"}
            </span>
            <h3 className="card-title" style={{ marginBottom: "0.25rem", wordBreak: "break-word" }}>
              {doc.fileName}
            </h3>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
              <span className={`status-badge ${doc.verifiedByQcs ? "badge-green" : "badge-yellow"}`}>
                {doc.verifiedByQcs ? "✓ QCS Verified" : "Pending Verification"}
              </span>
              {doc.fileSize ? (
                <span className="status-badge badge-grey">{formatFileSize(doc.fileSize)}</span>
              ) : null}
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close inspector">
            ✕
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.75rem",
            background: "#F8FAFC",
            border: "1px solid #E2E8F0",
            borderRadius: "10px",
            padding: "0.9rem",
            fontSize: "0.84rem"
          }}
        >
          <div>
            <div style={{ color: "#5A687D", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>Client / Entity</div>
            <strong>{doc.businessName || doc.clientName || "Client Entity"}</strong>
            <div style={{ color: "#5A687D", wordBreak: "break-all" }}>{doc.clientEmail || "—"}</div>
          </div>
          <div>
            <div style={{ color: "#5A687D", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>Uploaded By</div>
            <strong>{doc.uploadedBy || "Client"}</strong>
            <div style={{ color: "#5A687D" }}>Date: {doc.uploadDate || "Recently"}</div>
          </div>
          <div>
            <div style={{ color: "#5A687D", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>Reference / Expiry</div>
            <strong>{doc.requestId || "Vault Record"}</strong>
            <div style={{ color: doc.expiryDate ? "#B45309" : "#5A687D" }}>
              Expiry: {doc.expiryDate || "No Expiry"}
            </div>
          </div>
        </div>

        <div className="doc-preview-frame">
          {loadingFile ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "#5A687D" }}>
              Loading document preview...
            </div>
          ) : doc.fileData ? (
            isImage ? (
              <img
                src={doc.fileData}
                alt={doc.fileName}
                style={{ maxWidth: "100%", maxHeight: "52vh", objectFit: "contain" }}
              />
            ) : isPdf ? (
              <iframe
                src={doc.fileData}
                title={doc.fileName}
                style={{ width: "100%", height: "50vh", border: "none" }}
              />
            ) : (
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <div style={{ fontWeight: 700, color: "#10243A", marginBottom: "0.35rem" }}>
                  File Ready for Download
                </div>
                <p style={{ fontSize: "0.86rem", color: "#5A687D", marginBottom: "1rem" }}>
                  Inline browser preview is not supported for this file format ({doc.mimeType || "Document"}). Download to inspect locally.
                </p>
                <button type="button" className="btn-primary" onClick={() => triggerFileDownload(doc)}>
                  Download {doc.fileName}
                </button>
              </div>
            )
          ) : (
            <div style={{ padding: "2rem", textAlign: "center", maxWidth: "460px" }}>
              <div style={{ fontWeight: 700, color: "#10243A", marginBottom: "0.35rem" }}>
                Metadata Record Only (No File Binary Attached)
              </div>
              <p style={{ fontSize: "0.85rem", color: "#5A687D", marginBottom: 0 }}>
                This document was logged as metadata before binary preview storage or exceeded the 4 MB inline preview limit. Clients uploading new PDF/image files from the Client Dashboard will render live previews here.
              </p>
            </div>
          )}
        </div>

        {canVerify && (
          <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: "1rem", marginTop: "0.5rem" }}>
            <div className="form-group">
              <label className="form-label">QCS Inspection / Verification Note (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., CAC Certificate verified against public registry"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                {doc.verifiedByQcs ? (
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ color: "#B91C1C", borderColor: "#FCA5A5" }}
                    onClick={() => onVerifyToggle(doc, false, reviewNote)}
                  >
                    Revoke Verification / Mark Pending
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onVerifyToggle(doc, true, reviewNote)}
                  >
                    ✓ Verify Document Now
                  </button>
                )}
                {doc.fileData && (
                  <button type="button" className="btn-outline" onClick={() => triggerFileDownload(doc)}>
                    Download File
                  </button>
                )}
              </div>
              <button type="button" className="btn-outline" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}

        {!canVerify && (
          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", justifyContent: "flex-end", marginTop: "0.75rem" }}>
            {doc.reviewNote && (
              <div style={{ flex: "1 1 240px", fontSize: "0.84rem", background: "#F8FAFC", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                <strong>QCS Note:</strong> {doc.reviewNote}
              </div>
            )}
            {doc.fileData && (
              <button type="button" className="btn-primary" onClick={() => triggerFileDownload(doc)}>
                Download File
              </button>
            )}
            <button type="button" className="btn-outline" onClick={onClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
