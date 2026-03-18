'use client';

import { useState, useEffect } from 'react';
import { createPostAction } from '../actions/post-actions';
import { getIntegrationsAction } from '../actions/integration-actions';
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
  PlusCircle
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  identifier: string;
  picture?: string;
}

const getIcon = (identifier: string) => {
  switch (identifier) {
    case 'facebook': return <Facebook size={20} />;
    case 'twitter': return <Twitter size={20} />;
    case 'x': return <Twitter size={20} />;
    case 'linkedin': return <Linkedin size={20} />;
    case 'instagram': return <Instagram size={20} />;
    default: return <Globe size={20} />;
  }
};

export default function PostForm() {
  const [loading, setLoading] = useState(false);
  const [loadingIntegrations, setLoadingIntegrations] = useState(true);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    async function loadIntegrations() {
      const response = await getIntegrationsAction();
      if (response.success && response.integrations) {
        setIntegrations(response.integrations);
      }
      setLoadingIntegrations(false);
    }
    loadIntegrations();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    const formData = new FormData(event.currentTarget);
    const response = await createPostAction(formData);

    setLoading(false);
    if (response.success) {
      setResult({ success: true, message: 'Post created successfully!' });
      (event.target as HTMLFormElement).reset();
      setImagePreview(null);
    } else {
      setResult({ success: false, message: response.error || 'Something went wrong.' });
    }
  }

  return (
    <div className="card" style={{ marginBottom: '3rem' }}>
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

        <div className="input-group">
          <label>Attachment (Image)</label>
          <div className="image-upload-wrapper" style={{
            position: 'relative',
            border: '2px dashed var(--border)',
            borderRadius: '16px',
            padding: '2rem',
            textAlign: 'center',
            cursor: 'pointer',
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.02)',
            transition: 'all 0.3s ease'
          }}>
            <input 
              type="file" 
              id="image" 
              name="image" 
              accept="image/*"
              onChange={handleImageChange}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                cursor: 'pointer',
                zIndex: 2
              }}
            />
            {imagePreview ? (
              <img 
                src={imagePreview} 
                alt="Preview" 
                style={{
                  maxWidth: '100%',
                  maxHeight: '300px',
                  borderRadius: '12px',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
                  display: 'block',
                  margin: '0 auto'
                }} 
              />
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>
                <PlusCircle size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p style={{ fontWeight: 500 }}>Click to upload or drag image here</p>
                <p style={{ fontSize: '0.75rem' }}>Instagram requires at least one image</p>
              </div>
            )}
          </div>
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
          {loadingIntegrations ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
              <Loader2 className="animate-spin" size={16} />
              <span>Loading channels...</span>
            </div>
          ) : integrations.length > 0 ? (
            <div className="channel-grid">
              {integrations.map((channel) => (
                <label key={channel.id} className="channel-option">
                  <input type="checkbox" name="channels" value={`${channel.id}:${channel.identifier}`} defaultChecked />
                  <div className="channel-box">
                    <div className="channel-icon">
                      {channel.picture ? (
                        <img 
                          src={channel.picture} 
                          alt={channel.name} 
                          style={{ width: 24, height: 24, borderRadius: '50%' }} 
                        />
                      ) : getIcon(channel.identifier)}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{channel.name}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{channel.identifier}</span>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <div style={{ 
              padding: '1rem', 
              borderRadius: '12px', 
              border: '1px dashed var(--border)',
              color: 'var(--text-muted)',
              fontSize: '0.875rem',
              textAlign: 'center'
            }}>
              No channels connected in Postiz.
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading || integrations.length === 0}>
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

      <style jsx>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
