import { supabaseAdmin } from '@/lib/supabase';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Facebook, 
  Twitter, 
  Linkedin, 
  Instagram,
  CalendarDays,
  FileText,
  Zap
} from 'lucide-react';

type Post = {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'published' | 'failed';
  social_channels: string[];
  postiz_id: string | null;
  created_at: string;
};

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
  facebook: <Facebook size={14} />,
  twitter: <Twitter size={14} />,
  x: <Twitter size={14} />,
  linkedin: <Linkedin size={14} />,
  instagram: <Instagram size={14} />,
  zernio: <Zap size={14} color="#a855f7" fill="#a855f7" />,
};

const FRIENDLY_NAMES: Record<string, string> = {
  facebook: 'Facebook',
  twitter: 'X / Twitter',
  x: 'X / Twitter',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  zernio: 'Zernio.com',
};

const STATUS_CONFIG = {
  published: {
    icon: <CheckCircle2 size={14} />,
    label: 'Published',
    className: 'badge-success',
  },
  draft: {
    icon: <Clock size={14} />,
    label: 'Draft',
    className: 'badge-draft',
  },
  failed: {
    icon: <XCircle size={14} />,
    label: 'Failed',
    className: 'badge-error',
  },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function PostList() {
  const { data: posts, error } = await supabaseAdmin
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    return (
      <div className="empty-state" style={{ borderColor: 'var(--error)', color: 'var(--error)' }}>
        <XCircle size={32} />
        <p>Could not load posts: {error.message}</p>
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="empty-state">
        <FileText size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No posts yet. Create your first one above!</p>
      </div>
    );
  }

  return (
    <div className="post-list">
      {(posts as Post[]).map((post, i) => {
        const statusCfg = STATUS_CONFIG[post.status] || STATUS_CONFIG.draft;
        return (
          <article
            key={post.id}
            className="post-card"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="post-card-header">
              <h3 className="post-title">{post.title}</h3>
              <span className={`status-badge-pill ${statusCfg.className}`}>
                {statusCfg.icon}
                {statusCfg.label}
              </span>
            </div>

            <p className="post-content-preview">{post.content}</p>

            <div className="post-card-footer">
              <div className="post-meta">
                <CalendarDays size={13} />
                <span>{formatDate(post.created_at)}</span>
              </div>

              {post.social_channels && post.social_channels.length > 0 && (
                <div className="channel-tags">
                  {post.social_channels.map((ch) => {
                    const parts = ch.split(':');
                    const isZernio = parts[0] === 'zernio';
                    const identifier = isZernio ? 'zernio' : (parts.length > 1 ? parts[1] : parts[0]);
                    
                    return (
                      <span key={ch} className="channel-tag" style={isZernio ? { border: '1px solid rgba(168, 85, 247, 0.2)', background: 'rgba(168, 85, 247, 0.05)' } : {}}>
                        {CHANNEL_ICONS[identifier] ?? null}
                        {isZernio ? `Zernio: ${parts[1]}` : (FRIENDLY_NAMES[identifier] || identifier)}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
