'use client';

import Layout from '@/components/Layout';

export default function AdminPage() {
    return (
        <Layout>
            <div className="py-8">
                <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight mb-3">
                    SuperAdmin Dashboard
                </h1>
                <p className="text-muted-foreground mb-8 text-lg">
                    System-wide analytics and user management. This page is only accessible to users with the &apos;admin&apos; role.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <div className="p-8 bg-card rounded-2xl border border-border shadow-sm">
                        <h3 className="text-lg font-bold text-card-foreground mb-4">Users Tracking</h3>
                        <div className="flex flex-col gap-2 text-muted-foreground">
                            <p>Total Registered: <span className="text-foreground font-semibold">--</span></p>
                            <p>Active Today: <span className="text-foreground font-semibold">--</span></p>
                        </div>
                    </div>
                    <div className="p-8 bg-card rounded-2xl border border-border shadow-sm">
                        <h3 className="text-lg font-bold text-card-foreground mb-4">AI Usage</h3>
                        <div className="flex flex-col gap-2 text-muted-foreground">
                            <p>Phi-3 Requests: <span className="text-foreground font-semibold">--</span></p>
                            <p>Avg Latency: <span className="text-foreground font-semibold">--</span></p>
                        </div>
                    </div>
                    <div className="p-8 bg-card rounded-2xl border border-border shadow-sm">
                        <h3 className="text-lg font-bold text-card-foreground mb-4">Project Stats</h3>
                        <div className="flex flex-col gap-2 text-muted-foreground">
                            <p>Total Projects: <span className="text-foreground font-semibold">--</span></p>
                            <p>Builds Uploaded: <span className="text-foreground font-semibold">--</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
