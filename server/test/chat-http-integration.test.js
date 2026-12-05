const test = require("node:test");
const assert = require("node:assert/strict");
const router = require("../src/routes/chat.routes");
const { env } = require("../src/config/env");
const { Room } = require("../src/models/room.model");

test("Express chatbot route preserves JSON API contract with Gemini mocked", async () => {
  const oldFetch = global.fetch;
  const oldFind = Room.find;
  const oldKey = env.GEMINI_API_KEY;
  const oldModel = env.GEMINI_MODEL;
  env.GEMINI_API_KEY = "local-integration-only";
  env.GEMINI_MODEL = "gemini-local-test";
  Room.find = () => ({
    select() { return this; }, sort() { return this; }, limit() { return this; },
    lean: async () => [{ title: "Phòng test", category: "Phòng trọ", price: 2500000, district: "Cầu Giấy", area: 20, amenities: ["Wi-Fi"] }],
  });
  global.fetch = async (_url, options) => {
    assert.equal(JSON.parse(options.body).contents[0].parts[0].text, "Xin chào");
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Xin chào từ Gemini giả lập." }] } }] }), { status: 200 });
  };
  try {
    const req = { method: "POST", url: "/gemini", body: { message: "Xin chào" } };
    const res = {
      statusCode: 200, body: null,
      status(code) { this.statusCode = code; return this; },
      json(value) { this.body = value; return this; },
    };
    await new Promise((resolve, reject) => {
      router.handle(req, res, (error) => error ? reject(error) : resolve());
      setImmediate(resolve);
    });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      success: true,
      message: "Chat response generated",
      data: { reply: "Xin chào từ Gemini giả lập.", model: "gemini-local-test" },
    });
  } finally {
    global.fetch = oldFetch;
    Room.find = oldFind;
    env.GEMINI_API_KEY = oldKey;
    env.GEMINI_MODEL = oldModel;
  }
});
