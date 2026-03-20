# ⚡ Ghi chú: Zernio API

> File này ghi lại các lưu ý thực tế khi làm việc với Zernio API.  
> Cập nhật lần cuối: 2026-03-20

---

## 🔧 Zernio API — Lưu ý chung

### Authentication
- Header xác thực: `Authorization: Bearer <API_KEY>`
- **Khác Postiz:** Zernio **bắt buộc** dùng tiền tố `Bearer`, nếu thiếu sẽ bị `401`
- API Key lấy từ: [zernio.com/dashboard/api-keys](https://zernio.com/dashboard/api-keys)

### Base URL
- Cloud: `https://zernio.com/api/v1`
- Cấu hình trong `.env.local`:
  ```env
  ZERNIO_API_KEY=your_api_key_here
  ZERNIO_BASE_URL=https://zernio.com/api/v1
  ```
- Không có dấu `/` ở cuối URL

---

## 📝 Đăng bài (`POST /v1/posts`)

### Trường `content` (KHÔNG phải `text`)
> ⚠️ **Rất dễ nhầm!** Zernio dùng `content`, không phải `text`:
```ts
// ✅ Đúng
{ content: "Nội dung bài đăng..." }

// ❌ Sai — sẽ bị lỗi "Content is required for selected platforms"
{ text: "Nội dung bài đăng..." }
```

### Trường `platforms` array
Zernio dùng cấu trúc `platforms[]` với cả `platform` và `accountId`:
```ts
{
  content: "Nội dung bài đăng",
  platforms: [
    { accountId: "abc123", platform: "instagram" },
    { accountId: "xyz456", platform: "facebook" },
  ],
  publishNow: true,
  scheduledAt: "2026-03-20T10:00:00.000Z" // ISO string
}
```

> **Không** dùng `socialAccountIds: ["id1", "id2"]` — đây là format của phiên bản cũ.

### Đăng ngay lập tức (`publishNow`)
- Truyền `publishNow: true` để bỏ qua trạng thái Draft và đăng ngay
- Nếu không truyền hoặc `false`, bài sẽ ở trạng thái Draft phải vào Zernio mới duyệt
- Logic trong code hiện tại: nếu `scheduledAt` trong vòng 2 phút → tự đặt `publishNow: true`

### Trường `scheduledAt`
- ISO 8601 string: `"2026-03-20T10:30:00.000Z"`
- Nếu `publishNow: true` thì `scheduledAt` bị bỏ qua

---

## 👤 Tài khoản mạng xã hội (`GET /v1/accounts`)

### Cấu trúc trả về
```ts
{
  accounts: [
    {
      _id: "64e1...",           // ID để dùng khi đăng bài
      platform: "instagram",   // Tên nền tảng (lowercase)
      username: "@acme",
      displayName: "Acme",
      profilePicture: "https://...",
      isActive: true
    }
  ]
}
```

> ⚠️ Zernio dùng `_id` (có dấu `_`) không phải `id`. Cần chú ý khi map TypeScript interface.

### Truyền account ID khi đăng
Khi lấy accounts từ API, phải lưu cả `_id` lẫn `platform` để ghép vào payload:
```ts
// Trong form: value của checkbox = `${account._id}:${account.platform}`
// Khi submit: parse chuỗi đó thành { accountId, platform }
const [accountId, platform] = item.split(':');
```

---

## 🎨 Media Upload — Luồng 2 bước

Zernio dùng **Presigned URL** để upload media trực tiếp lên cloud, không qua server của bạn:

### Bước 1: Lấy Presigned URL
```ts
POST /v1/media/presign
{
  filename: "my-image.jpg",
  contentType: "image/jpeg"  // MIME type
}

// Response:
{
  uploadUrl: "https://... (PUT file vào đây)",
  publicUrl: "https://media.zernio.com/...",
  type: "image"
}
```

### Bước 2: Upload file trực tiếp (PUT)
```ts
await fetch(presignResult.uploadUrl, {
  method: 'PUT',
  body: file,                              // File object từ input
  headers: { 'Content-Type': file.type }  // PHẢI có Content-Type
});
```

### Bước 3: Dùng `publicUrl` trong bài đăng
```ts
{
  content: "...",
  platforms: [...],
  mediaItems: [
    { url: presignResult.publicUrl, type: "image" }
  ]
}
```

> **Giới hạn:** Tối đa 5GB. Zernio tự nén ảnh/video vượt quá giới hạn nền tảng.  
> **Content-Type hỗ trợ:** `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `video/mp4`, `video/quicktime`, và nhiều hơn.

---

## 🔗 Kết nối tài khoản mạng xã hội (OAuth Flow)

### Luồng kết nối
Zernio hỗ trợ khởi tạo OAuth **hoàn toàn qua API**, không cần vào dashboard Zernio:

```
1. Lấy Profiles của user (GET /v1/profiles)
2. Lấy authUrl cho platform muốn kết nối (GET /v1/connect/{platform}?profileId=&redirect_url=)
3. Chuyển hướng user đến authUrl
4. User đăng nhập vào mạng xã hội
5. Mạng xã hội redirect về redirect_url của bạn với accountId đã được tạo
```

### Các platform hỗ trợ OAuth
```
facebook, instagram, linkedin, twitter, tiktok, youtube,
threads, reddit, pinterest, bluesky, googlebusiness, telegram, snapchat
```

### Profile là gì?
- **Profile** = container chứa các tài khoản mạng xã hội (tương tự "Workspace" hay "Brand")
- Mỗi account phải thuộc về 1 profile
- Lấy danh sách profiles: `GET /v1/profiles`
- Profile có `isDefault: true` là mặc định

### Lưu ý đặc biệt cho một số platform
| Platform | Lưu ý |
|---|---|
| **Facebook** | Sau OAuth, cần chọn Page cụ thể qua `/v1/facebook/pages` |
| **LinkedIn** | Phải chỉ định `accountType: "personal"` hoặc `"organization"` |
| **Pinterest** | Sau OAuth, cần chọn Board qua `/v1/pinterest/boards` |
| **Bluesky** | Kết nối trực tiếp bằng handle + app password, không cần OAuth |

---

## 🔄 Lịch sử bài đăng (`GET /v1/posts`)

### Trạng thái bài đăng
| Status | Ý nghĩa |
|---|---|
| `draft` | Đã tạo nhưng chưa đăng |
| `scheduled` | Đã lên lịch |
| `publishing` | Đang xử lý |
| `published` | Đã đăng thành công |
| `failed` | Thất bại hoàn toàn |
| `partial` | Thành công một số nền tảng, thất bại một số |

### Query params
```
?limit=10&status=published&platform=instagram&page=1
```

### Response
```ts
{
  _id: "...",
  content: "Nội dung bài",
  status: "published",
  createdAt: "2026-03-20T...",
  scheduledFor: "2026-03-20T...",
  mediaItems: [{ url: "https://...", type: "image" }],
  platforms: [
    {
      platform: "instagram",
      status: "published",
      platformPostUrl: "https://instagram.com/p/..."
    }
  ]
}
```

---

## ⚠️ Lỗi thường gặp & cách fix

| Lỗi | Nguyên nhân | Fix |
|---|---|---|
| `Content is required for selected platforms` | Dùng `text` thay vì `content` | Đổi thành `content` trong payload |
| `401 Unauthorized` | Thiếu `Bearer` tiền tố | Dùng `Authorization: Bearer <key>` |
| `Bad Request – platforms required` | Dùng `socialAccountIds` cũ | Đổi sang `platforms: [{accountId, platform}]` |
| Bài đăng ở Draft, không tự đăng | Thiếu `publishNow: true` | Thêm `publishNow: true` vào payload |
| `Profile not found` | `profileId` sai khi kết nối tài khoản | Kiểm tra lại ID từ `GET /v1/profiles` |
| Media upload lỗi | Thiếu `Content-Type` khi PUT | Thêm header `Content-Type: file.type` khi upload |

---

## 🧪 Debug nhanh với curl

```bash
# Kiểm tra tài khoản
curl https://zernio.com/api/v1/accounts \
  -H "Authorization: Bearer YOUR_API_KEY"

# Đăng bài test
curl -X POST https://zernio.com/api/v1/posts \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Test bài đăng từ API!",
    "platforms": [{ "accountId": "YOUR_ACCOUNT_ID", "platform": "instagram" }],
    "publishNow": true
  }'

# Lấy presigned URL upload media
curl -X POST https://zernio.com/api/v1/media/presign \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "filename": "test.jpg", "contentType": "image/jpeg" }'

# Lấy danh sách profiles
curl https://zernio.com/api/v1/profiles \
  -H "Authorization: Bearer YOUR_API_KEY"

# Lấy OAuth URL để kết nối Instagram
curl "https://zernio.com/api/v1/connect/instagram?profileId=YOUR_PROFILE_ID&redirect_url=https://yourapp.com/callback" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

## 🔗 Tài liệu tham khảo
- Swagger/OpenAPI spec: `zernio-api-openapi.yaml` (file đã tải về trong project)
- Trang chủ: [zernio.com](https://zernio.com)
- Docs: [docs.zernio.com](https://docs.zernio.com)
