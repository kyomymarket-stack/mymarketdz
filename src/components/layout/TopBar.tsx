import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Menu, Upload, Bell, ShoppingBag, Package, User, AlertCircle, CheckCheck, LogOut } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

import LanguageSwitcher from '../LanguageSwitcher';
import { ThemeCustomizer } from './ThemeCustomizer';
import { compressImage, validateImage } from '../../lib/image-utils';

interface TopBarProps {
    toggleSidebar: () => void;
    title?: string;
}

export const TopBar: React.FC<TopBarProps> = ({ toggleSidebar, title }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { profile, updateProfile, signOut } = useAuth();
    const { settings } = useStore();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showUserMenu, setShowUserMenu] = React.useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const [liveVisitors, setLiveVisitors] = React.useState(0);

    React.useEffect(() => {
        const fetchLiveVisitors = async () => {
            const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

            // Should properly use a distinct count on visitor_id, but supabase-js simple count is easier
            // We'll count rows for now as an approximation or use a more complex query if needed
            // Ideally: SELECT count(DISTINCT visitor_id) FROM site_visits WHERE created_at > ...

            // Since we can't easily do distinct count with simple client, we'll fetch recently active
            // For a small site this is fine. For scale, use a periodic RPC function.
            const { data } = await supabase
                .from('site_visits')
                .select('visitor_id')
                .gte('created_at', fiveMinutesAgo);

            if (data) {
                const uniqueVisitors = new Set(data.map(d => d.visitor_id)).size;
                setLiveVisitors(uniqueVisitors);
            }
        };

        fetchLiveVisitors();
        const interval = setInterval(fetchLiveVisitors, 30000); // Update every 30s
        return () => clearInterval(interval);
    }, []);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        setShowUserMenu(false);
        try {
            await signOut();
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };



    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validation
        const validation = validateImage(file);
        if (!validation.valid) {
            toast(validation.error || 'Invalid image', 'error');
            return;
        }

        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${profile?.id}-${Date.now()}.${fileExt}`;

            // Try uploading to 'avatars' bucket
            let bucketName = 'avatars';
            let { error: uploadError } = await supabase.storage
                .from(bucketName)
                .upload(fileName, file, { upsert: true });

            // If avatars bucket fails, try 'product-images'
            if (uploadError) {
                console.warn('Avatars bucket failed, trying product-images:', uploadError);
                bucketName = 'product-images';
                const { error: retryError } = await supabase.storage
                    .from(bucketName)
                    .upload(fileName, file, { upsert: true });

                if (retryError) {
                    console.warn('Product-images bucket also failed:', retryError);
                    uploadError = retryError; // Keep error to trigger fallback
                } else {
                    uploadError = null; // Success on second try
                }
            }

            if (!uploadError) {
                const { data } = supabase.storage.from(bucketName).getPublicUrl(fileName);
                await updateProfile({ avatar_url: data.publicUrl });
                toast('Avatar updated successfully', 'success');
            } else {
                // Both buckets failed, fallback to compressed base64
                console.warn('Falling back to compressed base64 avatar...');
                const compressedBase64 = await compressImage(file, 400, 0.7); // Smaller 400px width for avatar
                await updateProfile({ avatar_url: compressedBase64 });
                toast('Avatar updated (Offline Mode)', 'info');
            }
        } catch (err: any) {
            console.error('Failed to update avatar:', err);
            toast(`Failed to update avatar: ${err.message}`, 'error');
        } finally {
            // Reset input so same file can be selected again
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const [showNotifications, setShowNotifications] = React.useState(false);
    const notificationsRef = useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const [notifications, setNotifications] = React.useState([
        { id: 1, title: 'New Order', message: 'Order #1024 has been placed', time: '5m ago', unread: true, link: '/orders', type: 'order' },
        { id: 2, title: 'Stock Alert', message: 'Product "Leather Wallet" is low in stock', time: '1h ago', unread: true, link: '/products', type: 'stock' },
        { id: 3, title: 'Customer Update', message: 'John Doe updated their profile', time: '3h ago', unread: false, link: '/customers', type: 'customer' },
        { id: 4, title: 'System Update', message: 'Security patch v2.4 applied', time: '1d ago', unread: false, link: '/settings', type: 'system' },
    ]);

    const unreadCount = notifications.filter(n => n.unread).length;

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
        toast('All notifications marked as read', 'success');
    };

    const getNotificationStyle = (type: string) => {
        switch (type) {
            case 'order': return { icon: ShoppingBag, color: 'text-blue-500', bg: 'bg-blue-50' };
            case 'stock': return { icon: AlertCircle, color: 'text-orange-500', bg: 'bg-orange-50' };
            case 'customer': return { icon: User, color: 'text-purple-500', bg: 'bg-purple-50' };
            default: return { icon: Package, color: 'text-gray-500', bg: 'bg-gray-50' };
        }
    };




    return (
        <header className={cn(
            "sticky top-0 z-[99] h-14 md:h-16 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 px-4 md:px-8 flex items-center justify-between shadow-sm transition-all duration-300"
        )}>
            {/* Left section */}
            <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
                {/* Mobile menu button */}
                <Button
                    variant="ghost"
                    className="md:hidden p-2 shrink-0 hover:bg-gray-100/50 rounded-xl"
                    onClick={toggleSidebar}
                    aria-label="Toggle menu"
                >
                    <Menu size={20} className="text-[#5c5f62]" />
                </Button>

                {/* Store Logo */}
                <div className="flex items-center gap-2 mr-2">
                    {settings.logoUrl ? (
                        <img
                            src={settings.logoUrl}
                            alt={settings.storeName}
                            className="w-8 h-8 rounded-lg object-contain bg-white border border-gray-100"
                        />
                    ) : (
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shadow-sm border-2"
                            style={{
                                borderColor: settings.primaryColor,
                                color: settings.primaryColor,
                                backgroundColor: 'transparent'
                            }}
                        >
                            {settings.storeName.substring(0, 2).toUpperCase()}
                        </div>
                    )}
                </div>

                {/* Title */}
                {title && (
                    <div className="flex flex-col">
                        <p className="text-[10px] font-bold text-[#8c9196] uppercase tracking-wider leading-none mb-1">{t('topbar.store_dashboard')}</p>
                        <h1 className="text-base md:text-lg font-bold text-[#202223] truncate leading-none">
                            {title}
                        </h1>
                    </div>
                )}
            </div>

            {/* Right section */}
            <div className="flex items-center gap-3 md:gap-4 shrink-0">
                {/* Live Visitor View */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    <span className="text-xs font-bold text-green-700">
                        {liveVisitors} Live
                    </span>
                </div>

                {/* Notifications Icon */}
                <div className="relative" ref={notificationsRef}>
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={cn(
                            "p-2 text-[#5c5f62] hover:bg-gray-100/80 rounded-xl transition-all relative group",
                            showNotifications && "bg-gray-100 ring-4 ring-gray-100/30"
                        )}
                        aria-label={t('topbar.notifications')}
                    >
                        <Bell size={20} className={cn(unreadCount > 0 && "animate-pulse")} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white font-bold">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notifications Dropdown */}
                    {showNotifications && (
                        <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-[#e1e3e5] overflow-hidden z-50 animate-in fade-in zoom-in slide-in-from-top-2 duration-300">
                            <div className="p-4 border-b border-[#e1e3e5] flex justify-between items-center bg-[#f9fafb]/50 backdrop-blur-sm">
                                <div>
                                    <h3 className="font-bold text-[#202223]">{t('topbar.notifications')}</h3>
                                    <p className="text-[10px] text-[#8c9196] leading-none mt-1">
                                        {unreadCount === 1
                                            ? t('topbar.unread_messages_one')
                                            : t('topbar.unread_messages_other', { count: unreadCount })}
                                    </p>
                                </div>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="p-2 text-[#008060] hover:bg-[#e1f0e4] rounded-lg transition-colors group"
                                        title={t('topbar.mark_all_read')}
                                    >
                                        <CheckCheck size={18} className="group-hover:scale-110 transition-transform" />
                                    </button>
                                )}
                            </div>
                            <div className="max-h-[420px] overflow-y-auto divide-y divide-[#f1f2f4]">
                                {notifications.length > 0 ? (
                                    notifications.map((n) => {
                                        const { icon: Icon, color, bg } = getNotificationStyle(n.type);
                                        return (
                                            <div
                                                key={n.id}
                                                onClick={() => {
                                                    navigate(n.link);
                                                    setShowNotifications(false);
                                                }}
                                                className={cn(
                                                    "p-4 hover:bg-[#f9fafb] cursor-pointer transition-all flex gap-3 group relative",
                                                    n.unread && "bg-[#f0fdf9]/50"
                                                )}
                                            >
                                                <div className={cn("shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm", bg, color)}>
                                                    <Icon size={18} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-start mb-0.5">
                                                        <h4 className={cn("text-sm font-bold truncate", n.unread ? "text-[#202223]" : "text-[#6d7175]")}>{n.title}</h4>
                                                        <span className="text-[10px] text-[#aeb4b9] whitespace-nowrap ml-2">{n.time}</span>
                                                    </div>
                                                    <p className="text-xs text-[#6d7175] line-clamp-2 leading-relaxed">{n.message}</p>
                                                </div>
                                                {n.unread && (
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="p-12 text-center">
                                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Bell className="text-gray-300" size={24} />
                                        </div>
                                        <p className="text-sm font-medium text-[#202223]">{t('topbar.all_caught_up')}</p>
                                        <p className="text-xs text-[#8c9196] mt-1">{t('topbar.no_notifications')}</p>
                                    </div>
                                )}
                            </div>
                            <div className="p-3 bg-[#f9fafb]/50 backdrop-blur-sm text-center border-t border-[#e1e3e5]">
                                <button
                                    onClick={() => {
                                        navigate('/orders');
                                        setShowNotifications(false);
                                    }}
                                    className="text-xs font-bold text-[#008060] hover:text-[#006e52] hover:underline transition-colors w-full py-1"
                                >
                                    {t('topbar.view_all_history')}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Theme Customizer */}
                <div className="hidden sm:block">
                    <ThemeCustomizer />
                </div>

                {/* Language Switcher */}
                <div className="hidden sm:block">
                    <LanguageSwitcher variant="light" />
                </div>

                {/* User section */}
                <div className="relative" ref={userMenuRef}>
                    <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-3 pl-3 md:pl-4 border-l border-[#e1e3e5] group hover:bg-gray-50/50 rounded-l-xl transition-all duration-200 outline-none"
                    >
                        <div className="flex flex-col items-end text-right hidden lg:flex">
                            <span className="text-xs font-bold text-[#202223] group-hover:text-primary transition-colors">
                                {profile?.full_name || profile?.username || 'Admin'}
                            </span>
                            <span className="text-[10px] text-[#8c9196] font-medium leading-none">
                                {t('topbar.administrator')}
                            </span>
                        </div>
                        <div
                            className="h-9 w-9 md:h-10 md:w-10 rounded-full overflow-hidden border-2 border-white shadow-sm group-hover:ring-2 group-hover:ring-primary/20 transition-all"
                        >
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                            ) : (
                                <div className="h-full w-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase text-black">
                                    {(profile?.username || 'AD').substring(0, 2)}
                                </div>
                            )}
                        </div>
                    </button>

                    {/* User Dropdown */}
                    {showUserMenu && (
                        <div className="absolute right-0 mt-3 w-48 bg-white rounded-xl shadow-xl border border-[#e1e3e5] overflow-hidden z-50 animate-in fade-in zoom-in slide-in-from-top-2 duration-300">
                            <button
                                onClick={() => {
                                    handleAvatarClick();
                                    setShowUserMenu(false);
                                }}
                                className="w-full text-left px-4 py-3 text-xs md:text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700 transition-colors"
                            >
                                <Upload size={16} className="text-gray-500" />
                                {t('topbar.change_avatar')}
                            </button>
                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-3 text-xs md:text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 border-t border-gray-100 transition-colors"
                            >
                                <LogOut size={16} />
                                {t('common.change_user')}
                            </button>
                        </div>
                    )}

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />
                </div>
            </div>
        </header>

    );
};
