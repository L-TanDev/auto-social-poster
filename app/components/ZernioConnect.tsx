'use client';

import { useState, useEffect } from 'react';
import { getZernioConnectUrlAction, getZernioProfilesAction } from '../actions/zernio-actions';
import { 
  Facebook, 
  Twitter, 
  Linkedin, 
  Instagram, 
  Youtube, 
  Music2, 
  Plus, 
  Loader2, 
  Layout, 
  Zap,
  ChevronRight
} from 'lucide-react';

const PLATFORMS = [
  { id: 'facebook', name: 'Facebook', icon: <Facebook size={20} />, color: '#1877F2' },
  { id: 'instagram', name: 'Instagram', icon: <Instagram size={20} />, color: '#E4405F' },
  { id: 'twitter', name: 'X / Twitter', icon: <Twitter size={20} />, color: '#1DA1F2' },
  { id: 'linkedin', name: 'LinkedIn', icon: <Linkedin size={20} />, color: '#0A66C2' },
  { id: 'tiktok', name: 'TikTok', icon: <Music2 size={20} />, color: '#000000' },
  { id: 'youtube', name: 'YouTube', icon: <Youtube size={20} />, color: '#FF0000' },
];

export default function ZernioConnect() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [fetchingProfiles, setFetchingProfiles] = useState(true);

  useEffect(() => {
    async function loadProfiles() {
      try {
        const result = await getZernioProfilesAction();
        if (result.success && result.profiles.length > 0) {
          setProfiles(result.profiles);
          // Set default or first profile
          const defaultProfile = result.profiles.find((p: any) => p.isDefault) || result.profiles[0];
          setSelectedProfileId(defaultProfile._id);
        }
      } catch (err) {
        console.error('Failed to load profiles', err);
      } finally {
        setFetchingProfiles(false);
      }
    }
    loadProfiles();
  }, []);

  const handleConnect = async (platform: string) => {
    if (!selectedProfileId) {
      alert('Please select or create a profile first');
      return;
    }

    setLoading(true);
    try {
      const redirectUrl = window.location.href; // Redirect back here
      const result = await getZernioConnectUrlAction(platform, selectedProfileId, redirectUrl);
      
      if (result.success && result.authUrl) {
        window.location.href = result.authUrl;
      } else {
        alert('Failed to get connection URL: ' + (result.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingProfiles) {
    return <div className="skeleton-card" style={{ height: '200px' }} />;
  }

  return (
    <div className="card" style={{ 
      border: '1px solid rgba(168, 85, 247, 0.2)',
      background: 'rgba(30, 41, 59, 0.4)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Connect Social Accounts</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Link your social channels directly to your dashboard.</p>
        </div>
        
        {profiles.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <Layout size={14} color="#a855f7" />
            <select 
              value={selectedProfileId} 
              onChange={(e) => setSelectedProfileId(e.target.value)}
              style={{ background: 'none', border: 'none', color: 'var(--text-main)', fontSize: '0.8rem', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              {profiles.map(p => (
                <option key={p._id} value={p._id} style={{ background: '#1e293b' }}>{p.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
        {PLATFORMS.map((platform) => (
          <button
            key={platform.id}
            onClick={() => handleConnect(platform.id)}
            disabled={loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              textAlign: 'left',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.07)';
              e.currentTarget.style.borderColor = platform.color + '44';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
              e.currentTarget.style.borderColor = 'var(--border)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ 
                width: '36px', 
                height: '36px', 
                borderRadius: '10px', 
                background: platform.color + '15', 
                color: platform.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {platform.icon}
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{platform.name}</span>
            </div>
            <ChevronRight size={16} color="var(--text-muted)" />
          </button>
        ))}
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          padding: '1rem',
          border: '1px dashed var(--border)',
          borderRadius: '16px',
          opacity: 0.5,
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
          gap: '0.5rem'
        }}>
          <Plus size={16} />
          <span>More Coming Soon</span>
        </div>
      </div>

      {loading && (
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          background: 'rgba(15, 23, 42, 0.7)', 
          backdropFilter: 'blur(4px)',
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center',
          borderRadius: '24px',
          zIndex: 10,
          gap: '1rem'
        }}>
          <Loader2 className="animate-spin" size={32} color="#a855f7" />
          <span style={{ fontWeight: 600, color: '#fff' }}>Connecting...</span>
        </div>
      )}
    </div>
  );
}
