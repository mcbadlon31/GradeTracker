import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, GraduationCap, Settings, ShieldCheck, Sun, Moon, Cloud } from 'lucide-react';
import { useGradeStore } from '../store/useGradeStore';
import { useSyncStore } from '../store/useSyncStore';
import { cn } from '../lib/utils';
import DataSafetyModal from './DataSafetyModal';

export default function Layout() {
    const location = useLocation();
    const [isSafetyOpen, setIsSafetyOpen] = useState(false);
    const { theme, toggleTheme } = useGradeStore();
    const { isConnected, isSyncing, user, login, logout } = useSyncStore();

    React.useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    const handleCloudClick = async () => {
        if (isConnected) {
            if (window.confirm(`Disconnect from account ${user?.email}?`)) {
                logout();
            }
        } else {
            const email = window.prompt("Enter your email to connect (Mock Login):", "teacher@school.edu");
            if (email) {
                await login(email);
            }
        }
    };

    const navItems = [
        // ... (rest of navItems)
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        // { path: '/settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-100 flex items-center gap-2">
                    <GraduationCap className="w-8 h-8 text-indigo-600" />
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                        GradeTrack
                    </span>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                location.pathname === item.path
                                    ? "bg-indigo-50 text-indigo-700"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <button
                        onClick={toggleTheme}
                        className="flex items-center gap-3 px-4 py-2 w-full text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                    </button>
                    <button
                        onClick={() => setIsSafetyOpen(true)}
                        className="flex items-center gap-3 px-4 py-2 w-full text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <ShieldCheck className="w-5 h-5" />
                        Data Safety
                    </button>
                    <button
                        onClick={handleCloudClick}
                        className="flex items-center gap-3 px-4 py-2 w-full text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <Cloud className={cn("w-5 h-5", isConnected ? "text-green-500" : "text-slate-400")} />
                        {isSyncing ? 'Syncing...' : isConnected ? 'Cloud Active' : 'Connect Cloud'}
                    </button>
                    <div className="bg-slate-50 rounded-lg p-4 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <p className="font-semibold text-slate-700 mb-1 dark:text-slate-200">GradeTrack Pro</p>
                        <p>Version 0.2.0 (PWA)</p>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <Outlet />
            </main>

            <DataSafetyModal isOpen={isSafetyOpen} onClose={() => setIsSafetyOpen(false)} />
        </div>
    );
}
