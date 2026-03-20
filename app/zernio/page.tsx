import { Suspense } from 'react';
import { Zap, LayoutDashboard, Settings, Plus, Info } from 'lucide-react';
import ZernioForm from '@/app/components/ZernioForm';
import ZernioAccountList from '@/app/components/ZernioAccountList';
import ZernioPostList from '@/app/components/ZernioPostList';
import ZernioConnect from '@/app/components/ZernioConnect';

export default function ZernioPage() {
  const zernioKey = process.env.ZERNIO_API_KEY;

  return (
    <main className="container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.6rem 1.25rem',
          background: 'rgba(168, 85, 247, 0.1)',
          borderRadius: '99px',
          border: '1px solid rgba(168, 85, 247, 0.2)',
          color: '#a855f7',
          fontWeight: 700,
          fontSize: '0.85rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '1.5rem',
        }}>
          <Zap size={16} fill="currentColor" />
          Zernio Platform
        </div>
        <h1 style={{
          fontSize: '3.5rem',
          fontWeight: 800,
          marginBottom: '1rem',
          background: 'linear-gradient(to right, #a855f7, #6366f1)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Unified Multi-Platform API
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto' }}>
          Schedule and post content to 40+ social networks with the Zernio.com Integration.
        </p>
      </header>

      {!zernioKey ? (
        <div className="card" style={{ 
          textAlign: 'center', 
          border: '1px solid rgba(168, 85, 247, 0.3)',
          background: 'radial-gradient(circle at top right, rgba(168, 85, 247, 0.05), transparent)',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            background: 'rgba(168, 85, 247, 0.1)',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            color: '#a855f7'
          }}>
            <Settings size={32} />
          </div>
          <h2 style={{ marginBottom: '0.75rem' }}>Configure Zernio</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            To start using Zernio, you need to add your API Key to the <code>.env.local</code> file.
          </p>
          <div style={{
            background: 'rgba(0, 0, 0, 0.2)',
            padding: '1.5rem',
            borderRadius: '16px',
            textAlign: 'left',
            fontFamily: 'monospace',
            fontSize: '0.9rem',
            border: '1px solid var(--border)',
            marginBottom: '2rem'
          }}>
            <div style={{ color: '#a855f7' }}># .env.local</div>
            <div>ZERNIO_API_KEY=your_api_key_here</div>
            <div>ZERNIO_BASE_URL=https://zernio.com/api/v1</div>
          </div>
          <a href="https://zernio.com" target="_blank" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)', display: 'inline-flex', width: 'auto' }}>
            Get API Key from Zernio.com
          </a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {/* Connection Center */}
          <section>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <Zap size={22} color="#a855f7" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Connection Center</h2>
              </div>
            <ZernioConnect />
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            {/* Post Creation */}
            <section>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <Plus size={22} color="#a855f7" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>New Post</h2>
              </div>
              <ZernioForm />
            </section>

            {/* Accounts List */}
            <section>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <LayoutDashboard size={22} color="#a855f7" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Connected Accounts</h2>
              </div>
              <Suspense fallback={<div className="skeleton-card" style={{ height: '100px' }} />}>
                <ZernioAccountList />
              </Suspense>
            </section>

            {/* Post History at bottom */}
            <section>
              <Suspense fallback={<div className="skeleton-card" style={{ height: '400px' }} />}>
                <ZernioPostList />
              </Suspense>
            </section>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div style={{ 
        marginTop: '4rem', 
        padding: '2rem', 
        background: 'rgba(255, 255, 255, 0.03)', 
        borderRadius: '24px',
        border: '1px solid var(--border)',
        display: 'flex',
        gap: '1.5rem',
        alignItems: 'flex-start'
      }}>
        <div style={{ color: 'var(--primary)', flexShrink: 0 }}>
          <Info size={24} />
        </div>
        <div>
          <h4 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Why Zernio?</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            Zernio (formerly Late) offers a developer-first approach to social media. 
            It's designed to be the backend layer for your social applications, 
            handling everything from OAuth to scheduled publishing and unified analytics.
          </p>
        </div>
      </div>

    </main>
  );
}
