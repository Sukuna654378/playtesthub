'use client';

import Layout from '@/components/Layout';
import AuthSignIn from '@/components/AuthSignIn';

export default function LoginPage() {
    return (
        <Layout>
            <div style={{
                maxWidth: '400px',
                margin: '4rem auto',
                padding: '2rem',
                background: 'white',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
                <h1 style={{
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    marginBottom: '1.5rem',
                    textAlign: 'center'
                }}>
                    Login
                </h1>
                <AuthSignIn />
            </div>
        </Layout>
    );
}
