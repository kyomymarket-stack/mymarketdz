import React from 'react'

interface AuthLayoutProps {
    children: React.ReactNode
    title: string
    subtitle?: string
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-app">
            <div className="w-full max-w-md glass-panel rounded-[2rem] p-8 md:p-10 animate-fadeIn shadow-2xl">
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-black text-text mb-2 tracking-tight">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-text-muted font-medium">
                            {subtitle}
                        </p>
                    )}
                </header>
                <main>
                    {children}
                </main>
            </div>
        </div>
    )
}
