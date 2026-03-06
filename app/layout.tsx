import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'PlayTestHub',
    description: 'Game playtesting management platform',
};

import { UserProvider } from '@/context/UserContext';
import ChatBot from '@/components/ChatBot';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                {/* ... existing head script ... */}
            </head>
            <body className="antialiased">
                <UserProvider>
                    {children}
                    <ChatBot />
                </UserProvider>
            </body>
        </html>
    );
}
