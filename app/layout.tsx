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
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            try {
                                if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                                    document.documentElement.classList.add('dark')
                                } else {
                                    document.documentElement.classList.remove('dark')
                                }
                            } catch (e) {}
                        `,
                    }}
                />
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
