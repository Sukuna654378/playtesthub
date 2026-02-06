'use client';

import { useState } from 'react';

export default function AuthVerifyNotice({ email }: { email: string }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleResend = async () => {
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setMsg('Verification email resent!');
      } else {
        setMsg('Failed to resend. Please try again.');
      }
    } catch (e) {
      setMsg('Error connecting to server.');
    } finally {
      setLoading(false);
    }
  };

  const buttonStyle: React.CSSProperties = {
    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '10px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 10px rgba(245, 158, 11, 0.2)',
  };

  return (
    <div style={{ 
      background: 'rgba(245, 158, 11, 0.05)', 
      border: '1px solid rgba(245, 158, 11, 0.2)', 
      padding: '24px', 
      borderRadius: '16px',
      textAlign: 'center',
      backdropFilter: 'blur(8px)'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🔑</div>
      <p style={{ color: '#92400e', fontWeight: '500', marginBottom: '16px' }}>
        Please verify your email address <br/>
        <strong style={{ color: '#451a03' }}>{email}</strong>
      </p>
      
      <button 
        onClick={handleResend} 
        disabled={loading}
        style={buttonStyle}
        onMouseOver={(e) => {
          if (!loading) e.currentTarget.style.transform = 'translateY(-1px)';
        }}
        onMouseOut={(e) => {
          if (!loading) e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        {loading ? 'Sending...' : 'Resend Verification Link'}
      </button>

      {msg && (
        <p style={{ 
          marginTop: '16px', 
          fontSize: '0.85rem', 
          color: msg.includes('resent') ? '#15803d' : '#b91c1c',
          fontWeight: '500'
        }}>
          {msg}
        </p>
      )}
    </div>
  );
}
