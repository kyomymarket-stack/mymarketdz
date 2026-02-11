import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, Users, MessageSquare, LogOut, BarChart3, Settings as SettingsIcon } from 'lucide-react';
import { Button } from './ui/Button';
import clsx from 'clsx';

export default function Layout() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleSignOut = async () => {
        await signOut();
        navigate('/signin');
    };

    const navItems = [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Customers', path: '/customers', icon: Users },
        // { label: 'Orders', path: '/orders', icon: ShoppingBag }, // Placeholder for now if orders page isn't ready
        { label: 'Analytics', path: '/analytics', icon: BarChart3 },
        { label: 'Support', path: '/tickets', icon: MessageSquare },
    ];

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-blue-600">CRM Pro</h1>
                </div>
                <nav className="mt-6 flex-1 flex flex-col">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={clsx(
                                    'flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors',
                                    isActive && 'bg-blue-50 text-blue-600 border-r-4 border-blue-600'
                                )}
                            >
                                <Icon className="w-5 h-5 mr-3" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}

                    {/* Settings Link (Shopify Style - at bottom) */}
                    <div className="mt-auto pt-4 pb-2">
                        <Link
                            to="/settings"
                            className={clsx(
                                'flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors',
                                location.pathname === '/settings' && 'bg-blue-50 text-blue-600 border-r-4 border-blue-600'
                            )}
                        >
                            <SettingsIcon className="w-5 h-5 mr-3" />
                            <span className="font-medium">Settings</span>
                        </Link>
                    </div>
                </nav>
                <div className="p-4 border-t border-gray-200">
                    <div className="flex items-center mb-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                            {user?.email?.[0].toUpperCase()}
                        </div>
                        <div className="ml-3 overflow-hidden">
                            <p className="text-sm font-medium text-gray-700 truncate">{user?.email}</p>
                            <p className="text-xs text-gray-500 truncate">
                                {user?.user_metadata?.username || 'User'}
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        onClick={handleSignOut}
                        className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 px-4"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-gray-50">
                <header className="bg-white border-b border-gray-200 p-4 sticky top-0 z-10 shadow-sm">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
                    </h2>
                </header>
                <div className="p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
