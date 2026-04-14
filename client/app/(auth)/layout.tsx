// Auth layout: No sidebar, centered card layout for login/signup.
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
            <div className="w-full max-w-md px-4">
                {children}
            </div>
        </div>
    );
}
