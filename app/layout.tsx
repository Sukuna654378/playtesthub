import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'PlayTestHub',
    description: 'Game playtesting management platform',
};

import ChatBot from '@/components/ChatBot';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="antialiased">
                {children}
                <ChatBot />
            </body>
        </html>
    );
}
