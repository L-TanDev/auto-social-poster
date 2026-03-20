# 🚀 Auto Social Poster

> **Soạn một lần — Đăng mọi nơi.** Ứng dụng web tự động phân phối nội dung lên nhiều kênh mạng xã hội đồng thời thông qua [Postiz](https://postiz.com) và [Zernio](https://zernio.com), lưu lịch sử vào [Supabase](https://supabase.com).

---

## ✨ Tính năng

- 📝 Soạn bài với tiêu đề nội bộ và nội dung
- 🖼️ Đính kèm ảnh/video (hỗ trợ upload trực tiếp lên cloud)
- 📡 Chọn nhiều kênh mạng xã hội cùng lúc (Facebook, Instagram, X/Twitter, LinkedIn, TikTok...)
- 💾 Lưu lịch sử toàn bộ bài đăng vào Supabase
- 🔁 Hiển thị trạng thái bài: `Published`, `Scheduled`, `Failed`
- ⚡ UI realtime với polling tự động mỗi 10 giây
- 🔗 Kết nối tài khoản mạng xã hội ngay trên web — không cần vào dashboard bên thứ ba

---

## 🏗️ Kiến trúc tổng quan

```
┌─────────────────────────────────────────────┐
│              TRÌNH DUYỆT (Browser)           │
│  PostForm / ZernioForm (Client Components)   │
└─────────────────┬───────────────────────────┘
                  │ Server Actions
┌─────────────────▼───────────────────────────┐
│              SERVER (Next.js)                │
│  post-actions.ts / zernio-actions.ts         │
│  PostList / ZernioPostList (Server/Client)   │
└──────┬──────────────┬───────────────────────┘
       │              │              │
┌──────▼──────┐ ┌─────▼──────┐ ┌───▼──────────┐
│  Supabase   │ │ Postiz API │ │  Zernio API  │
│  (Database) │ │ (Posting)  │ │  (Posting +  │
│             │ │            │ │   OAuth)     │
└─────────────┘ └────────────┘ └──────────────┘
```

---

## 📁 Cấu trúc dự án

```
auto-social-poster/
├── app/
│   ├── actions/
│   │   ├── post-actions.ts          # Server Action: tạo & đăng bài qua Postiz
│   │   ├── integration-actions.ts   # Server Action: lấy danh sách kênh Postiz
│   │   └── zernio-actions.ts        # Server Action: mọi tính năng Zernio
│   ├── components/
│   │   ├── PostForm.tsx             # Form soạn bài Postiz (Client Component)
│   │   ├── PostList.tsx             # Danh sách bài Postiz (Server Component)
│   │   ├── ZernioForm.tsx           # Form soạn bài Zernio + upload media
│   │   ├── ZernioAccountList.tsx    # Danh sách tài khoản Zernio
│   │   ├── ZernioPostList.tsx       # Lịch sử bài đăng Zernio (real-time)
│   │   └── ZernioConnect.tsx        # Kết nối tài khoản mạng xã hội qua OAuth
│   ├── zernio/
│   │   └── page.tsx                 # Trang Zernio Platform
│   ├── globals.css                  # Design system & toàn bộ CSS
│   ├── layout.tsx                   # Root layout + metadata SEO
│   └── page.tsx                     # Trang chính (Postiz)
├── lib/
│   ├── postiz.ts                    # PostizService class (gọi Postiz API)
│   ├── zernio.ts                    # ZernioService class (gọi Zernio API)
│   └── supabase.ts                  # Khởi tạo Supabase client
├── supabase-schema.sql              # SQL tạo bảng database
├── POSTIZ_NOTES.md                  # Ghi chú tích hợp Postiz API
├── ZERNIO_NOTES.md                  # Ghi chú tích hợp Zernio API
└── .env.local                       # Biến môi trường (xem bên dưới)
```

---

## ⚙️ Cài đặt & Chạy

### 1. Clone và cài dependencies

```bash
git clone <repo-url>
cd auto-social-poster
npm install
```

### 2. Tạo file `.env.local`

Sao chép từ file mẫu:

```bash
cp .env.example .env.local
```

Điền các giá trị vào:

```env
# Postiz API
POSTIZ_API_KEY=your_postiz_api_key_here
POSTIZ_BASE_URL=https://api.postiz.com/public/v1

# Zernio API
ZERNIO_API_KEY=your_zernio_api_key_here
ZERNIO_BASE_URL=https://zernio.com/api/v1

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

> ⚠️ **Bảo mật:** `SUPABASE_SERVICE_ROLE_KEY`, `POSTIZ_API_KEY`, `ZERNIO_API_KEY` không có prefix `NEXT_PUBLIC_` nên chỉ tồn tại trên server, **không bao giờ bị lộ ra browser**.

### 3. Tạo bảng database trên Supabase

Chạy file SQL trong Supabase SQL Editor:

```sql
CREATE TYPE post_status AS ENUM ('draft', 'published', 'failed');

CREATE TABLE posts (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT        NOT NULL,
  content         TEXT        NOT NULL,
  status          post_status DEFAULT 'draft',
  social_channels JSONB       DEFAULT '[]',
  postiz_id       TEXT,                        -- Tái sử dụng cho Zernio ID
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### 4. Khởi chạy local

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem kết quả.

---

## 🌐 Zernio Platform

Trang `/zernio` cung cấp một bộ tính năng đầy đủ:

### 🔗 Connection Center
Kết nối tài khoản mạng xã hội **trực tiếp từ web của bạn** mà không cần vào dashboard Zernio:
1. Chọn profile (thương hiệu)
2. Nhấn vào nền tảng muốn kết nối (Facebook, Instagram, X, LinkedIn, TikTok, YouTube...)
3. Hoàn tất OAuth — được redirect thẳng về trang web

### 📝 Tạo bài đăng
- Soạn nội dung và chọn tài khoản đích
- Upload ảnh/video trực tiếp lên Zernio Cloud (Presigned URL, tối đa 5GB)
- Lên lịch hoặc đăng ngay lập tức (`publishNow: true`)

### 📊 Lịch sử bài đăng (Real-time)
- Hiển thị trạng thái từng bài (Published, Scheduled, Failed, Partial...)
- Tự động refresh mỗi **10 giây**
- Link trực tiếp đến bài đăng trên từng nền tảng

---

## 🔄 Luồng dữ liệu

### Đăng bài qua Zernio:
```
User điền form & chọn tài khoản
  └── handleSubmit()
        ├── [Tùy chọn] Upload media → Presigned URL → PUT file lên cloud
        ├── createZernioPostAction(formData)
        │     ├── INSERT bài vào Supabase (status: 'published')
        │     ├── Xây payload { content, platforms[], publishNow, mediaItems[] }
        │     └── POST → Zernio /v1/posts
        └── revalidatePath('/zernio') → UI refresh
```

### Kết nối tài khoản mới:
```
User nhấn nút kết nối (Facebook/Instagram/...)
  └── getZernioConnectUrlAction(platform, profileId, redirectUrl)
        └── GET /v1/connect/{platform}?profileId=&redirect_url=
              └── Zernio trả về authUrl
                    └── window.location.href = authUrl
                          └── User xác thực OAuth
                                └── Redirect về trang web với tài khoản đã kết nối
```

---

## 📦 API Services

### `lib/zernio.ts` — ZernioService

| Phương thức | Endpoint | Mục đích |
|---|---|---|
| `getAccounts()` | `GET /v1/accounts` | Danh sách tài khoản đã kết nối |
| `createPost(data)` | `POST /v1/posts` | Tạo và đăng bài |
| `getPresignedUrl(filename, type)` | `POST /v1/media/presign` | Lấy URL upload media |
| `getPosts(params)` | `GET /v1/posts` | Lịch sử bài đăng |
| `getProfiles()` | `GET /v1/profiles` | Danh sách profiles |
| `getConnectUrl(platform, profileId, redirect)` | `GET /v1/connect/{platform}` | OAuth URL kết nối tài khoản |

### `lib/postiz.ts` — PostizService

| Phương thức | Endpoint | Mục đích |
|---|---|---|
| `getIntegrations()` | `GET /integrations` | Danh sách kênh đã kết nối |
| `createPost(data)` | `POST /posts` | Tạo và đăng bài |
| `uploadMedia(file)` | `POST /upload` | Upload ảnh |

---

## 🎨 Design System

| CSS Variable | Giá trị | Dùng cho |
|---|---|---|
| `--primary` | `#6366f1` | Màu chủ đạo Postiz |
| `--bg-dark` | `#0f172a` | Nền tối |
| `--glass` | `rgba(30,41,59,0.7)` | Glassmorphism card |
| `--success` | `#10b981` | Badge "Published" |
| `--error` | `#ef4444` | Badge "Failed" |
| `#a855f7` | Purple | Màu chủ đạo Zernio |

---

## 🛠️ Tech Stack

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| Next.js | 15.x | Framework (App Router + Server Actions) |
| React | 19.x | UI Library |
| TypeScript | 5.x | Kiểu dữ liệu tĩnh |
| Supabase JS | 2.x | SDK kết nối database |
| Lucide React | latest | Icon components |
| Postiz API | v1 | Đăng bài + quản lý kênh |
| Zernio API | v1 | Đăng bài + OAuth + Media upload |

---

## 📚 Ghi chú & Tài liệu

| File | Nội dung |
|---|---|
| [`POSTIZ_NOTES.md`](./POSTIZ_NOTES.md) | Lưu ý thực tế khi làm với Postiz API |
| [`ZERNIO_NOTES.md`](./ZERNIO_NOTES.md) | Lưu ý thực tế khi làm với Zernio API |
| `zernio-api-openapi.yaml` | OpenAPI spec đầy đủ của Zernio (tải về riêng) |

---

## 🚀 Deploy

Cách đơn giản nhất là deploy lên [Vercel](https://vercel.com):

1. Push code lên GitHub
2. Import repo vào Vercel
3. Thêm các biến môi trường trong Settings > Environment Variables
4. Deploy!

> Đảm bảo tất cả biến trong `.env.local` đều được thêm vào Vercel Environment Variables trước khi deploy.
