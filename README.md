# 🚀 Auto Social Poster

> **Soạn một lần — Đăng mọi nơi.** Ứng dụng web tự động phân phối nội dung lên nhiều kênh mạng xã hội đồng thời thông qua [Postiz](https://postiz.com) và lưu lịch sử vào [Supabase](https://supabase.com).

---

## ✨ Tính năng

- 📝 Soạn bài với tiêu đề nội bộ và nội dung
- 🖼️ Đính kèm ảnh (hỗ trợ upload lên Postiz)
- 📡 Chọn nhiều kênh mạng xã hội cùng lúc (Facebook, Instagram, X/Twitter, LinkedIn...)
- 💾 Lưu lịch sử toàn bộ bài đăng vào Supabase
- 🔁 Hiển thị trạng thái bài: `Published`, `Draft`, `Failed`
- ⚡ UI realtime với skeleton loader và animation mượt mà

---

## 🏗️ Kiến trúc tổng quan

```
┌─────────────────────────────────────────────┐
│              TRÌNH DUYỆT (Browser)           │
│  PostForm.tsx (Client Component)             │
└─────────────────┬───────────────────────────┘
                  │ Server Actions
┌─────────────────▼───────────────────────────┐
│              SERVER (Next.js)                │
│  post-actions.ts / integration-actions.ts    │
│  PostList.tsx (Server Component)             │
└──────┬──────────────────────┬───────────────┘
       │                      │
┌──────▼──────┐     ┌─────────▼──────┐
│  Supabase   │     │   Postiz API   │
│  (Database) │     │ (Social Media) │
└─────────────┘     └────────────────┘
```

---

## 📁 Cấu trúc dự án

```
auto-social-poster/
├── app/
│   ├── actions/
│   │   ├── post-actions.ts        # Server Action: tạo & đăng bài
│   │   └── integration-actions.ts # Server Action: lấy danh sách kênh
│   ├── components/
│   │   ├── PostForm.tsx           # Form soạn bài (Client Component)
│   │   └── PostList.tsx           # Danh sách bài đã đăng (Server Component)
│   ├── globals.css                # Design system & toàn bộ CSS
│   ├── layout.tsx                 # Root layout + metadata SEO
│   └── page.tsx                   # Trang chính
├── lib/
│   ├── postiz.ts                  # PostizService class (gọi Postiz API)
│   └── supabase.ts                # Khởi tạo Supabase client
├── supabase-schema.sql            # SQL tạo bảng database
├── next.config.ts                 # Cấu hình Next.js (upload limit 10MB)
└── .env.local                     # Biến môi trường (xem bên dưới)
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

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

> ⚠️ **Bảo mật:** `SUPABASE_SERVICE_ROLE_KEY` không có prefix `NEXT_PUBLIC_` nên chỉ tồn tại trên server, **không bao giờ bị lộ ra browser**.

### 3. Tạo bảng database trên Supabase

Chạy file SQL trong Supabase SQL Editor:

```bash
# Copy nội dung file này và chạy trong Supabase Dashboard > SQL Editor
supabase-schema.sql
```

**Schema bảng `posts`:**

```sql
CREATE TYPE post_status AS ENUM ('draft', 'published', 'failed');

CREATE TABLE posts (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT        NOT NULL,           -- Tiêu đề nội bộ
  content         TEXT        NOT NULL,           -- Nội dung bài đăng
  status          post_status DEFAULT 'draft',    -- Trạng thái
  social_channels JSONB       DEFAULT '[]',       -- Kênh đã đăng (format: "id:identifier")
  postiz_id       TEXT,                           -- ID trả về từ Postiz
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### 4. Khởi chạy local

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem kết quả.

---

## 🔄 Luồng dữ liệu

### Khi trang load:
```
PostForm (client) mount
  └── useEffect → getIntegrationsAction()
        └── Postiz API /integrations
              └── Hiển thị danh sách kênh đã kết nối
```

### Khi user submit bài:
```
User nhấn "Create & Publish"
  └── handleSubmit() → createPostAction(FormData)
        ├── [Bước 1] INSERT bài vào Supabase (status: 'published' hoặc 'draft')
        ├── [Bước 2 - nếu publishToSocials=true]
        │     ├── Upload ảnh → Postiz /upload (nếu có file)
        │     ├── Xây dựng payload cho từng kênh được chọn
        │     ├── POST → Postiz /posts
        │     └── UPDATE postiz_id vào Supabase
        └── revalidatePath('/') → PostList tự động reload
```

### Khi Postiz thất bại:
```
Postiz API lỗi
  └── UPDATE status = 'failed' trong Supabase
        └── Trả lỗi về UI với thông báo cụ thể
```

---

## 📦 Giải thích chi tiết các file

### `lib/postiz.ts` — Giao tiếp Postiz API

Class `PostizService` cung cấp 3 phương thức:

| Phương thức | Endpoint | Mục đích |
|---|---|---|
| `getIntegrations()` | `GET /integrations` | Lấy danh sách kênh mạng xã hội đã kết nối |
| `createPost(data)` | `POST /posts` | Tạo và đăng bài lên các kênh |
| `uploadMedia(file)` | `POST /upload` | Upload ảnh trước khi đăng |

**Cấu trúc payload gửi lên Postiz:**
```ts
{
  type: 'now',            // Đăng ngay lập tức
  shortLink: false,
  date: new Date().toISOString(),
  tags: [],
  posts: [
    {
      integration: { id: "channel_id" }, // ID kênh
      value: [{ content: "...", image: [] }],
      settings: {
        __type: "instagram",
        post_type: "post"  // Instagram bắt buộc phải có
      }
    }
  ]
}
```

> **Lưu ý:** Header xác thực Postiz là `Authorization: <API_KEY>` (không dùng prefix `Bearer`).

---

### `lib/supabase.ts` — Kết nối Database

```ts
// Client thông thường — cần tuân theo Row Level Security rules
export const supabase = createClient(url, anonKey);

// Client admin — bypass RLS, chỉ dùng ở server
export const supabaseAdmin = createClient(url, serviceRoleKey);
```

> Hiện tại toàn bộ thao tác DB dùng `supabaseAdmin` vì RLS policy chưa được kích hoạt trong schema. Khi deploy production, nên cấu hình RLS policy phù hợp.

---

### `app/actions/post-actions.ts` — Server Action chính

Được đánh dấu `'use server'` — chạy hoàn toàn trên server, không expose code ra browser.

**Xử lý channel values:**
- Form gửi lên format: `"abc123:instagram"` (id:identifier)
- Server parse thành: `{ id: "abc123", identifier: "instagram" }`
- `"twitter"` được map sang `"x"` cho đúng với Postiz API

---

### `app/components/PostForm.tsx` — Form soạn bài

**Client Component** (`'use client'`) — quản lý các state:

| State | Kiểu | Mục đích |
|---|---|---|
| `loading` | `boolean` | Spinner khi đang submit |
| `loadingIntegrations` | `boolean` | Spinner khi đang tải kênh |
| `integrations` | `Integration[]` | Danh sách kênh từ Postiz |
| `result` | `{success, message}` | Thông báo kết quả |
| `imagePreview` | `string \| null` | Preview ảnh đã chọn |

**Kỹ thuật CSS Custom Checkbox:** Input thực ẩn bằng `opacity: 0`, CSS selector `:checked + .channel-box` tạo hiệu ứng visual khi tick kênh.

---

### `app/components/PostList.tsx` — Danh sách bài

**Server Component** — `async function` fetch thẳng từ Supabase, không cần API endpoint trung gian.

**Mapping hiển thị channel:**
```ts
// Xử lý cả format cũ "instagram" và mới "id:instagram"
const identifier = ch.includes(':') ? ch.split(':')[1] : ch;
CHANNEL_ICONS[identifier]     // Icon lucide-react
FRIENDLY_NAMES[identifier]    // Tên thân thiện: "X / Twitter"
```

---

### `app/page.tsx` — Trang chính

Dùng `<Suspense>` của React để hiển thị skeleton loader trong khi `PostList` đang fetch data:

```tsx
<Suspense fallback={<PostListSkeleton />}>
  <PostList />  {/* async Server Component */}
</Suspense>
```

---

## 🎨 Design System (`globals.css`)

| CSS Variable | Giá trị | Dùng cho |
|---|---|---|
| `--primary` | `#6366f1` (Indigo) | Màu chủ đạo, nút, focus |
| `--secondary` | `#ec4899` (Pink) | Gradient nút submit |
| `--bg-dark` | `#0f172a` | Nền tối trang |
| `--glass` | `rgba(30,41,59,0.7)` | Glassmorphism card |
| `--success` | `#10b981` | Badge "Published" |
| `--error` | `#ef4444` | Badge "Failed" |

**Các kỹ thuật CSS nổi bật:**
- **Glassmorphism:** `backdrop-filter: blur(12px)` + background bán trong suốt
- **Gradient text:** `-webkit-background-clip: text` trên thẻ `<h1>`
- **Skeleton loader:** Animation `pulse` (opacity dao động 1 ↔ 0.5)
- **Line clamp:** Giới hạn preview nội dung 2 dòng với `-webkit-line-clamp: 2`
- **Slide up animation:** Card xuất hiện với hiệu ứng `translateY(20px) → 0`

---

## 🛠️ Tech Stack

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| Next.js | 16.1.7 | Framework (App Router + Server Actions) |
| React | 19.2.3 | UI Library |
| TypeScript | 5.x | Kiểu dữ liệu tĩnh |
| Supabase JS | 2.x | SDK kết nối database |
| Lucide React | 0.577 | Icon components |
| Postiz API | v1 | Dịch vụ quản lý mạng xã hội |

---

## 🚀 Deploy

Cách đơn giản nhất là deploy lên [Vercel](https://vercel.com):

1. Push code lên GitHub
2. Import repo vào Vercel
3. Thêm các biến môi trường trong Settings > Environment Variables
4. Deploy!

> Đảm bảo tất cả biến trong `.env.local` đều được thêm vào Vercel Environment Variables trước khi deploy.
