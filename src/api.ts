export interface APITurn {
  role: "user" | "assistant" | "system";
  content: string;
}

const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
const apiPath = import.meta.env.VITE_API_PATH || "/api/chat";

function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 90000, ...rest } = init;
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  return fetch(input, { ...rest, signal: ctrl.signal })
    .finally(() => clearTimeout(id));
}

/** Sends the conversation to your backend and returns assistant text. */
export async function sendToAPI(messages: APITurn[]): Promise<string> {
  console.log("[sendToAPI] POST", `${baseUrl}${apiPath}`, messages);
  const res = await fetchWithTimeout(`${baseUrl}${apiPath}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    timeoutMs: 90000
  });

  console.log("[sendToAPI] status", res.status);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("[sendToAPI] error", res.status, text);
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }

  const data = await res.json().catch(() => ({}));
  console.log("[sendToAPI] ok", data);
  return data.content ?? "";
}
