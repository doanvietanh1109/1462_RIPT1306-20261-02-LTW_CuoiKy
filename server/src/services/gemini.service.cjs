const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const UNAVAILABLE_MESSAGE = "Xin lỗi, trợ lý AI hiện tạm thời không khả dụng. Vui lòng thử lại sau.";

const mapGeminiError = (status, providerError = {}) => {
  if (status === 429) {
    const detail = `${providerError.status || ""} ${providerError.message || ""}`.toLowerCase();
    const isQuota = /quota|billing|daily limit/.test(detail);
    return { statusCode: 503, code: isQuota ? "AI_QUOTA_EXCEEDED" : "AI_RATE_LIMITED", message: "Trợ lý AI đang bận. Vui lòng thử lại sau ít phút." };
  }
  if (status === 404) return { statusCode: 503, code: "AI_MODEL_UNAVAILABLE", message: UNAVAILABLE_MESSAGE };
  if (status === 401) return { statusCode: 503, code: "AI_AUTHENTICATION_ERROR", message: UNAVAILABLE_MESSAGE };
  if (status === 403) return { statusCode: 503, code: "AI_PERMISSION_ERROR", message: UNAVAILABLE_MESSAGE };
  if (status === 400) return { statusCode: 400, code: "AI_INVALID_REQUEST", message: "Không thể xử lý yêu cầu này. Hãy thử diễn đạt lại." };
  return { statusCode: 502, code: "AI_UPSTREAM_ERROR", message: UNAVAILABLE_MESSAGE };
};

const createChatError = (statusCode, code, message) => Object.assign(new Error(message), { statusCode, code });

const generateGeminiReply = async ({ message, apiKey, model = "gemini-2.5-flash", systemPrompt, fetchImpl = fetch, timeoutMs = 18000 }) => {
  if (!apiKey) throw createChatError(503, "AI_UNAVAILABLE", UNAVAILABLE_MESSAGE);
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
        contents: [{ role: "user", parts: [{ text: message.trim() }] }],
      }),
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw createChatError(timedOut ? 504 : 502, timedOut ? "AI_TIMEOUT" : "AI_NETWORK_ERROR", timedOut ? "Trợ lý AI phản hồi chậm. Vui lòng thử lại." : UNAVAILABLE_MESSAGE);
  }

  if (!response.ok) {
    let providerError = {};
    try { providerError = (await response.json())?.error || {}; } catch { /* Do not expose provider response bodies. */ }
    throw Object.assign(new Error("Gemini request failed"), mapGeminiError(response.status, providerError));
  }
  let payload;
  try { payload = await response.json(); } catch {
    throw createChatError(502, "AI_INVALID_RESPONSE", UNAVAILABLE_MESSAGE);
  }
  const parts = payload?.candidates?.[0]?.content?.parts;
  const reply = Array.isArray(parts) ? parts.map((part) => part?.text || "").join("").trim() : "";
  if (!reply) throw createChatError(502, "AI_EMPTY_RESPONSE", UNAVAILABLE_MESSAGE);
  return reply;
};

module.exports = { generateGeminiReply, mapGeminiError, UNAVAILABLE_MESSAGE };
