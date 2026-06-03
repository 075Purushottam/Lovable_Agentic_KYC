// REST client for the investigation backend.
// Override the base URL by setting VITE_BACKEND_URL.

export const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL as string | undefined) ?? "http://localhost:8000";

export async function startInvestigation(): Promise<unknown> {
  const res = await fetch(`${BACKEND_URL}/start-investigation`, { method: "POST" });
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
