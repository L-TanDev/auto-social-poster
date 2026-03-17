import { Suspense } from 'react';
import PostForm from './components/PostForm';
import PostList from './components/PostList';
import { Loader2, LayoutDashboard } from 'lucide-react';

function PostListSkeleton() {
  return (
    <div className="post-list">
      {[1, 2, 3].map((i) => (
        <div key={i} className="post-card skeleton-card">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-text short" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{
          fontSize: '3.5rem',
          fontWeight: 800,
          marginBottom: '1rem',
          background: 'linear-gradient(to right, #fff, #94a3b8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Social Poster
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>
          Create once, publish everywhere via Postiz.
        </p>
      </header>

      {/* Post Creation Form */}
      <PostForm />

      {/* Post History */}
      <section>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <LayoutDashboard size={22} color="var(--primary)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Your Posts</h2>
        </div>

        <Suspense fallback={<PostListSkeleton />}>
          <PostList />
        </Suspense>
      </section>
    </main>
  );
}
