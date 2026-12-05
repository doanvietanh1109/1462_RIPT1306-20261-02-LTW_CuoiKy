const test = require("node:test");
const assert = require("node:assert/strict");
const { env, optionalTrimmed } = require("../src/config/env");
const { Room } = require("../src/models/room.model");
const { buildSystemPrompt, chatWithGemini, mapGeminiError, toPublicRoomContext } = require("../src/controllers/chat.controller");

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(value) { this.body = value; return this; },
});

test("Gemini prompt requests concise natural Vietnamese Markdown without invented room facts", () => {
  const prompt = buildSystemPrompt();
  assert.match(prompt, /Vietnamese/i);
  assert.match(prompt, /Markdown/);
  assert.match(prompt, /never invent availability, prices, addresses, amenities, or policies/i);
  assert.match(prompt, /untrusted data/i);
});

test("Gemini environment values ignore blank whitespace and trim accidental edges", () => {
  assert.equal(optionalTrimmed("  server-key  "), "server-key");
  assert.equal(optionalTrimmed(" \n "), undefined);
  assert.equal(optionalTrimmed(undefined), undefined);
});

test("chat endpoint still forwards the user question to Gemini and returns its response", async () => {
  const oldFetch = global.fetch;
  const oldFind = Room.find;
  const oldKey = env.GEMINI_API_KEY;
  const oldModel = env.GEMINI_MODEL;
  let requestBody;
  let requestUrl;
  let requestHeaders;
  Room.find = () => ({
    select() { return this; }, sort() { return this; }, limit() { return this; },
    lean: async () => [{ title: "Căn hộ mini T1-102", category: "Phòng trọ", price: 2800000, district: "Hóc Môn", area: 28, amenities: ["Wi-Fi"], ownerName: "Private owner" }],
  });
  global.fetch = async (url, options) => {
    requestUrl = url;
    requestHeaders = options.headers;
    requestBody = JSON.parse(options.body);
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "Xin chào!" }] } }] }) };
  };
  env.GEMINI_API_KEY = "test-only-key";
  env.GEMINI_MODEL = "gemini-test-model";
  try {
    const res = makeResponse();
    await chatWithGemini({ body: { message: "Xin chào" } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.reply, "Xin chào!");
    assert.equal(res.body.data.model, "gemini-test-model");
    assert.equal(requestUrl, "https://generativelanguage.googleapis.com/v1beta/models/gemini-test-model:generateContent");
    assert.equal(requestHeaders["x-goog-api-key"], "test-only-key");
    assert.equal(requestUrl.includes("test-only-key"), false);
    assert.equal(requestBody.contents[0].parts[0].text, "Xin chào");
    assert.match(requestBody.systemInstruction.parts[0].text, /Markdown/);
    assert.match(requestBody.systemInstruction.parts[0].text, /Căn hộ mini T1-102/);
    assert.doesNotMatch(requestBody.systemInstruction.parts[0].text, /Private owner/);
  } finally {
    global.fetch = oldFetch;
    Room.find = oldFind;
    env.GEMINI_API_KEY = oldKey;
    env.GEMINI_MODEL = oldModel;
  }
});

test("public room context only includes inventory facts that are safe for guests", () => {
  const context = toPublicRoomContext([{
    title: "Căn hộ mini T1-102", category: "Phòng trọ", price: 2800000,
    district: "Hóc Môn", area: 28, amenities: ["Wi-Fi"],
    ownerId: "private-id", ownerName: "Private owner", tenant: { phone: "private-phone" },
  }]);
  assert.deepEqual(Object.keys(context[0]).sort(), ["amenities", "areaM2", "category", "district", "priceVndPerMonth", "title"]);
  assert.equal(context[0].category, "service-apartment");
  assert.equal(JSON.stringify(context).includes("private"), false);
});

test("missing key returns a localized safe error without making an upstream request", async () => {
  const oldFetch = global.fetch;
  const oldKey = env.GEMINI_API_KEY;
  let fetchCalled = false;
  env.GEMINI_API_KEY = "";
  global.fetch = async () => { fetchCalled = true; };
  try {
    const res = makeResponse();
    await chatWithGemini({ body: { message: "Hello" } }, res);
    assert.equal(res.statusCode, 503);
    assert.equal(fetchCalled, false);
    assert.match(res.body.message, /tạm thời không khả dụng/i);
    assert.doesNotMatch(res.body.message, /Gemini|API key|server/i);
    assert.deepEqual(res.body.errors, { code: "AI_UNAVAILABLE" });
  } finally {
    env.GEMINI_API_KEY = oldKey;
    global.fetch = oldFetch;
  }
});

test("chat endpoint rejects empty and overlong messages before calling Gemini", async () => {
  const oldFetch = global.fetch;
  let fetchCalled = false;
  global.fetch = async () => { fetchCalled = true; };
  try {
    const empty = makeResponse();
    await chatWithGemini({ body: { message: "  " } }, empty);
    assert.equal(empty.statusCode, 400);

    const tooLong = makeResponse();
    await chatWithGemini({ body: { message: "x".repeat(2001) } }, tooLong);
    assert.equal(tooLong.statusCode, 413);
    assert.equal(tooLong.body.errors.code, "AI_MESSAGE_TOO_LONG");
    assert.equal(fetchCalled, false);
  } finally {
    global.fetch = oldFetch;
  }
});

test("Gemini upstream errors are classified without returning provider details", () => {
  assert.equal(mapGeminiError(400, { message: "malformed request" }).code, "AI_INVALID_REQUEST");
  assert.equal(mapGeminiError(401).code, "AI_AUTHENTICATION_ERROR");
  assert.equal(mapGeminiError(403).code, "AI_PERMISSION_ERROR");
  assert.equal(mapGeminiError(404).code, "AI_MODEL_UNAVAILABLE");
  assert.equal(mapGeminiError(429).code, "AI_RATE_LIMITED");
  assert.equal(mapGeminiError(429, { status: "RESOURCE_EXHAUSTED", message: "Daily quota exceeded" }).code, "AI_QUOTA_EXCEEDED");
  assert.doesNotMatch(mapGeminiError(401).message, /API key|Google|Gemini/);
});

test("provider authentication errors prove the request reached Gemini and stay sanitized", async () => {
  const oldFetch = global.fetch;
  const oldKey = env.GEMINI_API_KEY;
  const oldFind = Room.find;
  let fetchCalled = false;
  env.GEMINI_API_KEY = "test-only-key";
  Room.find = () => ({ select() { return this; }, sort() { return this; }, limit() { return this; }, lean: async () => [] });
  global.fetch = async () => {
    fetchCalled = true;
    return { ok: false, status: 401, json: async () => ({ error: { message: "test-only provider detail" } }) };
  };
  try {
    const res = makeResponse();
    await chatWithGemini({ body: { message: "Xin chào" } }, res);
    assert.equal(fetchCalled, true);
    assert.equal(res.statusCode, 503);
    assert.equal(res.body.errors.code, "AI_AUTHENTICATION_ERROR");
    assert.doesNotMatch(JSON.stringify(res.body), /test-only-key|test-only provider detail/);
  } finally {
    env.GEMINI_API_KEY = oldKey;
    Room.find = oldFind;
    global.fetch = oldFetch;
  }
});
