# Hướng dẫn đưa chatbot Render lên production

## Phương án đã chọn

Giữ kiến trúc hiện tại: frontend trên Vercel gọi `POST https://ript-rental-api.onrender.com/api/chat/gemini`; backend Render gọi Gemini. Không tạo Vercel Function cho chatbot. Bằng chứng production đã bắt được request tới Render và JSON `AI_CONFIGURATION_ERROR`; do đó request đã tới backend đang phục vụ production. Sửa/configure đúng backend này là đường ít thay đổi nhất.

Frontend gọi qua `VITE_API_URL`, biến này cũng là API base URL của các tính năng nghiệp vụ. Giữ nó trỏ tới backend Render hiện hành, không đổi API nghiệp vụ sang route chatbot riêng.

## Điều đã xác định về `AI_CONFIGURATION_ERROR`

Trong source backend tại base revision trước thay đổi, `mapGeminiError()` tạo code này chỉ khi HTTP response từ Gemini là **400, 401 hoặc 403**; handler đổi status thành **503**. Nhánh thiếu `GEMINI_API_KEY` chạy trước lệnh `fetch` và trả `503 AI_UNAVAILABLE`, nên thiếu key hoàn toàn không tạo `AI_CONFIGURATION_ERROR` trong source đó. Với code mapping này, đã có request upstream tới `generateContent` trước lỗi.

Code cũ gộp ba lỗi khác nhau thành một code. Bản sửa hiện phân loại:

| Gemini status | Code sau bản sửa | Diễn giải cần kiểm tra |
|---|---|---|
| 400 | `AI_INVALID_REQUEST` (HTTP 400 cho caller) | Payload/model parameter/API request không hợp lệ; kiểm tra mã nguồn/deployment và model value. |
| 401 | `AI_AUTHENTICATION_ERROR` (HTTP 503 cho caller) | Gemini không chấp nhận credential gửi từ backend; kiểm tra secret/key/project/API access. |
| 403 | `AI_PERMISSION_ERROR` (HTTP 503 cho caller) | Credential tới được provider nhưng project/key không được phép dùng API/model hoặc bị policy/quota access chặn. |
| 404 | `AI_MODEL_UNAVAILABLE` (HTTP 503) | Model hoặc endpoint không tồn tại/không khả dụng cho request. |
| 429 | `AI_RATE_LIMITED` hoặc `AI_QUOTA_EXCEEDED` (HTTP 503) | Rate/quota/billing; bản sửa phân loại quota khi provider error có tín hiệu quota. |

Mã cũ không giữ lại body Gemini trong response để phân biệt 400 cụ thể. Không thể xác định từ mã `AI_CONFIGURATION_ERROR` duy nhất rằng key sai, model sai hay policy/project sai. Không đọc hoặc đưa giá trị key vào log.

## Người deploy cần làm

### 1. Xác nhận đúng source và service

Repo source có thư mục `client/` và `server/`. Xác nhận Render service `ript-rental-api` đang build đúng repo/branch và backend từ thư mục `server/`. Không chạy seed/migration.

Thiết lập service Render:

| Trường | Giá trị |
|---|---|
| Root Directory | `server` |
| Runtime | Node.js, version trong khoảng `>=22 <26` (hoặc Node 24 LTS) |
| Build Command | `npm ci` |
| Start Command | `npm start` |

`server/package.json` hiện khai báo `engines.node` là `>=22 <26`. Render lấy phiên bản Node theo cấu hình service, `.node-version`/`.nvmrc` hoặc package `engines`; xác nhận Build Logs cho thấy Node phù hợp trước khi kiểm tra runtime. Xem [Render: Setting Your Node.js Version](https://render.com/docs/node-version).

### 2. Cấu hình Render Environment

Trong Render Dashboard → service `ript-rental-api` → Environment:

| Biến | Hướng dẫn |
|---|---|
| `GEMINI_API_KEY` | Bắt buộc. Đặt API key có quyền gọi Gemini Developer API trong secret env phía server. Không dán vào source, frontend `VITE_*`, ticket, log hay request từ browser. |
| `GEMINI_MODEL` | Tùy chọn. Tạm thời xóa/để trống để dùng default source `gemini-2.5-flash`, hoặc đặt chính xác model đã xác nhận được phép dùng với key/project này. Không dùng giá trị hiển thị tên thương mại thay cho model ID. |
| `NODE_VERSION` | Tuỳ chọn nếu muốn pin runtime; đặt version Node thuộc khoảng source cho phép, hiện khuyến nghị `24.22.1`. |

Kiểm tra key trong provider console bằng người có quyền, nhưng **không đọc, in hoặc gửi giá trị key cho Codex**. Nếu thay env, lưu và deploy/restart đúng service để tiến trình mới nhận biến. Không bật log dump env.

### 3. Xác nhận frontend Vercel trỏ đúng backend

Trong Vercel Project → Settings → Environment Variables, xác nhận `VITE_API_URL` cho Production là:

```text
https://ript-rental-api.onrender.com/api
```

Giữ các biến build hiện có của frontend. Thay đổi `VITE_API_URL` cần một frontend deployment mới vì Vite nhúng biến lúc build. Không thêm `GEMINI_API_KEY` vào Vercel frontend; Gemini key chỉ ở Render server.

### 4. Sau deploy: xác minh từng bước

1. Trong Render Events/Logs xác nhận deploy commit chứa bản sửa hoàn tất, service khởi động thành công, không có crash do runtime/dependency.
2. Mở website production → DevTools → Network; gửi đúng một tin nhắn ngắn.
3. Xác nhận Request URL là `https://ript-rental-api.onrender.com/api/chat/gemini`, method `POST`, body chỉ chứa `message`, response là JSON. Không chụp/ghi lại request headers có key.
4. Thành công là HTTP 200 với `success: true` và `data.reply` không rỗng; chatbot hiển thị câu trả lời và Network không có request tới localhost hoặc `/api/chat/gemini` same-origin Vercel.
5. Kiểm tra các chức năng nghiệp vụ (đăng nhập, danh sách/tìm kiếm phòng và một thao tác hiện có) vẫn gọi cùng API base Render và hoạt động.
6. Chỉ báo đã sửa production sau khi có request thật thành công ở website. Một build/test mock không đủ.

### 5. Nếu chatbot vẫn lỗi

Sau bản sửa, response `errors.code` cho biết nhánh đã xảy ra. Chia sẻ với người bảo trì chỉ timestamp, deployment SHA, URL/method/status, `errors.code`, và log đã khử bí mật. Không gửi request headers, env dump, API key hoặc provider body chứa metadata nhạy cảm.

| Code | Việc kiểm tra tiếp theo |
|---|---|
| `AI_UNAVAILABLE` | Biến `GEMINI_API_KEY` không được tiến trình backend nhận. Xác nhận đúng service/environment và redeploy sau khi thêm. |
| `AI_AUTHENTICATION_ERROR` | Kiểm tra key có hợp lệ, không có dấu quote/whitespace dư, thuộc project/API phù hợp. Không đổi model trước khi xem log an toàn/provider console. |
| `AI_PERMISSION_ERROR` | Kiểm tra quyền API/model, project/key policy, trạng thái/quota access của provider. |
| `AI_INVALID_REQUEST` | Kiểm tra model ID, body/parameter và commit chạy trên Render. Không coi đây tự động là thiếu key. |
| `AI_MODEL_UNAVAILABLE` | Xác nhận model ID được liệt kê/cho phép cho project/key đang dùng; bỏ `GEMINI_MODEL` để thử default nếu cần. |
| `AI_QUOTA_EXCEEDED` / `AI_RATE_LIMITED` | Kiểm tra quota, billing và giới hạn request của provider. |
| `AI_NETWORK_ERROR` / `AI_TIMEOUT` | Kiểm tra kết nối outbound và thời gian xử lý Render/provider; không in thông tin nhạy cảm. |

## Vì sao không chuyển chatbot sang Vercel Function ở đợt này

Vercel Function là một kiến trúc khác, cần `GEMINI_API_KEY` thêm ở Vercel, đổi frontend sang same-origin, kiểm tra Root Directory/routing/deployment, và bản Function hiện không lấy inventory MongoDB. Trong khi đó production đã đi tới backend Render; `AI_CONFIGURATION_ERROR` là phản hồi được backend tạo sau lỗi Gemini. Chuyển sang Vercel không khắc phục credential/model/quyền chưa rõ, làm tăng thay đổi và có thể bỏ ngữ cảnh danh sách phòng. Vì vậy source đã bỏ Function/chat client riêng để chỉ còn đường Render.
