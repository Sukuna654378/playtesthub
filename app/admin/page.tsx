'use client';

import Layout from '@/components/Layout';

export default function AdminPage() {
    return (
        <Layout>
            <div style={{ padding: '3rem 0' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#111827', marginBottom: '1rem' }}>
                    SuperAdmin Dashboard
                </h1>
                <p style={{ color: '#6b7280', marginBottom: '2rem', fontSize: '1.1rem' }}>
                    System-wide analytics and user management. This page is only accessible to users with the 'admin' role.
                </p>
                
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '2rem',
                    marginTop: '2rem'
                }}>
                    <div style={cardStyle}>
                        <h3>Users Tracking</h3>
                        <p>Total Registered: --</p>
                        <p>Active Today: --</p>
                    </div>
                    <div style={cardStyle}>
                        <h3>AI Usage</h3>
                        <p>Phi-3 Requests: --</p>
                        <p>Avg Latency: --</p>
                    </div>
                    <div style={cardStyle}>
                        <h3>Project Stats</h3>
                        <p>Total Projects: --</p>
                        <p>Builds Uploaded: --</p>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

const cardStyle: React.CSSProperties = {
    padding: '2rem',
    background: 'white',
    borderRadius: '24px',
    border: '1px solid #f3f4f6',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
};
