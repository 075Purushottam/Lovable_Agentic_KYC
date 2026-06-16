// // REST client for the investigation backend.
// // Override the base URL by setting VITE_BACKEND_URL.

// export const BACKEND_URL =
//   (import.meta.env.VITE_BACKEND_URL as string | undefined) ?? "http://localhost:8000";

// export async function startInvestigation(): Promise<unknown> {
//   const res = await fetch(`${BACKEND_URL}/start-investigation`, { method: "POST" });
//   if (!res.ok) throw new Error(`startInvestigation failed: ${res.status}`);
//   return res.json().catch(() => ({}));
// }

// export async function submitReview(
//   caseId: string,
//   action: "APPROVE" | "REJECT" | "ESCALATE",
// ): Promise<unknown> {
//   const res = await fetch(`${BACKEND_URL}/review-action`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ case_id: caseId, action }),
//   });
//   if (!res.ok) throw new Error(`submitReview failed: ${res.status}`);
//   return res.json().catch(() => ({}));
// }
// REST client for the investigation backend.
// Override the base URL by setting VITE_BACKEND_URL.

export const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL as string | undefined) ?? "http://localhost:8000";

export async function startInvestigation(caseId?: string): Promise<unknown> {
  const res = await fetch(`${BACKEND_URL}/start-investigation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ case_id: caseId }),
  });
  if (!res.ok) throw new Error(`startInvestigation failed: ${res.status}`);
  return res.json().catch(() => ({}));
}

export async function submitReview(
  caseId: string,
  action: "APPROVE" | "REJECT" | "ESCALATE",
): Promise<unknown> {
  const res = await fetch(`${BACKEND_URL}/review-action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ case_id: caseId, action }),
  });
  if (!res.ok) throw new Error(`submitReview failed: ${res.status}`);
  return res.json().catch(() => ({}));
}


export function reportUrl(caseId: string): string {
  return `${BACKEND_URL}/report/${encodeURIComponent(caseId)}`;
}
export async function fetchReportPreview(caseId: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BACKEND_URL}/report/${encodeURIComponent(caseId)}/preview`);
  if (!res.ok) throw new Error(`fetchReportPreview failed: ${res.status}`);
  return res.json();
}
export async function downloadReport(caseId: string): Promise<void> {
  const res = await fetch(reportUrl(caseId));
  if (!res.ok) throw new Error(`downloadReport failed: ${res.status}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `KYC_Investigation_Report_${caseId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface UploadDocumentsResponse {
  case_id: string;
  uploaded_documents: string[];
  status: string;
}

export interface DocumentUploadPayload {
  aadhaar_file?: File | null;
  pan_file?: File | null;
  passport_file?: File | null;
  license_file?: File | null;
  salary_slip_file?: File | null;
  signature_file?: File | null;
  supporting_documents?: File[];
}

export async function uploadDocuments(
  payload: DocumentUploadPayload,
): Promise<UploadDocumentsResponse> {
  const fd = new FormData();
  const single: Array<[keyof DocumentUploadPayload, string]> = [
    ["aadhaar_file", "aadhaar_file"],
    ["pan_file", "pan_file"],
    ["passport_file", "passport_file"],
    ["license_file", "license_file"],
    ["salary_slip_file", "salary_slip_file"],
    ["signature_file", "signature_file"],
  ];
  for (const [key, field] of single) {
    const f = payload[key] as File | null | undefined;
    if (f) fd.append(field, f);
  }
  (payload.supporting_documents ?? []).forEach((f) =>
    fd.append("supporting_documents[]", f),
  );

  const res = await fetch(`${BACKEND_URL}/upload-documents`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error(`uploadDocuments failed: ${res.status}`);
  return res.json();
}
