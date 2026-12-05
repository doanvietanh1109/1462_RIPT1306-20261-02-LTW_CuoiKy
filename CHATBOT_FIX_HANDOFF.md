# Bàn giao sửa lỗi chatbot production

## Trạng thái

- Phương án: giữ chatbot trên backend Render; frontend Vercel tiếp tục gọi API base Render qua `VITE_API_URL`.
- Production đã xác nhận gửi `POST https://ript-rental-api.onrender.com/api/chat/gemini`, nhận HTTP 503 và `errors.code = AI_CONFIGURATION_ERROR`.
- Trong source backend tại base revision, code đó chỉ được trả sau khi Gemini trả 400/401/403. Thiếu key có nhánh riêng `AI_UNAVAILABLE` trước khi gọi Gemini. Do đó, nếu production đang chạy đúng mapping đó, request có tới Gemini; key không thể kết luận là thiếu. Cấu hình Render và deployment SHA chưa được kiểm tra nên chưa kết luận được nguyên nhân 400/401/403.
- Source được sửa để phân biệt request không hợp lệ, authentication, permission, model, quota/rate, network và timeout; lỗi provider không trả raw body/key cho browser.
- Chưa push, deploy, đổi Dashboard/env hoặc kiểm thử website sau deploy. **Production chưa được xác nhận đã sửa.**

## File đã sửa

- Đã sửa: `client/src/components/common/ChatbotWidget.jsx`, `server/src/config/env.js`, `server/src/controllers/chat.controller.js`, `server/package.json`, `server/package-lock.json`, `server/test/chat-prompt.test.js`.
- File mới: `server/src/services/gemini.service.cjs`, `server/test/chat-http-integration.test.js`, `VERCEL_CHATBOT_DEPLOY_GUIDE.md`, tài liệu bàn giao này.
- `CHATBOT_FIX_HANDOFF.patch` là patch áp dụng từ base revision bên dưới; patch chứa toàn bộ file đã sửa và file mới nêu trên, bao gồm cả `server/package-lock.json`. Patch không tự chứa chính nó.
- Không còn file Function `client/api/chat/gemini.js`, `client/lib/chatGeminiCore.cjs`, chat client same-origin `client/src/api/chatApi.js` hoặc test Function `client/test/chat-vercel-function.test.js`. `client/vercel.json` chỉ giữ SPA rewrite như base.

Đã bỏ Function `/api/chat/gemini` và chat client same-origin đang có trong working tree, vì lựa chọn là giữ Render. Các API nghiệp vụ khác vẫn dùng `apiRequest`/`VITE_API_URL`, không đổi route hay contract. Không thêm dependency, secret, schema DB, seed hoặc migration.

## Nhận patch trong clone đích

Patch được tạo trên base `b4460a9508c1098c2acf0b1909bf91046b26eebb`. Chuyển file `CHATBOT_FIX_HANDOFF.patch` riêng cùng hai tài liệu bàn giao. Trong clone đích, checkout đúng base (hoặc đối chiếu và xử lý diff nếu branch đã tiến lên), kiểm tra working tree trước rồi chạy từ repository root:

```sh
git apply --check CHATBOT_FIX_HANDOFF.patch
git apply CHATBOT_FIX_HANDOFF.patch
git diff --check
git status --short
```

Sau áp dụng, xác nhận status có đủ sáu file đã sửa và bốn file mới như danh sách trên; riêng lockfile phải hiện `server/package-lock.json`. Chạy lại test/build trước khi bạn tự commit/push.

## Việc người deploy cần thực hiện

1. Xác nhận đúng repository, branch và Render service đang chạy backend trong thư mục `server/`.
2. Xem Render Events/Logs và deployment SHA; không hiển thị env hoặc key. Dùng `VERCEL_CHATBOT_DEPLOY_GUIDE.md` để kiểm tra các giá trị 400/401/403 trước đây chưa thể phân biệt từ response cũ.
3. Cấu hình Render Root Directory `server`, Build `npm ci`, Start `npm start`, Node `>=22 <26`.
4. Xác nhận `GEMINI_API_KEY` có mặt phía server và key/project được phép gọi Gemini. Để `GEMINI_MODEL` trống dùng default `gemini-2.5-flash`, hoặc dùng model ID đã xác nhận. Lưu env rồi deploy/restart để backend nhận cấu hình mới.
5. Xác nhận Vercel Production có `VITE_API_URL=https://ript-rental-api.onrender.com/api`. Nếu thay đổi, tạo frontend deployment mới. Không thêm Gemini key vào Vercel/client.
6. Deploy commit source này theo quy trình của bạn. Sau đó thử đúng một câu hỏi từ website production, kiểm tra Network là POST tới Render và response JSON `success: true`, `data.reply` không rỗng.
7. Kiểm tra một luồng API nghiệp vụ (đăng nhập, tìm/list phòng, hoặc thao tác hiện có) để bảo đảm không regression.

Đừng báo “production fixed” trước khi bước 6 thành công. Xem bảng xử lý code và checklist đầy đủ trong `VERCEL_CHATBOT_DEPLOY_GUIDE.md`.

## Giới hạn

Không có Render Dashboard/logs, Vercel config hoặc Gemini key/project console trong phiên này. Không gọi Gemini thật. Test dùng fetch mock. Production commit chưa đối chiếu; kết luận về `AI_CONFIGURATION_ERROR` được xác nhận từ mapping source hiện có và phải đối chiếu deployment SHA trước khi gán chắc chắn cho tiến trình production.

## Kiểm tra source gần nhất

- Frontend `npm test`: 43/43 đạt.
- Backend `npm test`: 83/83 đạt, gồm route contract test và mock upstream auth error.
- Frontend `npm run typecheck` và `npm run build`: đạt.
- `node --check` các file backend đã sửa, `git diff --check`: đạt.
- Bundle frontend không chứa `GEMINI_API_KEY` identifier hoặc credential thử nghiệm.
- Trạng thái hiện tại là thay đổi chưa commit trên branch `feat/room-category-typescript`; không push/deploy.
