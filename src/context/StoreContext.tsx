import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

// Define the shape of our settings
export interface StoreSettings {
    // General
    storeName: string;
    currency: string;
    timezone: string;
    language: string;

    // Branding
    logoUrl: string;
    coverImageUrl: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    themeMode: 'light' | 'dark' | 'system';

    // Theme Customization
    borderRadius: number;
    fontFamily: 'sans' | 'serif' | 'mono' | 'inter';
    fontColor: string;
    secondaryFontColor: string;
    buttonStyle: 'solid' | 'outline' | 'soft';
    layoutDensity: 'compact' | 'comfortable';
    sidebarBackgroundColor: string;
    headerBackgroundColor: string;
    pageBackgroundColor: string;
    panelBackgroundColor: string;
    inputBackgroundColor: string;
    borderColor: string;
    cardStyle: 'bordered' | 'elevated' | 'flat';
    navigationStyle: 'sidebar' | 'topbar' | 'compact';
    animationLevel: 'full' | 'minimal' | 'none';
    glassmorphism: boolean;
    sidebarWidth: number;
    tableStyle: 'standard' | 'zebra' | 'bordered';
    dashboardBackground: 'none' | 'grid' | 'dots' | 'mesh';
    fontSize: 'sm' | 'base' | 'lg';
    headerSticky: boolean;
    pageTransitions: boolean;
    logoAlignment: 'left' | 'center' | 'right';
    sidebarTransparency: number;

    // Order Settings
    orderPrefix: string;
    orderSuffix: string;
    startingOrderNumber: number;

    // Shipping
    freeShippingEnabled: boolean;
    freeShippingThreshold: number;
    flatRateShipping: number;
    flatRateShippingDesk: number;

    // Tax
    taxRate: number;
    taxIncluded: boolean;

    // Notifications
    orderNotifications: boolean;
    stockNotifications: boolean;
    customerNotifications: boolean;
    emailAlerts: boolean;
    enableKanban: boolean;
    wilayaShippingRates: Record<string, { home: number; desk: number; active?: boolean }>;
    allowedShippingTypes?: {
        home: boolean;
        stop: boolean;
    };
    shipping_rate_type?: 'fixed' | 'wilaya';
    fixed_shipping_rate?: number;
    fixed_shipping_rate_desk?: number;

    // Payment Settings
    paymentMethods?: {
        cashOnDelivery?: boolean;
        bankTransfer?: boolean;
        creditCard?: boolean;
        edahabia?: boolean;
        cib?: boolean;
        mobilePayment?: boolean;
        baridiMob?: boolean;
        baridiPay?: boolean;
    };
    paymentGateway?: string;
    paymentTestMode?: boolean;
    paymentApiKey?: string;
    paymentApiSecret?: string;
    paymentMerchantId?: string;
    paymentTransactionFee?: number;
    paymentMinimumAmount?: number;
    paymentAutoCapture?: boolean;
    bankDetails?: {
        bankName?: string;
        accountHolder?: string;
        accountNumber?: string;
        iban?: string;
        swift?: string;
    };
    ccpDetails?: {
        ccpNumber?: string;
        key?: string;
        rip?: string;
        accountHolder?: string;
    };
    cibDetails?: {
        bankName?: string;
        accountHolder?: string;
        cardNumber?: string;
        rib?: string;
    };
    manualCardDetails?: {
        visaMasterInfo?: string;
        edahabiaInfo?: string;
    };
    baridiMobDetails?: {
        rip?: string;
        phone?: string;
        instructions?: string;
    };
    baridiPayDetails?: {
        merchantId?: string;
        qrCodeUrl?: string;
    };

    // Payment Gateway API Keys
    chargilyApiKey?: string;
    chargilyApiSecret?: string;
    webhookUrl?: string;
    cibMerchantId?: string;
    cibApiKey?: string;
    satimMerchantId?: string;
    satimTerminalId?: string;

    // Contact Information
    supportPhone?: string;
    storePhone?: string;
    contactPhone?: string;
    contactEmail?: string;
    contactAddress?: string;
    contactWebsite?: string;
    contactFacebook?: string;
    contactInstagram?: string;
    contactWhatsapp?: string;
    contactTwitter?: string;
    contactLinkedin?: string;
    contactYoutube?: string;
    contactTiktok?: string;
    contactSnapchat?: string;
    contactPinterest?: string;

    // Online Store Pages
    homePageTitle?: string;
    homePageSubtitle?: string;
    aboutUsContent?: string;
    faqItems?: { question: string; answer: string }[];


    // Marketing & Pixels
    facebookPixelId: string;
    tiktokPixelId: string;
    googleAnalyticsId: string;
    snapchatPixelId: string;

    // Custom Button Text
    addToCartText?: string;
    orderNowText?: string;

    // Custom Messages
    welcomeMessage?: string;
    successMessage?: string;

    // Dashboard Customization
    dashboardShowQuickActions?: boolean;
    dashboardShowStats?: boolean;
    dashboardShowCharts?: boolean;
    dashboardShowRecentOrders?: boolean;
    dashboardShowRecentProducts?: boolean;
    dashboardWelcomeMessage?: string;
    dashboardShowDate?: boolean;
    dashboardShowTrendIndicators?: boolean;
    dashboardAnimateStats?: boolean;
    dashboardRecentItemsCount?: number;
    dashboardChartType?: 'area' | 'line' | 'bar';
    dashboardChartTimeRange?: string;
    dashboardQuickActionAddProduct?: boolean;
    dashboardQuickActionViewOrders?: boolean;
    dashboardQuickActionCustomers?: boolean;
    dashboardQuickActionSettings?: boolean;

    // Offer Settings
    offerEnabled?: boolean;
    offerTitle?: string;
    offerSubtitle?: string;
    offerDiscount?: string;
    offerTimerHours?: number;
    offerTimerMinutes?: number;
    offerBackgroundColor?: string;
    offerTextColor?: string;
    offerScope?: 'all' | 'specific';
    offerProductIds?: string[];
    quantityBundles?: { qty: number; label: string; discount: number }[];

    // Inventory Settings
    manageStock?: boolean;
    lowStockThreshold?: number;
    showStockOnStorefront?: boolean;

    // Blacklist Settings
    autoBlacklistEnabled?: boolean;
    blacklistThreshold?: number;

    // Domain Settings
    forceHTTPS?: boolean;
    redirectWWW?: boolean;

    // Checkout Settings
    checkoutRequireEmail: boolean;
    checkoutRequirePhone: boolean;
    checkoutRequireAddress: boolean;
    checkoutShowOrderNotes: boolean;
    checkoutShowCartDrawer: boolean;
    checkoutEnableHiring: boolean;
    checkoutFieldOrder: string[];
    deliveryIntegrations?: Record<string, {
        connected: boolean;
        credentials: Record<string, string>;
    }>;
    // Scrollbar Customization
    scrollbarWidth?: number;
    scrollbarHeight?: number;
    scrollbarThumbColor?: string;
    scrollbarTrackColor?: string;
    scrollbarBorderRadius?: number;
    // Tracking Page Settings
    trackingPageEnabled?: boolean;
    trackingShowTotal?: boolean;
    trackingShowItems?: boolean;
    trackingTitle?: string;
    trackingSubtitle?: string;
    trackingSearchMethod?: 'phone' | 'order_number' | 'both';
    trackingShowTimeline?: boolean;
    trackingShowShippingAddress?: boolean;
    trackingShowEstimatedDelivery?: boolean;
    trackingAllowSupportContact?: boolean;
    trackingSupportNumber?: string;
    trackingHideStatuses?: string[];
};

const DEFAULT_SETTINGS: StoreSettings = {
    storeName: 'Ender Online Store',
    currency: 'DZD',
    timezone: 'America/New_York',
    language: 'en',
    logoUrl: '',
    coverImageUrl: '',
    primaryColor: '#8b5cf6', // Violet 500
    secondaryColor: '#ffffff',
    accentColor: '#008060',
    themeMode: 'dark',
    borderRadius: 8,
    fontFamily: 'sans',
    fontColor: '#202223',
    secondaryFontColor: '#6d7175',
    buttonStyle: 'solid',
    layoutDensity: 'comfortable',
    sidebarBackgroundColor: '#ffffff',
    headerBackgroundColor: '#ffffff',
    pageBackgroundColor: '#f1f2f4',
    panelBackgroundColor: '#ffffff',
    inputBackgroundColor: '#ffffff',
    borderColor: '#e1e3e5',
    cardStyle: 'bordered',
    navigationStyle: 'sidebar',
    animationLevel: 'full',
    glassmorphism: true,
    sidebarWidth: 240,
    tableStyle: 'standard',
    dashboardBackground: 'mesh',
    fontSize: 'base',
    headerSticky: true,
    pageTransitions: true,
    logoAlignment: 'left',
    sidebarTransparency: 0,
    orderPrefix: 'ORD-',
    orderSuffix: '',
    startingOrderNumber: 1,
    freeShippingEnabled: true,
    freeShippingThreshold: 50,
    flatRateShipping: 5.99,
    flatRateShippingDesk: 4.99,
    taxRate: 0.08,
    taxIncluded: false,
    orderNotifications: true,
    stockNotifications: true,
    customerNotifications: false,
    emailAlerts: true,
    enableKanban: true,
    wilayaShippingRates: {},
    allowedShippingTypes: {
        home: true,
        stop: true,
    },
    shipping_rate_type: 'wilaya',
    fixed_shipping_rate: 500,
    fixed_shipping_rate_desk: 400,
    paymentMethods: {
        cashOnDelivery: true,
        bankTransfer: false,
        creditCard: false,
        edahabia: false,
        cib: false,
        mobilePayment: false,
        baridiMob: false,
        baridiPay: false,
    },
    paymentGateway: 'none',
    paymentTestMode: false,
    paymentApiKey: '',
    paymentApiSecret: '',
    paymentMerchantId: '',
    paymentTransactionFee: 0,
    paymentMinimumAmount: 0,
    paymentAutoCapture: true,
    bankDetails: {
        bankName: '',
        accountHolder: '',
        accountNumber: '',
        iban: '',
        swift: '',
    },
    ccpDetails: {
        ccpNumber: '',
        key: '',
        rip: '',
        accountHolder: '',
    },
    cibDetails: {
        bankName: '',
        accountHolder: '',
        cardNumber: '',
        rib: '',
    },
    manualCardDetails: {
        visaMasterInfo: '',
        edahabiaInfo: '',
    },
    baridiMobDetails: {
        rip: '',
        phone: '',
        instructions: '',
    },
    baridiPayDetails: {
        merchantId: '',
        qrCodeUrl: '',
    },
    chargilyApiKey: '',
    chargilyApiSecret: '',
    webhookUrl: '',
    cibMerchantId: '',
    cibApiKey: '',
    satimMerchantId: '',
    satimTerminalId: '',
    supportPhone: '',
    storePhone: '',
    facebookPixelId: '',
    tiktokPixelId: '',
    googleAnalyticsId: '',
    snapchatPixelId: '',
    addToCartText: 'Add to Cart',
    orderNowText: 'Order Now',
    // Offer Settings Defaults
    offerEnabled: true,
    offerTitle: 'Limited Offer',
    offerSubtitle: 'Ends in:',
    offerDiscount: '40% OFF',
    offerTimerHours: 15,
    offerTimerMinutes: 33,
    offerBackgroundColor: '#ef4444', // Red 500
    offerTextColor: '#ffffff',
    offerScope: 'all',
    offerProductIds: [],
    quantityBundles: [
        { qty: 1, label: 'Standard', discount: 0 },
        { qty: 2, label: 'Eco Pack (Saved 10%)', discount: 0.1 },
        { qty: 3, label: 'Family Pack (Saved 20%)', discount: 0.2 },
    ],
    // Inventory Defaults
    manageStock: true,
    lowStockThreshold: 5,
    showStockOnStorefront: true,
    // Blacklist Defaults
    autoBlacklistEnabled: false,
    blacklistThreshold: 3,
    // Domain Defaults
    forceHTTPS: true,
    redirectWWW: true,

    // Checkout Defaults
    checkoutRequireEmail: false,
    checkoutRequirePhone: true,
    checkoutRequireAddress: true,
    checkoutShowOrderNotes: true,
    checkoutShowCartDrawer: true,

    checkoutEnableHiring: false,
    checkoutFieldOrder: ['name', 'phone', 'email', 'address', 'notes'],
    deliveryIntegrations: {},
    // Scrollbar Defaults
    scrollbarWidth: 8,
    scrollbarHeight: 8,
    scrollbarThumbColor: '#babfc3',
    scrollbarTrackColor: 'transparent',
    scrollbarBorderRadius: 4,

    // Tracking Page Defaults
    trackingPageEnabled: true,
    trackingShowTotal: true,
    trackingShowItems: true,
    trackingTitle: 'Track Your Order',
    trackingSubtitle: 'Enter your phone number to see the current status of your orders.',
    trackingSearchMethod: 'phone',
    trackingShowTimeline: true,
    trackingShowShippingAddress: true,
    trackingShowEstimatedDelivery: false,
    trackingAllowSupportContact: true,
    trackingSupportNumber: '',
    trackingHideStatuses: [],
};


interface StoreContextType {
    settings: StoreSettings;
    updateSettings: (newSettings: Partial<StoreSettings>) => Promise<void>;
    loadPublicSettings: (userId: string) => Promise<void>;
    isLoading: boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch settings from Supabase
    const fetchSettings = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('store_settings')
                .select('settings')
                .eq('user_id', user.id)
                .maybeSingle();

            if (data?.settings) {
                // Merge with default settings to handle new fields
                setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
            } else if (error && error.code !== 'PGRST116') {
                console.error('Error fetching settings:', error);
            }
        } catch (err) {
            console.error('Failed to fetch settings:', err);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    // Fetch settings for a specific user (for public pages)
    const loadPublicSettings = useCallback(async (userId: string) => {
        setIsLoading(true);
        try {
            const { data } = await supabase
                .from('store_settings')
                .select('settings')
                .eq('user_id', userId)
                .maybeSingle();

            if (data?.settings) {
                setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
            }
        } catch (err) {
            console.error('Failed to load public settings:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user) {
            fetchSettings();
        } else {
            // Check local storage for guests or if offline
            const saved = localStorage.getItem('store_settings');
            if (saved) {
                try {
                    setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
                } catch (e) {
                    console.error("Failed to parse local settings", e);
                }
            }
        }
    }, [user, fetchSettings]);

    // Apply theme settings to DOM
    useEffect(() => {
        const root = document.documentElement;

        // Apply Theme Mode
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const applyMode = (m: 'light' | 'dark' | 'system') => {
            let actual: 'light' | 'dark';
            if (m === 'system') {
                actual = mediaQuery.matches ? 'dark' : 'light';
            } else {
                actual = m;
            }
            root.setAttribute('data-theme', actual);
        };
        applyMode(settings.themeMode || 'system');

        // Apply Colors
        if (settings.primaryColor) root.style.setProperty('--primary', settings.primaryColor);
        if (settings.fontColor) root.style.setProperty('--text-main', settings.fontColor);
        if (settings.secondaryFontColor) root.style.setProperty('--text-muted', settings.secondaryFontColor);
        if (settings.sidebarBackgroundColor) root.style.setProperty('--sidebar-bg', settings.sidebarBackgroundColor);
        if (settings.headerBackgroundColor) root.style.setProperty('--header-bg', settings.headerBackgroundColor);
        if (settings.pageBackgroundColor) root.style.setProperty('--bg-app', settings.pageBackgroundColor);
        if (settings.panelBackgroundColor) root.style.setProperty('--bg-panel', settings.panelBackgroundColor);
        if (settings.inputBackgroundColor) root.style.setProperty('--bg-input', settings.inputBackgroundColor);
        if (settings.borderColor) root.style.setProperty('--border-panel', settings.borderColor);

        // Apply Radius
        if (settings.borderRadius !== undefined) {
            root.style.setProperty('--radius', `${settings.borderRadius}px`);
        }

        // Apply Typography
        if (settings.fontFamily) {
            const fonts: Record<string, string> = {
                sans: '-apple-system, BlinkMacSystemFont, "San Francisco", "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
                serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
                mono: 'Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                inter: '"Inter", sans-serif',
            };
            root.style.setProperty('--font-sans', fonts[settings.fontFamily] || fonts['sans']);
        }

        // Apply Card Style
        root.setAttribute('data-card-style', settings.cardStyle || 'bordered');

        // Apply Glassmorphism
        root.setAttribute('data-glass', settings.glassmorphism ? 'enabled' : 'disabled');

        // Apply Animation Level
        root.setAttribute('data-animations', settings.animationLevel || 'full');

        // Apply Sidebar Width
        if (settings.sidebarWidth) root.style.setProperty('--sidebar-width', `${settings.sidebarWidth}px`);

        // Apply Table Style
        root.setAttribute('data-table-style', settings.tableStyle || 'standard');

        // Apply Background Pattern
        root.setAttribute('data-bg-pattern', settings.dashboardBackground || 'none');

        // Apply Font Size scale
        const fontSizes: Record<string, string> = {
            sm: '14px',
            base: '16px',
            lg: '18px'
        };
        root.style.setProperty('--base-font-size', fontSizes[settings.fontSize] || '16px');

        // Apply Header Sticky
        root.setAttribute('data-header-sticky', settings.headerSticky ? 'true' : 'false');

        // Apply Logo Alignment
        root.setAttribute('data-logo-align', settings.logoAlignment || 'left');

        // Apply Sidebar Transparency
        if (settings.sidebarTransparency !== undefined) {
            root.style.setProperty('--sidebar-transparency', `${settings.sidebarTransparency / 100}`);
        }

        // Apply Scrollbar Styles
        if (settings.scrollbarWidth !== undefined) root.style.setProperty('--sb-width', `${settings.scrollbarWidth}px`);
        if (settings.scrollbarHeight !== undefined) root.style.setProperty('--sb-height', `${settings.scrollbarHeight}px`);
        if (settings.scrollbarThumbColor) root.style.setProperty('--sb-thumb', settings.scrollbarThumbColor);
        if (settings.scrollbarTrackColor) root.style.setProperty('--sb-track', settings.scrollbarTrackColor);
        if (settings.scrollbarBorderRadius !== undefined) root.style.setProperty('--sb-radius', `${settings.scrollbarBorderRadius}px`);

    }, [settings]);

    const updateSettings = async (newSettings: Partial<StoreSettings>) => {
        setIsLoading(true);
        const next = { ...settings, ...newSettings };

        setSettings(next);
        localStorage.setItem('store_settings', JSON.stringify(next));

        if (user) {
            try {
                const { error } = await supabase
                    .from('store_settings')
                    .upsert({
                        user_id: user.id,
                        settings: next,
                        updated_at: new Date().toISOString()
                    }, { onConflict: 'user_id' });

                if (error) throw error;
            } catch (err) {
                console.error('Failed to save settings to database:', err);
            }
        }
        setIsLoading(false);
    };

    return (
        <StoreContext.Provider value={{ settings, updateSettings, loadPublicSettings, isLoading }}>
            {children}
        </StoreContext.Provider>
    );
};

export const useStore = () => {
    const context = useContext(StoreContext);
    if (context === undefined) {
        throw new Error('useStore must be used within a StoreProvider');
    }
    return context;
};
