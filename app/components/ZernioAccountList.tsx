'use client';

import { useEffect, useState } from 'react';
import { getZernioAccountsAction } from '../actions/zernio-actions';
import { Users, AlertCircle, RefreshCw, Smartphone, Globe, Cloud } from 'lucide-react';

interface ZernioAccount {
  _id: string;
  displayName: string;
  platform: string;
  profilePicture?: string;
  username: string;
}

export default function ZernioAccountList() {
  const [accounts, setAccounts] = useState<ZernioAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const result = await getZernioAccountsAction();
        if (result.success && result.accounts) {
          setAccounts(result.accounts);
        } else {
          setError(result.error || 'Failed to fetch accounts');
        }
      } catch (err) {
        setError('Error connecting to Zernio API');
      } finally {
        setLoading(false);
      }
    }
    fetchAccounts();
  }, []);

  if (loading) {
    return (
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '120px' }}>
        <RefreshCw className="animate-spin" size={24} color="var(--primary)" />
      </div>
    );
  }

  if (error || accounts.length === 0) {
    return (
      <div className="card" style={{ 
        textAlign: 'center', 
        padding: '2rem', 
        border: '1px dashed var(--border)',
        background: 'rgba(255, 255, 255, 0.02)'
      }}>
        {error ? (
          <>
            <AlertCircle size={32} color="var(--error)" style={{ marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-muted)' }}>{error}</p>
          </>
        ) : (
          <>
            <Users size={32} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-muted)' }}>No accounts connected in Zernio yet.</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Connect your first account on the Zernio.com dashboard.
            </p>
          </>
        )}
      </div>
    );
  }

  const getPlatformIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('twitter') || p.includes('x')) return <Globe size={18} />;
    if (p.includes('instagram')) return <Smartphone size={18} />;
    return <Cloud size={18} />;
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
      {accounts.map((account) => (
        <div key={account._id} className="card" style={{ 
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          borderRadius: '20px',
          animation: 'slideUp 0.5s ease-out backwards',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.05)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid var(--border)',
          }}>
            {account.profilePicture ? (
              <img src={account.profilePicture} alt={account.displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              getPlatformIcon(account.platform)
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {account.displayName}
            </h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
              {account.platform} (@{account.username})
            </span>
          </div>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--success)',
            boxShadow: '0 0 10px var(--success)',
          }} />
        </div>
      ))}
    </div>
  );
}
