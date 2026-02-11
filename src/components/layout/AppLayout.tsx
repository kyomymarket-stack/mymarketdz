import React, { useState } from 'react';
import { Sidebar } from './Sidebar.tsx';
import { TopBar } from './TopBar.tsx';
export const AppLayout: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen min-h-[100dvh] flex bg-[var(--bg-app)] text-[var(--text-main)] relative">
            {/* Decorative Background Glows */}
            <div className="fixed -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="fixed -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="fixed top-[20%] right-[10%] w-[20%] h-[20%] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                setIsOpen={setSidebarOpen}
                isMobileMenuOpen={mobileMenuOpen}
                setIsMobileMenuOpen={setMobileMenuOpen}
            />

            <div className="flex-1 flex flex-col min-w-0 max-w-full relative z-10">
                {/* TopBar */}
                <TopBar
                    title={title}
                    toggleSidebar={() => setMobileMenuOpen(!mobileMenuOpen)}
                />

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6 lg:p-10">
                    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-700 w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};
