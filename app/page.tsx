'use client';

import { useState } from 'react';
import { createPostAction } from './actions/post-actions';
import { 
  Send, 
  Facebook, 
  Twitter, 
  Linkedin, 
  Instagram, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Globe,
  FileEdit
} from 'lucide-react';

const CHANNELS = [
  { id: 'facebook', name: 'Facebook', icon: <Facebook size={20} /> },
  { id: 'twitter', name: 'X / Twitter', icon: <Twitter size={20} /> },
  { id: 'linkedin', name: 'LinkedIn', icon: <Linkedin size={20} /> },
  { id: 'instagram', name: 'Instagram', icon: <Instagram size={20} /> },
];

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    const formData = new FormData(event.currentTarget);
    const response = await createPostAction(formData);

    setLoading(false);
    if (response.success) {
      setResult({ success: true, message: 'Post created successfully! Part of your automation flow.' });
      (event.target as HTMLFormElement).reset();
    } else {
      setResult({ success: false, message: response.error || 'Something went wrong.' });
    }
  }

  return (
    <main className="container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '1rem', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Social Poster
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>
          Create once, publish everywhere via Postiz.
        </p>
      </header>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="title">Internal Title</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              placeholder="e.g. Summer Campaign 2024" 
              required 
            />
          </div>

          <div className="input-group">
            <label htmlFor="content">Post Content</label>
            <textarea 
              id="content" 
              name="content" 
              placeholder="What's on your mind?" 
              required 
            ></textarea>
          </div>

          <div className="toggle-group">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Globe size={20} color="var(--primary)" />
              <span style={{ fontWeight: 600 }}>Publish to Social Channels</span>
            </div>
            <label className="switch">
              <input type="checkbox" name="publishToSocials" defaultChecked />
              <span className="slider"></span>
            </label>
          </div>

          <div className="input-group">
            <label>Select Channels</label>
            <div className="channel-grid">
              {CHANNELS.map((channel) => (
                <label key={channel.id} className="channel-option">
                  <input type="checkbox" name="channels" value={channel.id} defaultChecked />
                  <div className="channel-box">
                    <div className="channel-icon">{channel.icon}</div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{channel.name}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Send size={20} />
                Create & Publish
              </>
            )}
          </button>
        </form>

        {result && (
          <div style={{ 
            marginTop: '2rem', 
            padding: '1.25rem', 
            borderRadius: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem',
            background: result.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${result.success ? 'var(--success)' : 'var(--error)'}`,
            color: result.success ? 'var(--success)' : 'var(--error)',
            animation: 'slideUp 0.4s ease-out'
          }}>
            {result.success ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
            <p style={{ fontWeight: 500 }}>{result.message}</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  );
}
