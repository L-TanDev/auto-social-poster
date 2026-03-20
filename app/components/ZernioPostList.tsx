'use client';

import { useState, useEffect } from 'react';
import { getZernioPostsAction } from '../actions/zernio-actions';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  CalendarDays,
  FileText,
  Zap,
  ExternalLink,
  MessageSquare,
  RefreshCw,
  Image as ImageIcon,
  Play
} from 'lucide-react';

interface ZernioPost {
  _id: string;
  content: string;
  status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed' | 'partial';
  scheduledFor: string;
  createdAt: string;
  platforms: Array<{
    platform: string;
    status: string;
    platformPostUrl?: string;
  }>;
  mediaItems?: Array<{
    url: string;
    type: string;
  }>;
}

const STATUS_CONFIG = {
  published: { icon: <CheckCircle2 size={14} />, label: 'Published', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
  scheduled: { icon: <Clock size={14} />, label: 'Scheduled', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
  publishing: { icon: <RefreshCw size={14} className="animate-spin" />, label: 'Publishing', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
  failed: { icon: <XCircle size={14} />, label: 'Failed', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
  partial: { icon: <AlertCircle size={14} />, label: 'Partial', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
  draft: { icon: <FileText size={14} />, label: 'Draft', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.1)' },
};

import { AlertCircle } from 'lucide-react';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ZernioPostList() {
  const [posts, setPosts] = useState<ZernioPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchPosts(showLoading = false) {
    try {
      if (showLoading) setLoading(true);
      const result = await getZernioPostsAction({ limit: 10 });
      if (result.success) {
        setPosts(result.posts || []);
      } else {
        setError(result.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  useEffect(() => {
    fetchPosts(true);
    // 10-second polling for real-time updates
    const interval = setInterval(() => {
      fetchPosts(false);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <RefreshCw className="animate-spin" size={32} color="#a855f7" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card" style={{ borderColor: 'var(--error)', background: 'rgba(239, 68, 68, 0.05)', textAlign: 'center' }}>
        <AlertCircle size={32} color="var(--error)" style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--error)' }}>Failed to load Zernio posts: {error}</p>
        <button onClick={() => fetchPosts(true)} className="btn" style={{ marginTop: '1rem', background: 'var(--error)', color: '#fff' }}>Retry</button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', opacity: 0.6, padding: '3rem' }}>
        <MessageSquare size={48} style={{ margin: '0 auto 1rem' }} />
        <p>No Zernio posts found.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Zap size={20} color="#a855f7" fill="#a855f7" />
          Zernio Post History
        </h3>
        <button onClick={() => fetchPosts(true)} className="btn" style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)' }}>
          <RefreshCw size={16} />
        </button>
      </div>

      {posts.map((post, i) => {
        const statusCfg = STATUS_CONFIG[post.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.draft;
        return (
          <article key={post._id} className="card" style={{ 
            animation: `slideUp 0.5s ease-out ${i * 0.05}s backwards`,
            padding: '1.25rem',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                {post.mediaItems && post.mediaItems.length > 0 && (
                  <div style={{ width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                    <img src={post.mediaItems[0].url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {post.mediaItems[0].type === 'video' && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                        <Play size={16} color="#fff" fill="#fff" />
                      </div>
                    )}
                  </div>
                )}
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: 700, 
                      padding: '2px 8px', 
                      borderRadius: '100px', 
                      background: statusCfg.bg, 
                      color: statusCfg.color,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      textTransform: 'uppercase'
                    }}>
                      {statusCfg.icon}
                      {statusCfg.label}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CalendarDays size={12} />
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.content}
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {post.platforms.map((p, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem', 
                  background: 'rgba(255,255,255,0.03)', 
                  padding: '4px 10px', 
                  borderRadius: '6px', 
                  border: '1px solid rgba(255,255,255,0.05)',
                  fontSize: '0.75rem'
                }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{p.platform}</span>
                  {p.platformPostUrl && (
                    <a href={p.platformPostUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#a855f7' }}>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}
