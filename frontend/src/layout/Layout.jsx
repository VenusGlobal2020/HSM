import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
    const { userInfo, user } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const identityLabel = user?.super_parent?.name
        ? `${user.super_parent.name} | ${userInfo?.name || user?.username}`
        : userInfo?.name || user?.username;

    return (
        <div className="flex min-h-screen bg-paper-50 dark:bg-ink-950">
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            <div className="flex flex-1 flex-col lg:ml-64">
                {/* Topbar */}
                <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-ink-800 dark:bg-ink-900/90">
                    <button
                        className="rounded-lg p-1.5 text-ink-600 hover:bg-ink-100 lg:hidden dark:text-ink-300 dark:hover:bg-ink-800"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open menu"
                    >
                        <Menu size={20} />
                    </button>

                    <span className="min-w-0 flex-1 truncate text-center text-xs font-semibold uppercase tracking-wide text-ink-600 sm:text-sm dark:text-ink-300 lg:text-left">
                        {identityLabel}
                    </span>

                    <ThemeToggle />
                </header>

                {/* Content */}
                <main className="flex-1 p-4 sm:p-6">
                    <Outlet />
                </main>

                {/* Footer */}
                <footer className="border-t border-ink-200 py-4 text-center dark:border-ink-800">
                    <p className="text-xs text-ink-400 dark:text-ink-500">
                        &copy; {new Date().getFullYear()} HSM - History Sheeter Management. All rights reserved.
                    </p>
                </footer>
            </div>
        </div>
    );
}
