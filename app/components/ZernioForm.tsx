'use client';

import { useState, useEffect } from 'react';
import { createZernioPostAction, getZernioAccountsAction, getZernioPresignedUrlAction } from '../actions/zernio-actions';
import { Zap, Send, Clock, AlertCircle, CheckCircle2, LayoutDashboard, FilePlus, Image, Loader2, X } from 'lucide-react';

interface ZernioAccount {
  _id: string;
  displayName: string;
  platform: string;
  profilePicture?: string;
}

export default function ZernioForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [accounts, setAccounts] = useState<ZernioAccount[]>([]);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [mediaItems, setMediaItems] = useState<Array<{ url: string; type: string; name: string }>>([]);
  const [uploading, setUploading] = useState(false);
  const [defaultSchedule, setDefaultSchedule] = useState('');

  useEffect(() => {
    // Generate local ISO string for datetime-local input
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now.getTime() - offset).toISOString().slice(0, 16);
    setDefaultSchedule(localISOTime);
  }, []);

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const result = await getZernioAccountsAction();
        if (result.success && result.accounts) {
          setAccounts(result.accounts);
          // Auto-select first 3 if available
          if (result.accounts.length > 0) {
            setSelectedAccounts(result.accounts.slice(0, 3).map((a: any) => a._id));
          }
        }
      } catch (err) {
        console.error('Failed to pre-fetch accounts for form', err);
      }
    }
    fetchAccounts();
  }, []);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      // 1. Get presigned URL
      const presignResult = await getZernioPresignedUrlAction(file.name, file.type);
      if (!presignResult.success) throw new Error(presignResult.error);

      // 2. Upload to Zernio Cloud Storage
      const uploadResponse = await fetch(presignResult.uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) throw new Error('Failed to upload file to storage');

      // 3. Add to state
      setMediaItems(prev => [...prev, {
        url: presignResult.publicUrl,
        type: file.type.startsWith('video') ? 'video' : 'image',
        name: file.name
      }]);

    } catch (err: any) {
      setError(`Upload Error: ${err.message}`);
    } finally {
      setUploading(false);
      // Reset input
      event.target.value = '';
    }
  }

  const removeMedia = (index: number) => {
    setMediaItems(prev => prev.filter((_, i) => i !== index));
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (selectedAccounts.length === 0) {
      setError('Please select at least one account');
      setLoading(false);
      return;
    }

    const formData = new FormData(event.currentTarget);
    // Add selected accounts to formData
    selectedAccounts.forEach(id => formData.append('accountIds', id));
    
    // Add media items
    mediaItems.forEach(item => {
      formData.append('mediaUrl', item.url);
      formData.append('mediaType', item.type);
    });

    try {
      const result = await createZernioPostAction(formData);
      if (result.success) {
        setSuccess(true);
        // Clear form if needed
        (event.target as HTMLFormElement).reset();
        setSelectedAccounts([]);
        setMediaItems([]);
      } else {
        setError(result.error || 'Failed to create post');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  const toggleAccount = (id: string) => {
    setSelectedAccounts(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ 
      border: '1px solid rgba(168, 85, 247, 0.2)',
      background: 'rgba(30, 41, 59, 0.4)',
    }}>
      <div className="input-group">
        <label>Post Title (for tracking)</label>
        <input 
          type="text" 
          name="title" 
          placeholder="e.g. March 2026 Product Update" 
          required 
          style={{ borderColor: 'rgba(168, 85, 247, 0.3)' }}
        />
      </div>

      <div className="input-group">
        <label>Content</label>
        <textarea 
          name="content" 
          placeholder="What would you like to share?" 
          required
          style={{ borderColor: 'rgba(168, 85, 247, 0.3)' }}
        />
      </div>

      <div className="input-group">
        <label>Select Accounts</label>
        {accounts.length > 0 ? (
          <div className="channel-grid">
            {accounts.map((account) => (
              <label key={account._id} className="channel-option">
                <input 
                  type="checkbox" 
                  checked={selectedAccounts.includes(account._id)}
                  onChange={() => toggleAccount(account._id)}
                  value={`${account._id}:${account.platform}`}
                  name="accountSelection"
                />
                <div className="channel-box" style={{ 
                  borderColor: selectedAccounts.includes(account._id) ? '#a855f7' : 'var(--border)',
                  background: selectedAccounts.includes(account._id) ? 'rgba(168, 85, 247, 0.1)' : 'rgba(255, 255, 255, 0.02)'
                }}>
                  <div className="channel-icon">
                    {account.profilePicture ? (
                      <img src={account.profilePicture} alt={account.displayName} style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
                    ) : (
                      <Zap size={24} color="#a855f7" />
                    )}
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, textAlign: 'center' }}>
                    {account.displayName}
                  </span>
                </div>
              </label>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic', padding: '1rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
            No accounts found. Make sure your API key is correct.
          </div>
        )}
      </div>
      <div className="input-group">
        <label>Media Assets</label>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
          gap: '1.25rem', 
          marginTop: '0.75rem',
          background: 'rgba(0,0,0,0.1)',
          padding: '1.25rem',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          {mediaItems.map((item, index) => (
            <div key={index} style={{ 
              position: 'relative', 
              aspectRatio: '16/9', 
              borderRadius: '12px', 
              overflow: 'hidden', 
              border: '1px solid rgba(168, 85, 247, 0.3)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}>
              {item.type === 'video' ? (
                <div style={{ width: '100%', height: '100%', background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Zap size={32} color="#a855f7" />
                  <span style={{ fontSize: '0.6rem', color: '#a855f7', fontWeight: 700 }}>VIDEO PREVIEW</span>
                </div>
              ) : (
                <img src={item.url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '40px',
                background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)',
                pointerEvents: 'none'
              }} />
              <button 
                type="button"
                onClick={() => removeMedia(index)}
                style={{ 
                  position: 'absolute', 
                  top: '8px', 
                  right: '8px', 
                  background: '#ef4444', 
                  border: 'none', 
                  borderRadius: '50%', 
                  color: '#fff', 
                  cursor: 'pointer', 
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)'
                }}
              >
                <X size={16} />
              </button>
            </div>
          ))}
          
          <label style={{ 
            aspectRatio: mediaItems.length === 0 ? '16/9' : '200/112', // Match 16:9 roughly if empty
            borderRadius: '12px', 
            border: '2px dashed rgba(168, 85, 247, 0.3)', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center', 
            cursor: uploading ? 'not-allowed' : 'pointer',
            gap: '0.75rem',
            color: 'var(--text-muted)',
            transition: 'all 0.2s',
            background: 'rgba(168, 85, 247, 0.05)'
          }}>
            <input type="file" hidden onChange={handleFileChange} disabled={uploading} accept="image/*,video/*" />
            {uploading ? (
              <div style={{ textAlign: 'center' }}>
                <Loader2 className="animate-spin" size={32} color="#a855f7" style={{ margin: '0 auto 8px' }} />
                <span style={{ fontSize: '0.8rem', color: '#a855f7' }}>Uploading...</span>
              </div>
            ) : (
              <>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  background: 'rgba(168, 85, 247, 0.1)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: '#a855f7'
                }}>
                  <FilePlus size={24} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', display: 'block' }}>Add Image/Video</span>
                  <span style={{ fontSize: '0.7rem' }}>Up to 5GB supported</span>
                </div>
              </>
            )}
          </label>
        </div>
      </div>

      <div className="input-group">
        <label>Schedule (Optional)</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Clock size={20} color="var(--text-muted)" />
          <input 
            type="datetime-local" 
            name="scheduledAt"
            key={defaultSchedule}
            defaultValue={defaultSchedule}
            style={{
              background: 'rgba(15, 23, 42, 0.5)',
              border: '1px solid rgba(168, 85, 247, 0.2)',
              borderRadius: '12px',
              padding: '0.75rem',
              color: 'var(--text-main)',
              fontFamily: 'inherit',
              flex: 1
            }}
          />
        </div>
      </div>

      {error && (
        <div style={{ 
          padding: '1rem', 
          background: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.2)', 
          borderRadius: '12px', 
          color: 'var(--error)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div style={{ 
          padding: '1rem', 
          background: 'rgba(16, 185, 129, 0.1)', 
          border: '1px solid rgba(16, 185, 129, 0.2)', 
          borderRadius: '12px', 
          color: 'var(--success)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <CheckCircle2 size={20} />
          Post successfully sent to Zernio!
        </div>
      )}

      <button 
        type="submit" 
        className="btn btn-primary" 
        disabled={loading}
        style={{ 
          background: 'linear-gradient(135deg, #a855f7, #6366f1)',
          boxShadow: '0 15px 30px -10px rgba(168, 85, 247, 0.4)'
        }}
      >
        {loading ? (
          <>
            <Zap className="animate-spin" size={20} />
            Creating Post...
          </>
        ) : (
          <>
            <Send size={20} />
            Publish via Zernio
          </>
        )}
      </button>
    </form>
  );
}
