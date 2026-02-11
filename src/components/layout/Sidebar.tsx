import React from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, Users, ShoppingCart, Settings, LogOut, ChevronLeft, ChevronRight, Package, BarChart3, Search, X, User, DollarSign, Kanban, Monitor, ChevronsDown, ChevronsUp, Truck, LayoutGrid } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import { useStore } from '../../context/StoreContext';
import { SearchInput } from '../ui/SearchInput';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    isMobileMenuOpen?: boolean;
    setIsMobileMenuOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    isOpen,
    setIsOpen,
    isMobileMenuOpen = false,
    setIsMobileMenuOpen
}) => {
    const { t, i18n } = useTranslation();
    const { signOut, profile } = useAuth();
    const { settings } = useStore();
    const isRtl = i18n.dir() === 'rtl';

    const navItems = [
        { icon: LayoutDashboard, label: t('common.dashboard'), path: '/' },
        {
            icon: ShoppingCart,
            label: t('common.orders'),
            path: '/orders',
            children: [
                { label: t('common.orders'), path: '/orders' },
                { label: t('orders.abandoned_orders'), path: '/abandoned-orders' },
                { label: t('orders.preparation') || 'Preparation', path: '/orders?status=Preparation' },
            ]
        },
        {
            icon: Package,
            label: t('common.products'),
            path: '/products',
            children: [
                { label: t('common.products'), path: '/products' },
                { label: t('common.stock_manager') || 'Stock Manager', path: '/stock-manager' },
                { label: t('common.landing_pages') || 'Landing Pages', path: '/landing-pages' },
                { label: 'AI Intelligence', path: '/ai-vision' },
            ]
        },
        {
            icon: Truck,
            label: t('delivery.title') || 'Delivery Companies',
            path: '/delivery-companies',
            children: [
                { label: t('delivery.companies') || 'Shipping Partners', path: '/delivery-companies' },
                { label: t('delivery.wilayas') || 'Wilayas de livraison', path: '/shipping-rates' },
                { label: t('delivery.how_to_connect') || 'How to Connect', path: '/delivery-companies?tab=help' },
            ]
        },
        {
            icon: Monitor,
            label: t('common.online_store'),
            path: '/landing-pages',
            children: [
                { label: t('common.logo'), path: '/online-store/logo' },
                { label: t('common.themes'), path: '/themes' },
                { label: t('common.homepage'), path: '/online-store/home' },
                { label: t('common.contact_info'), path: '/online-store/contact' },
                { label: t('common.faqs'), path: '/online-store/faqs' },
                { label: t('common.about'), path: '/online-store/about' },
                { label: t('common.checkout_settings'), path: '/online-store/checkout-settings' },
                { label: t('common.order_tracking') || 'Order Tracking', path: '/online-store/tracking' },
                { label: t('common.store_settings'), path: '/online-store/preferences' },
            ]
        },
        {
            icon: Users,
            label: t('common.customers'),
            path: '/customers',
            children: [
                { label: t('common.customers'), path: '/customers' },
                { label: t('settings.customers.blacklist_title') || 'Blacklist', path: '/blacklist' },
            ]
        },
        { icon: BarChart3, label: t('common.analytics'), path: '/analytics' },
        { icon: DollarSign, label: t('costs.title'), path: '/costs' },
        { icon: LayoutGrid, label: t('apps.title') || 'Apps', path: '/apps' },
        ...(settings.enableKanban ? [{ icon: Kanban, label: t('common.kanban'), path: '/kanban' }] : []),
    ];

    const handleNavClick = () => {
        // Close mobile menu when navigating
        if (setIsMobileMenuOpen) {
            setIsMobileMenuOpen(false);
        }
    };

    const [expandedItems, setExpandedItems] = React.useState<string[]>(() => {
        const saved = localStorage.getItem('sidebar_expanded_items');
        try {
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    });

    React.useEffect(() => {
        localStorage.setItem('sidebar_expanded_items', JSON.stringify(expandedItems));
    }, [expandedItems]);

    const toggleExpand = (label: string) => {
        setExpandedItems(prev =>
            prev.includes(label)
                ? prev.filter(i => i !== label)
                : [...prev, label]
        );
    };

    const sidebarContent = (isMobile: boolean = false) => (
        <>
            {/* Logo and Search Header */}
            <div className="sticky top-0 z-10 border-b border-[var(--border-panel)] bg-[var(--bg-app)]">
                {/* Logo Row */}
                <div className="h-14 md:h-16 flex items-center px-3 md:px-4">
                    <Link
                        to="/"
                        onClick={handleNavClick}
                        className={cn(
                            "flex items-center transition-opacity hover:opacity-80 overflow-hidden",
                            (isOpen || isMobile) ? "gap-2 flex-1" : "justify-center w-full"
                        )}
                    >
                        {settings.logoUrl ? (
                            <div className="p-1.5 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
                                <img
                                    src={settings.logoUrl}
                                    alt={t('sidebar.logo_alt')}
                                    className={cn(
                                        "w-7 h-7 object-cover",
                                        !isOpen && !isMobile && "md:mx-auto"
                                    )}
                                />
                            </div>
                        ) : (
                            <div
                                className={cn(
                                    "w-8 h-8 rounded-md flex items-center justify-center text-white text-xs flex-shrink-0",
                                    !isOpen && !isMobile && "font-bold md:mx-auto"
                                )}
                                style={{ backgroundColor: settings.primaryColor }}
                            >
                                {settings.storeName.charAt(0).toUpperCase()}
                            </div>
                        )}

                        {(isOpen || isMobile) && (
                            <span className="truncate font-black text-[13px] text-[#1a1c1e] uppercase tracking-wider ml-1">
                                {settings.storeName}
                            </span>
                        )}
                    </Link>

                    {/* Close button for mobile */}
                    {isMobile && setIsMobileMenuOpen && (
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="ml-auto p-2 rounded-lg hover:bg-[#e1e3e5]/50 text-[#5c5f62]"
                            aria-label={t('sidebar.close_menu')}
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                {/* Search Bar - Visible when sidebar is expanded or on mobile */}
                {(isOpen || isMobile) && (
                    <div className="px-3 pb-3">
                        <SearchInput
                            placeholder={t('common.search')}
                            className="bg-[var(--bg-app)] border-transparent hover:border-[var(--border-panel)] focus:bg-[var(--bg-panel)] focus:ring-1 transition-all py-2"
                        />
                    </div>
                )}

                {/* Search Icon - Visible when sidebar is collapsed on desktop */}
                {!isOpen && !isMobile && (
                    <div className="px-2 pb-3 flex justify-center">
                        <button
                            className="p-2 rounded-lg hover:bg-[#e1e3e5]/50 text-[#5c5f62] transition-colors"
                            title={t('common.search')}
                        >
                            {settings.logoUrl ? (
                                <img src={settings.logoUrl} alt={t('sidebar.search_alt')} className="w-5 h-5 object-contain" />
                            ) : (
                                <Search size={18} />
                            )}
                        </button>
                    </div>
                )}
            </div>

            <nav className="flex-1 min-h-0 overflow-y-auto py-3 md:py-4 px-2 space-y-1 scrollbar-thin">
                <div className="px-2 mb-2 flex items-center justify-between">
                    <p className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 transition-opacity duration-300",
                        (isOpen || isMobile) ? "opacity-100" : "opacity-0"
                    )}>
                        {t('sidebar.main_menu')}
                    </p>
                    {(isOpen || isMobile) && (
                        <div className="flex gap-0.5">
                            <button
                                onClick={() => setExpandedItems(navItems.filter(item => 'children' in item && item.children?.length).map(item => item.label))}
                                className="p-1 text-[#8c9196] hover:text-[#202223] hover:bg-black/5 rounded transition-colors"
                                title={t('common.expand_all') || "Expand All"}
                            >
                                <ChevronsDown size={14} />
                            </button>
                            <button
                                onClick={() => setExpandedItems([])}
                                className="p-1 text-[#8c9196] hover:text-[#202223] hover:bg-black/5 rounded transition-colors"
                                title={t('common.collapse_all') || "Collapse All"}
                            >
                                <ChevronsUp size={14} />
                            </button>
                        </div>
                    )}
                </div>
                {navItems.map((item) => {
                    const hasChildren = 'children' in item && item.children && item.children.length > 0;
                    const isExpanded = expandedItems.includes(item.label);

                    if (hasChildren && (isOpen || isMobile)) {
                        return (
                            <div key={item.path} className="space-y-1">
                                <button
                                    onClick={() => toggleExpand(item.label)}
                                    className={cn(
                                        "w-full flex items-center justify-between gap-3 px-3 py-2.5 md:py-2.5 rounded-xl text-[13px] font-bold transition-all duration-300 group relative text-slate-600 hover:bg-slate-50 hover:text-[#1a1c1e]"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <item.icon
                                            size={20}
                                            strokeWidth={2}
                                            className={cn(
                                                "shrink-0 transition-transform duration-200 group-hover:scale-110 text-[#8c9196]"
                                            )}
                                        />
                                        <span className="truncate">{item.label}</span>
                                    </div>
                                    <ChevronRight
                                        size={14}
                                        className={cn(
                                            "transition-transform duration-200",
                                            isExpanded && "rotate-90"
                                        )}
                                    />
                                </button>
                                {isExpanded && (
                                    <div className="ml-9 space-y-1 pr-1">
                                        {(item as any).children?.map((child: any) => (
                                            <NavLink
                                                key={child.label}
                                                to={child.path}
                                                onClick={handleNavClick}
                                                className={({ isActive }) =>
                                                    cn(
                                                        "flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                                                        isActive
                                                            ? "bg-white text-[inherit] shadow-sm ring-1 ring-black/5"
                                                            : "text-[#5c5f62] hover:bg-white/40 hover:text-[#202223]"
                                                    )
                                                }
                                                style={({ isActive }) => isActive ? { color: settings.primaryColor } : {}}
                                            >
                                                {child.label}
                                            </NavLink>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={handleNavClick}
                            className={({ isActive }) =>
                                cn(
                                    "flex items-center gap-3 px-3 py-2.5 md:py-2 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-white shadow-sm ring-1 ring-black/5"
                                        : "text-[#5c5f62] hover:bg-white/60 hover:text-[#202223]",
                                    !(isOpen || isMobile) && "justify-center"
                                )
                            }
                            style={({ isActive }) => isActive ? { color: settings.primaryColor } : {}}
                            title={!(isOpen || isMobile) ? item.label : undefined}
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon
                                        size={20}
                                        strokeWidth={isActive ? 2.5 : 2}
                                        className={cn(
                                            "shrink-0 transition-transform duration-200 group-hover:scale-110",
                                            isActive ? "text-[inherit]" : "text-[#8c9196]"
                                        )}
                                    />
                                    {(isOpen || isMobile) && <span className="truncate">{item.label}</span>}
                                    {isActive && (
                                        <div
                                            className="absolute left-0 w-1 h-5 rounded-r-full"
                                            style={{ backgroundColor: settings.primaryColor }}
                                        />
                                    )}
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="p-2 md:p-3 border-t border-[var(--border-panel)] bg-[var(--bg-app)] safe-bottom">
                {/* User Profile Mini-Card */}
                {(isOpen || isMobile) && (
                    <div className="mb-4 mx-1 p-2 bg-white/50 rounded-xl border border-black/5 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} className="w-full h-full object-cover" alt={t('sidebar.user_fallback')} />
                            ) : (
                                <User size={18} className="text-primary" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#202223] truncate">
                                {profile?.full_name || profile?.username || t('sidebar.user_fallback')}
                            </p>
                            <p className="text-[10px] text-[#8c9196] truncate capitalize">
                                {t('sidebar.admin_account')}
                            </p>
                        </div>
                    </div>
                )}

                {/* Settings Link - Moved under User */}
                <NavLink
                    to="/settings"
                    onClick={handleNavClick}
                    className={({ isActive }) =>
                        cn(
                            "flex items-center gap-3 px-3 py-2.5 md:py-2 rounded-xl text-sm font-medium transition-all duration-200 group relative mb-1",
                            isActive
                                ? "bg-white shadow-sm ring-1 ring-black/5"
                                : "text-[#5c5f62] hover:bg-white/60 hover:text-[#202223]",
                            !(isOpen || isMobile) && "justify-center"
                        )
                    }
                    style={({ isActive }) => isActive ? { color: settings.primaryColor } : {}}
                    title={t('common.settings')}
                >
                    {({ isActive }) => (
                        <>
                            <Settings
                                size={20}
                                strokeWidth={isActive ? 2.5 : 2}
                                className={cn(
                                    "shrink-0 transition-transform duration-200 group-hover:scale-110",
                                    isActive ? "text-[inherit]" : "text-[#8c9196]"
                                )}
                            />
                            {(isOpen || isMobile) && <span className="truncate">{t('common.settings')}</span>}
                            {isActive && (
                                <div
                                    className="absolute left-0 w-1 h-5 rounded-r-full"
                                    style={{ backgroundColor: settings.primaryColor }}
                                />
                            )}
                        </>
                    )}
                </NavLink>

                {/* Only show collapse button on desktop */}
                {!isMobile && (
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-white/80 text-[#5c5f62] mb-2 transition-colors border border-transparent hover:border-black/5"
                    >
                        {isOpen ? (isRtl ? <ChevronRight size={16} /> : <ChevronLeft size={16} />) : (isRtl ? <ChevronLeft size={16} /> : <ChevronRight size={16} />)}
                    </button>
                )}

                <button
                    onClick={async () => {
                        await signOut();
                        handleNavClick();
                    }}
                    className={cn(
                        "w-full flex items-center p-2.5 md:p-2 rounded-xl text-[#d82c0d] transition-all hover:bg-red-50 group",
                        (isOpen || isMobile) ? "justify-start gap-3" : "justify-center"
                    )}
                >
                    <LogOut size={20} strokeWidth={2} className="group-hover:-translate-x-1 transition-transform" />
                    {(isOpen || isMobile) && <span className="font-medium text-sm">{t('common.change_user')}</span>}
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={cn(
                    "mobile-overlay md:hidden",
                    isMobileMenuOpen && "active"
                )}
                onClick={() => setIsMobileMenuOpen?.(false)}
            />

            {/* Mobile Sidebar - Drawer style */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-[280px] bg-[var(--sidebar-bg,var(--bg-panel))] border-r border-[var(--border-panel)] flex flex-col md:hidden",
                    "drawer-left",
                    isMobileMenuOpen && "open"
                )}
            >
                {sidebarContent(true)}
            </aside>

            {/* Desktop Sidebar - Static */}
            <aside
                className={cn(
                    "hidden md:flex h-screen sticky top-0 bg-[var(--sidebar-bg,var(--bg-panel))] border-r border-[var(--border-panel)] flex-col transition-all duration-300 z-50",
                    isOpen ? "w-60" : "w-16"
                )}
            >
                {sidebarContent(false)}
            </aside>
        </>
    );
};
