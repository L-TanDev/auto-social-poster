# 📋 Ghi chú: Postiz API & Các mạng xã hội

> File này ghi lại các lưu ý thực tế khi làm việc với Postiz API và từng nền tảng mạng xã hội.
> Cập nhật lần cuối: 2026-03-18

---

## 🔧 Postiz API — Lưu ý chung

### Authentication
- Header xác thực là `Authorization: <API_KEY>` — **KHÔNG** có prefix `Bearer`
- Nếu dùng `Bearer <API_KEY>` sẽ bị lỗi `401 Unauthorized`
- API Key lấy từ Postiz Dashboard > Settings > API

### Base URL
- Cloud chính thức: `https://api.postiz.com/public/v1`
- Self-hosted: tự điền vào `POSTIZ_BASE_URL` trong `.env.local`
- Nhớ không có dấu `/` ở cuối URL

### Đăng bài (`POST /posts`)

**Cấu trúc `posts[]` array:**
- Mỗi phần tử trong `posts[]` tương ứng với **1 kênh** (integration)
- `integration.id` là ID lấy từ `GET /integrations` — không phải tên kênh
- `value[]` là array nhưng thực tế chỉ cần **1 phần tử** chứa content + image

**Trường `type`:**
| Giá trị | Ý nghĩa |
|---|---|
| `'now'` | Đăng ngay lập tức |
| `'schedule'` | Lên lịch theo `date` |
| `'draft'` | Lưu nháp trong Postiz |

**Trường `date`:**
- Phải là ISO 8601 string: `new Date().toISOString()`
- Khi type là `'now'` thì date vẫn cần truyền (có thể truyền thời điểm hiện tại)

**Trường `settings`:**
- `__type` phải khớp với `identifier` của integration
- `twitter` identifier trong Postiz thực ra là `x` — cần map lại:
  ```ts
  if (identifier === 'twitter') providerType = 'x';
  ```
- Thiếu `settings` có thể gây lỗi trên một số platform

**Response trả về:**
- Là **array** dù chỉ đăng 1 bài
- Lấy postiz ID: `response[0].postId`
- Luôn kiểm tra `response.length > 0` trước khi truy cập

### Upload media (`POST /upload`)
- Dùng `FormData`, không phải JSON
- **Không** set `Content-Type` header thủ công khi dùng FormData (browser/Node tự set boundary)
- Response trả về `{ id, path }` — cả 2 đều cần khi embed vào post:
  ```ts
  image: [{ id: mediaResponse.id, path: mediaResponse.path }]
  ```
- Upload ảnh **trước** khi gọi `createPost`

### Lấy integrations (`GET /integrations`)
- Trả về danh sách kênh đã kết nối trong Postiz
- Mỗi integration có: `id`, `name`, `identifier`, `picture`
- `identifier` là loại nền tảng: `facebook`, `x`, `instagram`, `linkedin`...
- Cần gọi lại API này nếu user thêm/xóa kênh trong Postiz Dashboard

### Xử lý lỗi
- Khi `response.ok === false`, body có thể là JSON hoặc text — dùng `.catch(() => ({}))` để an toàn:
  ```ts
  const errorData = await response.json().catch(() => ({}));
  ```
- Lỗi phổ biến từ Postiz:
  | HTTP Code | Nguyên nhân thường gặp |
  |---|---|
  | `401` | Sai API key hoặc format Authorization header |
  | `400` | Sai cấu trúc payload (thiếu `settings`, sai `__type`...) |
  | `422` | Vi phạm rule của platform (ảnh thiếu, content quá dài...) |
  | `500` | Lỗi nội bộ Postiz hoặc token bên thứ 3 hết hạn |

---

## 📘 Facebook

### Lưu ý
- Identifier: `facebook`
- Hỗ trợ: text, ảnh, video
- Settings: `{ __type: 'facebook' }`
- Không giới hạn ký tự nghiêm ngặt (nhưng nên giữ dưới 63.206 ký tự)
- Ảnh hỗ trợ: JPEG, PNG, GIF, BMP — tối đa 4MB mỗi ảnh
- Có thể đăng lên **Page** hoặc **Group** tùy integration được kết nối

### Hay gặp
- Nếu token Facebook hết hạn (~60 ngày), phải reconnect trong Postiz Dashboard
- Đăng lên Group cần phê duyệt nếu Group có moderation

---

## 🐦 X / Twitter

### Lưu ý
- Identifier trong Postiz: **`x`** (không phải `twitter`)
  ```ts
  // Nếu API trả về identifier = 'twitter', cần map sang 'x'
  if (identifier === 'twitter') providerType = 'x';
  ```
- Settings: `{ __type: 'x' }`
- **Giới hạn ký tự: 280** (text thuần) — vượt quá sẽ bị Postiz/Twitter từ chối
- Ảnh: tối đa 4 ảnh mỗi tweet, mỗi ảnh tối đa 5MB (JPEG/PNG/GIF)
- GIF động: chỉ 1 GIF tối đa 15MB

### Hay gặp
- Twitter/X API có rate limit rất chặt trên gói miễn phí
- Nếu dùng tài khoản free tier của Twitter API, có thể bị giới hạn số lần đăng/tháng
- Không thể đăng cùng nội dung giống hệt nhau (duplicate tweet) — Twitter sẽ block

---

## 📸 Instagram

### Lưu ý
- Identifier: `instagram`
- **BẮT BUỘC** phải có settings đầy đủ:
  ```ts
  settings: {
    __type: 'instagram',
    post_type: 'post'  // Thiếu cái này sẽ lỗi!
  }
  ```
- **BẮT BUỘC** phải có ít nhất 1 ảnh — không thể đăng text thuần
- Ảnh phải upload lên Postiz trước, lấy `{ id, path }` nhúng vào payload

| `post_type` | Ý nghĩa |
|---|---|
| `'post'` | Post thường lên feed |
| `'reel'` | Video Reel |
| `'story'` | Story (tồn tại 24h) |

### Yêu cầu ảnh
- Tỉ lệ khuyến nghị: **1:1** (vuông) hoặc **4:5** (dọc)
- Định dạng: JPEG, PNG
- Kích thước tối thiểu: 320x320px, tối đa: 1440px chiều rộng
- Dung lượng tối đa: 8MB

### Hay gặp
- Instagram chỉ cho đăng qua **Business Account** hoặc **Creator Account** (không dùng được Personal Account)
- Caption tối đa 2.200 ký tự
- Không thể đăng link click được trong caption (chỉ trong bio)
- Nếu ảnh không đúng tỉ lệ, Instagram sẽ tự crop — có thể mất nội dung quan trọng

---

## 💼 LinkedIn

### Lưu ý
- Identifier: `linkedin`
- Settings: `{ __type: 'linkedin' }`
- Hỗ trợ: text, ảnh, video, document (PDF)
- Giới hạn ký tự: **3.000 ký tự** cho post thường
- Ảnh: JPEG, PNG, GIF — tối đa 5MB

### Hay gặp
- LinkedIn token hết hạn sau **60 ngày** không hoạt động — phải reconnect
- Đăng lên **Company Page** và **Personal Profile** là 2 integration khác nhau
- LinkedIn khá nghiêm về spam — tránh đăng quá nhiều bài trong ngày

---

## 🔑 Checklist khi thêm platform mới

Khi Postiz hỗ trợ thêm platform mới, nhớ cập nhật các chỗ sau trong code:

- [ ] `lib/postiz.ts` — Nếu platform cần logic upload đặc biệt
- [ ] `app/actions/post-actions.ts` — Thêm mapping identifier và settings
- [ ] `app/components/PostForm.tsx` — Hàm `getIcon()` thêm case mới
- [ ] `app/components/PostList.tsx` — `CHANNEL_ICONS` và `FRIENDLY_NAMES`

---

## 🧪 Debugging Tips

### Kiểm tra payload trước khi gửi
Trong `post-actions.ts` có sẵn log:
```ts
console.log('Postiz Payload:', JSON.stringify(payload, null, 2));
```
Xem trong terminal chạy `npm run dev` để debug payload.

### Test nhanh với curl
```bash
# Lấy danh sách integrations
curl -X GET https://api.postiz.com/public/v1/integrations \
  -H "Authorization: YOUR_API_KEY"

# Đăng bài test
curl -X POST https://api.postiz.com/public/v1/posts \
  -H "Authorization: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "now",
    "shortLink": false,
    "date": "2026-03-18T10:00:00.000Z",
    "tags": [],
    "posts": [{
      "integration": { "id": "YOUR_INTEGRATION_ID" },
      "value": [{ "content": "Test post!", "image": [] }],
      "settings": { "__type": "x" }
    }]
  }'
```

### Lỗi thường gặp & cách fix

| Lỗi | Nguyên nhân | Fix |
|---|---|---|
| `401 Unauthorized` | Sai Authorization header | Bỏ prefix `Bearer`, dùng key trực tiếp |
| `Instagram post_type missing` | Thiếu `post_type` trong settings | Thêm `post_type: 'post'` vào settings |
| `No image provided` | Instagram không có ảnh | Luôn upload ít nhất 1 ảnh cho Instagram |
| `Duplicate content` | Twitter block trùng nội dung | Thêm ngày/giờ hoặc emoji vào cuối |
| `Token expired` | Token mạng xã hội hết hạn | Reconnect kênh trong Postiz Dashboard |
| `postiz_id undefined` | Response không có `.postId` | Kiểm tra `response[0]` tồn tại trước |
