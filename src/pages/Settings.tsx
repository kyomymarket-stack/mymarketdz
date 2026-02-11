import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Truck, Receipt, Bell, Package, Percent, Settings2, Users,
    Store, CreditCard, User, Palette, X, Check, Upload,
    UserPlus, Trash2, AlertTriangle, Loader2, HelpCircle, Info,
    ShoppingBag, ShieldCheck, Target, ExternalLink, Activity, Type, LayoutDashboard, Timer, Plus, Globe, Archive, Sparkles, Eye, Link2, Copy, Lock, RefreshCcw, ChevronRight, Search, MousePointer2, Smartphone, Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ImageUpload } from '../components/ui/ImageUpload';
import { supabase } from '../lib/supabase';

import { Modal } from '../components/ui/Modal';
import { Toggle } from '../components/ui/Toggle';
import { useToast } from '../context/ToastContext';
import { compressImage, validateImage } from '../lib/image-utils';
import { cn } from '../lib/utils';

import { ALGERIA_WILAYAS } from '../data/algeria_cities';
import type { Product } from '../types';

type SettingsTab = 'general' | 'customization' | 'dashboard' | 'checkout' | 'shipping' | 'payments' | 'taxes' | 'notifications' | 'orders' | 'customers' | 'account' | 'users' | 'marketing' | 'inventory' | 'domains';

// Helper Interface for local UI state that isn't in global store settings
interface CheckoutSettings {
    customerAccountsRequired: 'disabled' | 'optional' | 'required';
    orderConfirmationEmail: boolean;
    abandonedCartEmails: boolean;
    showOrderNotes: boolean;
    requirePhone: boolean;
    requireCompany: boolean;
    tipOption: boolean;
    giftWrapOption: boolean;
}

interface Currency {
    code: string;
    name: string;
    symbol: string;
}



interface UserProfile {
    id: string;
    username: string;
    email_mapping: string;
    role: string; // Changed from fixed union type to string to support dynamic roles
    created_at: string;
}

interface Permission {
    id: string;
    name: string;
    description: string;
    group: 'orders' | 'products' | 'customers' | 'settings' | 'finance';
}

interface Role {
    id: string;
    name: string;
    description: string;
    permissions: string[]; // List of permission IDs
    isSystem?: boolean; // System roles cannot be deleted
}

const AVAILABLE_PERMISSIONS: Permission[] = [
    { id: 'orders.read', name: 'View Orders', description: 'Can view all orders', group: 'orders' },
    { id: 'orders.manage', name: 'Manage Orders', description: 'Can create, edit, and fulfill orders', group: 'orders' },
    { id: 'products.read', name: 'View Products', description: 'Can view products inventory', group: 'products' },
    { id: 'products.manage', name: 'Manage Products', description: 'Can create and edit products', group: 'products' },
    { id: 'customers.read', name: 'View Customers', description: 'Can view customer details', group: 'customers' },
    { id: 'customers.manage', name: 'Manage Customers', description: 'Can edit customer details', group: 'customers' },
    { id: 'settings.manage', name: 'Manage Settings', description: 'Can change store settings', group: 'settings' },
    { id: 'finance.read', name: 'View Finance', description: 'Can view financial reports', group: 'finance' },
];

const DEFAULT_ROLES: Role[] = [
    { id: 'ADMIN', name: 'Admin', description: 'Full access to all features', permissions: AVAILABLE_PERMISSIONS.map(p => p.id), isSystem: true },
    { id: 'MANAGER', name: 'Manager', description: 'Can manage store operations', permissions: ['orders.read', 'orders.manage', 'products.read', 'products.manage', 'customers.read', 'customers.manage'], isSystem: true },
    { id: 'USER', name: 'Staff', description: 'Basic access', permissions: ['orders.read', 'products.read'], isSystem: true },
];

export default function Settings() {
    const { t, i18n } = useTranslation();
    const { toast } = useToast();
    const { profile, updateProfile, user } = useAuth();
    const { settings, updateSettings } = useStore();


    const tabs = [
        { id: 'general' as SettingsTab, icon: Store, label: t('settings.tabs.general') },

        { id: 'customization' as SettingsTab, icon: Type, label: 'Customization' },
        { id: 'dashboard' as SettingsTab, icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'users' as SettingsTab, icon: Users, label: t('settings.tabs.users') },
        { id: 'checkout' as SettingsTab, icon: Receipt, label: t('settings.tabs.checkout') },
        { id: 'shipping' as SettingsTab, icon: Truck, label: t('settings.tabs.shipping') },
        { id: 'payments' as SettingsTab, icon: CreditCard, label: t('settings.tabs.payments') },
        { id: 'taxes' as SettingsTab, icon: Percent, label: t('settings.tabs.taxes') },
        { id: 'notifications' as SettingsTab, icon: Bell, label: t('settings.tabs.notifications') },
        { id: 'orders' as SettingsTab, icon: Package, label: t('settings.tabs.orders') },
        { id: 'customers' as SettingsTab, icon: Users, label: t('settings.tabs.customers') },
        { id: 'inventory' as SettingsTab, icon: Archive, label: t('settings.tabs.inventory') },
        { id: 'marketing' as SettingsTab, icon: Target, label: t('settings.tabs.marketing') },
        { id: 'domains' as SettingsTab, icon: Link2, label: t('settings.tabs.domains') },
        { id: 'account' as SettingsTab, icon: User, label: t('settings.tabs.account') },
    ];

    const [activeTab, setActiveTab] = useState<SettingsTab>(() => {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab') as SettingsTab;
        return (tab && tabs.some(t => t.id === tab)) ? tab : 'general';
    });
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab') as SettingsTab;
        if (tab && tabs.some(t => t.id === tab) && tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [window.location.search]);

    // MFA States (Keep local)
    const [mfaStatus, setMfaStatus] = useState<'IDLE' | 'ENROLLING' | 'CHALLENGING' | 'VERIFYING' | 'RECOVERY_CODES'>('IDLE');
    const [qrCode, setQrCode] = useState('');
    const [mfaCode, setMfaCode] = useState('');
    const [mfaError, setMfaError] = useState('');
    const [enrollmentData, setEnrollmentData] = useState<{ id: string; totp: { qr_code: string } } | null>(null);
    const [showDisableMfaModal, setShowDisableMfaModal] = useState(false);
    const [isDisablingMfa, setIsDisablingMfa] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [allProducts, setAllProducts] = useState<Product[]>([]);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!user) return;
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .eq('user_id', user.id);

                if (error) {
                    console.error('Error fetching products:', error);
                } else {
                    setAllProducts(data || []);
                }
            } catch (err) {
                console.error('Error fetching products:', err);
            }
        };
        fetchProducts();
    }, [user]);

    // Local UI settings
    const [checkoutSettings, setCheckoutSettings] = useState<CheckoutSettings>({
        customerAccountsRequired: 'optional',
        orderConfirmationEmail: true,
        abandonedCartEmails: true,
        showOrderNotes: true,
        requirePhone: false,
        requireCompany: false,
        tipOption: false,
        giftWrapOption: true
    });

    const [localSettings, setLocalSettings] = useState(settings);

    // Immediate Theme Response Effect (Live Preview for the whole App)
    useEffect(() => {
        const root = document.documentElement;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const applyTheme = (m: string, color: string) => {
            // Apply Mode
            let actual: 'light' | 'dark';
            if (m === 'system') {
                actual = mediaQuery.matches ? 'dark' : 'light';
            } else {
                actual = m as 'light' | 'dark';
            }
            root.setAttribute('data-theme', actual);
            root.classList.remove('dark', 'light');
            root.classList.add(actual);

            // Apply Primary Color
            if (color) {
                root.style.setProperty('--primary', color);
                const hexToHue = (hex: string) => {
                    if (!hex.startsWith('#')) return 0;
                    const r = parseInt(hex.slice(1, 3), 16) / 255;
                    const g = parseInt(hex.slice(3, 5), 16) / 255;
                    const b = parseInt(hex.slice(5, 7), 16) / 255;
                    const max = Math.max(r, g, b), min = Math.min(r, g, b);
                    let h = 0;
                    if (max !== min) {
                        const d = max - min;
                        switch (max) {
                            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                            case g: h = (b - r) / d + 2; break;
                            case b: h = (r - g) / d + 4; break;
                        }
                        h /= 6;
                    }
                    return Math.round(h * 360);
                };
                root.style.setProperty('--hue-primary', hexToHue(color).toString());
            }
        };

        applyTheme(localSettings.themeMode, localSettings.primaryColor);

        // Cleanup: Revert to actual saved settings when leaving the tab or unmounting
        return () => {
            if (settings) {
                applyTheme(settings.themeMode, settings.primaryColor);
            }
        };
    }, [localSettings.themeMode, localSettings.primaryColor, settings]);
    const [pixelErrors, setPixelErrors] = useState<Record<string, string>>({});
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    // Invite Modal State
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState<string>('USER');
    const [invites, setInvites] = useState<{ id: string, email: string, role: string, status: string }[]>([]);
    const [isSendingInvite, setIsSendingInvite] = useState(false);

    // Add User Modal State
    const [showAddUserModal, setShowAddUserModal] = useState(false);
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserUsername, setNewUserUsername] = useState('');
    const [newUserRole, setNewUserRole] = useState<string>('USER');
    const [isAddingUser, setIsAddingUser] = useState(false);

    // Remove User Modal State
    const [showRemoveUserModal, setShowRemoveUserModal] = useState(false);
    const [userToRemove, setUserToRemove] = useState<UserProfile | null>(null);
    const [isRemovingUser, setIsRemovingUser] = useState(false);

    // Chargily Modal State
    const [showChargilyModal, setShowChargilyModal] = useState(false);

    // Roles & Permissions State
    const [usersSubTab, setUsersSubTab] = useState<'members' | 'roles'>('members');




    const [roles, setRoles] = useState<Role[]>(DEFAULT_ROLES);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [roleFormName, setRoleFormName] = useState('');
    const [roleFormDesc, setRoleFormDesc] = useState('');
    const [roleFormPerms, setRoleFormPerms] = useState<string[]>([]);
    // const [allProducts, setAllProducts] = useState<{ id: string, title: string }[]>([]); // Removed duplicate

    // Domain Management State
    const [customDomain, setCustomDomain] = useState('');
    const [isVerifyingDomain, setIsVerifyingDomain] = useState(false);
    const [domainStatus, setDomainStatus] = useState<'not_connected' | 'pending' | 'verified' | 'error'>('not_connected');
    const [showDNSInstructions, setShowDNSInstructions] = useState(false);

    // Domain Purchase State
    const [domainSearch, setDomainSearch] = useState('');
    const [isSearchingDomain, setIsSearchingDomain] = useState(false);
    const [searchResults, setSearchResults] = useState<{ name: string; price: string; available: boolean }[]>([]);

    const handleDomainSearch = () => {
        if (!domainSearch) return;
        setIsSearchingDomain(true);
        setSearchResults([]);

        // Mocking a professional search delay
        setTimeout(() => {
            const domainBase = domainSearch.split('.')[0].toLowerCase();
            const results = [
                { name: `${domainBase}.com`, price: '12.99', available: true },
                { name: `${domainBase}.net`, price: '10.50', available: true },
                { name: `${domainBase}.store`, price: '4.99', available: true },
                { name: `${domainBase}.org`, price: '14.00', available: false },
                { name: `${domainBase}.io`, price: '39.00', available: true },
                { name: `${domainBase}.ai`, price: '65.00', available: true },
            ];
            setSearchResults(results);
            setIsSearchingDomain(false);
        }, 1200);
    };

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast(`${label} copied to clipboard`, 'success');
    };

    // Pixel Validation patterns
    const PIXEL_PATTERNS = {
        facebook: /^\d{10,20}$/,
        tiktok: /^[a-zA-Z0-9]{10,40}$/, // Extended length for TikTok
        google: /^G-[a-zA-Z0-9]{5,25}$/,
        snapchat: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$|^[a-zA-Z0-9]{10,40}$/i
    };

    const validatePixelId = (type: keyof typeof PIXEL_PATTERNS, value: string) => {
        if (!value) return '';
        if (!PIXEL_PATTERNS[type].test(value)) {
            switch (type) {
                case 'facebook': return 'Invalid Facebook Pixel ID. It should be a 10-20 digit number.';
                case 'tiktok': return 'Invalid TikTok Pixel ID. It should be a 10-40 character alphanumeric string.';
                case 'google': return 'Invalid GA4 ID. It should start with "G-" followed by alphanumeric characters.';
                case 'snapchat': return 'Invalid Snapchat Pixel ID. It should be a UUID or 10-40 character string.';
                default: return 'Invalid ID format';
            }
        }
        return '';
    };

    const handlePixelChange = (field: string, value: string, type: keyof typeof PIXEL_PATTERNS) => {
        setLocalSettings({ ...localSettings, [field]: value });
        const error = validatePixelId(type, value);
        setPixelErrors(prev => ({ ...prev, [field]: error }));
    };

    // Pixel Verification & Testing
    const verifyPixel = async (type: 'facebook' | 'tiktok' | 'google' | 'snapchat') => {
        const idMap = {
            'facebook': localSettings.facebookPixelId,
            'tiktok': localSettings.tiktokPixelId,
            'google': localSettings.googleAnalyticsId,
            'snapchat': localSettings.snapchatPixelId
        };
        const pixelId = idMap[type];

        if (!pixelId) {
            toast('Please enter a Pixel ID first', 'error');
            return;
        }

        const formatError = validatePixelId(type, pixelId);
        if (formatError) {
            toast(`Cannot test: ${formatError}`, 'error');
            return;
        }

        toast(`Testing ${type} pixel connection...`, 'info');

        // Helper to check existence
        const checkExists = () => {
            switch (type) {
                case 'facebook': return (window as any).fbq && typeof (window as any).fbq === 'function';
                case 'tiktok': return (window as any).ttq && typeof (window as any).ttq === 'object';
                case 'google': return (window as any).gtag || (window as any).dataLayer;
                case 'snapchat': return (window as any).snaptr && typeof (window as any).snaptr === 'function';
            }
        };

        if (checkExists()) {
            toast(`${type.charAt(0).toUpperCase() + type.slice(1)} Pixel is active!`, 'success');
            return;
        }

        // If not found, try to inject temporarily for testing
        try {
            if (type === 'facebook') {
                const script = document.createElement('script');
                script.innerHTML = `
                    !function(f,b,e,v,n,t,s)
                    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                    n.queue=[];t=b.createElement(e);t.async=!0;
                    t.src=v;s=b.getElementsByTagName(e)[0];
                    s.parentNode.insertBefore(t,s)}(window, document,'script',
                    'https://connect.facebook.net/en_US/fbevents.js');
                    fbq('init', '${pixelId}');
                    fbq('track', 'PageView');
                `;
                document.body.appendChild(script);
            } else if (type === 'tiktok') {
                const script = document.createElement('script');
                script.innerHTML = `
                      !function (w, d, t) {
                      w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
                      ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],
                      ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
                      for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
                      ttq.instance=function(t){for(var e=ttq.methods[i],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},
                      ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
                      ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,
                      ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");
                      o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;
                      var a=document.getElementsByTagName("script")[0];
                      a.parentNode.insertBefore(o,a)};
                      ttq.load('${pixelId}');
                      ttq.page();
                      }(window, document, 'ttq');
                  `;
                document.body.appendChild(script);
            } else if (type === 'google') {
                const script = document.createElement('script');
                script.src = `https://www.googletagmanager.com/gtag/js?id=${pixelId}`;
                script.async = true;
                document.head.appendChild(script);
                const config = document.createElement('script');
                config.innerHTML = `
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', '${pixelId}');
                `;
                document.body.appendChild(config);
            } else if (type === 'snapchat') {
                const script = document.createElement('script');
                script.innerHTML = `
                    (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
                    {a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
                    a.queue=[];var s='script';r=t.createElement(s);r.async=!0;
                    r.src=n;var u=t.getElementsByTagName(s)[0];
                    u.parentNode.insertBefore(r,u);})(window,document,
                    'https://sc-static.net/scevent.min.js');
                    snaptr('init', '${pixelId}');
                    snaptr('track', 'PAGE_VIEW');
                `;
                document.body.appendChild(script);
            }

            // Polling for success
            let attempts = 0;
            const checkInterval = setInterval(() => {
                attempts++;
                if (checkExists()) {
                    clearInterval(checkInterval);
                    toast(`${type.charAt(0).toUpperCase() + type.slice(1)} Pixel connected successfully!`, 'success');
                } else if (attempts > 20) { // 2 seconds timeout
                    clearInterval(checkInterval);
                    toast(`Connection timed out. Check your ID or ad blocker.`, 'error');
                }
            }, 100);

        } catch (e) {
            console.error(e);
            toast('Failed to inject test pixel', 'error');
        }
    };

    // Fetch currencies
    useEffect(() => {
        const fetchCurrencies = async () => {
            const { data } = await supabase
                .from('currencies')
                .select('code, name, symbol')
                .order('name');

            if (data && data.length > 0) {
                setCurrencies(data);
            }
        };
        fetchCurrencies();


    }, []);

    useEffect(() => {
        if (activeTab === 'users') {
            const fetchUsers = async () => {
                setIsLoadingUsers(true);
                const { data: profiles, error } = await supabase.from('profiles').select('*');
                if (error) console.error("Error fetching profiles:", error);
                let allUsers: UserProfile[] = profiles as any || [];
                // If list is empty or current user not in it (due to RLS), add current user mock for visibility
                if (profile && !allUsers.find(u => u.id === profile.id)) {
                    allUsers = [...allUsers, {
                        ...profile,
                        role: 'ADMIN',
                        username: profile.username || 'Current User',
                        email_mapping: 'Current User'
                    } as any];
                }
                setUsers(allUsers);

                // Fetch invites
                const { data: invData } = await supabase.from('user_invites').select('*');
                if (invData) setInvites(invData);

                setIsLoadingUsers(false);
            };
            fetchUsers();
        }
    }, [activeTab, profile]);

    const handleInviteUser = async () => {
        if (!inviteEmail) return;
        setIsSendingInvite(true);
        try {
            // Check if user is admin (client-side check only, real secure check is RLS)
            // For now, allow simulation

            const { data, error } = await supabase.from('user_invites').insert([{
                email: inviteEmail,
                role: inviteRole,
                status: 'PENDING',
                invited_by: profile?.id
            }]).select().single();

            if (error) throw error;

            setInvites([...invites, data]);
            setShowInviteModal(false);
            setInviteEmail('');
            setInviteRole('USER');
            alert(`Invite sent to ${inviteEmail}`);
        } catch (error) {
            console.error('Error sending invite:', error);
            // Fallback for simulation if table doesn't exist
            setInvites([...invites, { id: 'sim-' + Date.now(), email: inviteEmail, role: inviteRole, status: 'PENDING' }]);
            setShowInviteModal(false);
        } finally {
            setIsSendingInvite(false);
        }
    };

    const handleAddUser = async () => {
        if (!newUserEmail || !newUserUsername) return;
        setIsAddingUser(true);
        try {
            // In a real app, this would create a new user via Supabase Auth Admin API
            // For now, we simulate by adding to profiles table
            const newUserId = `user_${Date.now()}`;
            const { data, error } = await supabase.from('profiles').insert([{
                id: newUserId,
                username: newUserUsername,
                email_mapping: newUserEmail,
                role: newUserRole,
                created_at: new Date().toISOString()
            }]).select().single();

            if (error) throw error;

            setUsers([...users, data as UserProfile]);
            setShowAddUserModal(false);
            setNewUserEmail('');
            setNewUserUsername('');
            setNewUserRole('USER');
            alert(`User ${newUserUsername} added successfully!`);
        } catch (error) {
            console.error('Error adding user:', error);
            // Fallback for simulation if table doesn't exist or RLS blocks
            const simulatedUser: UserProfile = {
                id: `sim_${Date.now()}`,
                username: newUserUsername,
                email_mapping: newUserEmail,
                role: newUserRole,
                created_at: new Date().toISOString()
            };
            setUsers([...users, simulatedUser]);
            setShowAddUserModal(false);
            setNewUserEmail('');
            setNewUserUsername('');
            setNewUserRole('USER');
        } finally {
            setIsAddingUser(false);
        }
    };

    const handleRemoveUser = async () => {
        if (!userToRemove) return;
        setIsRemovingUser(true);
        try {
            // In a real app, this would delete the user via Supabase Auth Admin API
            const { error } = await supabase.from('profiles').delete().eq('id', userToRemove.id);
            if (error) throw error;

            setUsers(users.filter(u => u.id !== userToRemove.id));
            setShowRemoveUserModal(false);
            setUserToRemove(null);
            alert(`User ${userToRemove.username} has been removed.`);
        } catch (error) {
            console.error('Error removing user:', error);
            // Fallback for simulation
            setUsers(users.filter(u => u.id !== userToRemove.id));
            setShowRemoveUserModal(false);
            setUserToRemove(null);
        } finally {
            setIsRemovingUser(false);
        }
    };

    const openRemoveUserModal = (user: UserProfile) => {
        setUserToRemove(user);
        setShowRemoveUserModal(true);
    };

    const handleCancelInvite = async (inviteId: string) => {
        try {
            await supabase.from('user_invites').delete().eq('id', inviteId);
            setInvites(invites.filter(inv => inv.id !== inviteId));
        } catch (error) {
            console.error('Error canceling invite:', error);
            // Fallback for simulation
            setInvites(invites.filter(inv => inv.id !== inviteId));
        }
    };

    const handleUpdateRole = async (userId: string, newRole: string) => {
        // In real app, only Admins can do this
        try {
            const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
            if (error) throw error;

            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
        } catch (err) {
            console.error("Failed to update role:", err);
            // Optimistic update for demo
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
        }
    };

    const handleLanguageChange = async (lng: string) => {
        i18n.changeLanguage(lng);
        try {
            await updateProfile({ preferred_language: lng });
        } catch (error) {
            console.error('Failed to update preferred language:', error);
        }
    };

    // ... MFA Functions ...
    // ... MFA Functions ...
    // Note: Simplified for UI demo, full implementation would require backend generation
    const startMfaEnrollment = async () => {
        setMfaStatus('ENROLLING');
        try {
            const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
            if (error) throw error;
            setEnrollmentData(data);
            setQrCode(data.totp.qr_code);
            setMfaStatus('VERIFYING');
        } catch (err) {
            setMfaError((err as Error).message);
            setMfaStatus('IDLE');
        }
    };

    const verifyMfaEnrollment = async () => {
        setMfaError('');
        if (!enrollmentData) {
            setMfaError('Enrollment data not found. Please restart the process.');
            return;
        }
        try {
            const { data, error } = await supabase.auth.mfa.challenge({ factorId: enrollmentData.id });
            if (error) throw error;

            const { error: verifyError } = await supabase.auth.mfa.verify({
                factorId: enrollmentData.id,
                challengeId: data.id,
                code: mfaCode
            });
            if (verifyError) throw verifyError;

            // Mock recovery codes for now
            const codes = ['RECOVERY-CODE-1', 'RECOVERY-CODE-2'];

            await updateProfile({ mfa_enabled: true, recovery_codes: codes });
            setMfaStatus('IDLE');

        } catch (err) {
            setMfaError((err as Error).message);
        }
    };

    const handleDisableMfa = async () => {
        setIsDisablingMfa(true);
        try {
            // 1. List factors to get IDs
            const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
            if (listError) throw listError;

            // 2. Unenroll all TOTP factors (assuming only one for now)
            for (const factor of factors.totp) {
                const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
                if (unenrollError) throw unenrollError;
            }

            // 3. Update profile
            await updateProfile({ mfa_enabled: false, recovery_codes: [] });
            setShowDisableMfaModal(false);
            toast("Two-factor authentication has been disabled.", "success");
        } catch (err) {
            console.error(err);
            toast("Failed to disable MFA: " + (err as Error).message, "error");
        } finally {
            setIsDisablingMfa(false);
        }
    };

    const handleSaveSettings = async () => {
        // Validation check for pixels
        const facebookErr = validatePixelId('facebook', localSettings.facebookPixelId || '');
        const tiktokErr = validatePixelId('tiktok', localSettings.tiktokPixelId || '');
        const googleErr = validatePixelId('google', localSettings.googleAnalyticsId || '');
        const snapchatErr = validatePixelId('snapchat', localSettings.snapchatPixelId || '');

        if (facebookErr || tiktokErr || googleErr || snapchatErr) {
            setPixelErrors({
                facebookPixelId: facebookErr,
                tiktokPixelId: tiktokErr,
                googleAnalyticsId: googleErr,
                snapchatPixelId: snapchatErr
            });
            toast('Please correct the pixel ID errors in the marketing tab.', 'error');
            setActiveTab('marketing');
            return;
        }

        setIsSaving(true);
        try {
            await updateSettings(localSettings);
            toast(t('settings.save_success') || 'Settings saved successfully', 'success');
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (err) {
            toast('Failed to save settings', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const SettingToggle = ({ enabled, onChange, label, description }: { enabled: boolean; onChange: (val: boolean) => void; label: string; description?: string }) => (
        <div className="flex items-center justify-between py-4 border-b border-[#e1e3e5] last:border-0">
            <div className="flex-1 pr-4">
                <p className="font-medium text-[#202223]">{label}</p>
                {description && <p className="text-sm text-[#6d7175] mt-0.5">{description}</p>}
            </div>
            <button
                onClick={() => onChange(!enabled)}
                className={cn(
                    "relative w-12 h-6 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#008060] focus:ring-offset-2",
                    enabled ? "bg-[#008060]" : "bg-[#8c9196]"
                )}
            >
                <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 shadow-sm",
                    enabled ? "left-7" : "left-1"
                )} />
            </button>
        </div>
    );

    const renderThemeBranding = () => (

        <div className="flex flex-col lg:flex-row gap-8 relative pb-20">

            {/* Left Column: Theme Controls */}

            <div className="flex-1 space-y-8 min-w-0">

                {/* 1. Hero Section & Presets - More Visual */}

                <div className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/40 border border-gray-100 overflow-hidden relative group">

                    <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-transparent to-transparent opacity-50" />

                    <div className="p-8 relative">

                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-violet-100 text-violet-600 rounded-xl">
                                    <Sparkles size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 tracking-tight leading-none mb-1.5">Design Studio</h3>
                                    <p className="text-gray-500 text-xs sm:text-sm font-medium">Choose a starting point or craft your unique style.</p>
                                </div>
                            </div>
                        </div>



                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-2 gap-4">
                            {[
                                {
                                    id: 'default',
                                    name: 'Classic Store',
                                    desc: 'Professional & Clean',
                                    color: '#008060',
                                    settings: {
                                        themeMode: 'light',
                                        glassmorphism: false,
                                        cardStyle: 'bordered',
                                        primaryColor: '#008060',
                                        dashboardBackground: 'none',
                                        borderRadius: 8,
                                        buttonStyle: 'solid',
                                        navigationStyle: 'sidebar',
                                        animationLevel: 'full'
                                    }
                                },
                                {
                                    id: 'glassy-dark',
                                    name: 'Nova Dark',
                                    desc: 'Futuristic & Sleek',
                                    color: '#8b5cf6',
                                    settings: {
                                        themeMode: 'dark',
                                        glassmorphism: true,
                                        cardStyle: 'elevated',
                                        primaryColor: '#8b5cf6',
                                        dashboardBackground: 'mesh',
                                        borderRadius: 16,
                                        buttonStyle: 'soft',
                                        navigationStyle: 'compact',
                                        animationLevel: 'full'
                                    }
                                },
                                {
                                    id: 'enterprise',
                                    name: 'Enterprise',
                                    desc: 'Dense & Functional',
                                    color: '#1e293b',
                                    settings: {
                                        themeMode: 'light',
                                        glassmorphism: false,
                                        cardStyle: 'flat',
                                        primaryColor: '#1e293b',
                                        dashboardBackground: 'grid',
                                        borderRadius: 4,
                                        buttonStyle: 'outline',
                                        navigationStyle: 'topbar',
                                        animationLevel: 'minimal'
                                    }
                                },
                                {
                                    id: 'bloom',
                                    name: 'Ocean Bloom',
                                    desc: 'Soft & Friendly',
                                    color: '#0ea5e9',
                                    settings: {
                                        themeMode: 'light',
                                        glassmorphism: true,
                                        cardStyle: 'elevated',
                                        primaryColor: '#0ea5e9',
                                        dashboardBackground: 'dots',
                                        borderRadius: 24,
                                        buttonStyle: 'soft',
                                        navigationStyle: 'sidebar',
                                        animationLevel: 'full'
                                    }
                                },
                                {
                                    id: 'nzxt',
                                    name: 'NZXT Pro',
                                    desc: 'High Contrast',
                                    color: '#8133ff',
                                    settings: {
                                        themeMode: 'dark',
                                        glassmorphism: true,
                                        cardStyle: 'elevated',
                                        primaryColor: '#8133ff',
                                        dashboardBackground: 'grid',
                                        borderRadius: 12,
                                        buttonStyle: 'solid',
                                        navigationStyle: 'compact',
                                        animationLevel: 'full',
                                        sidebarTransparency: 10,
                                        headerSticky: true
                                    }
                                },
                                {
                                    id: 'moonlight',
                                    name: 'Moonlight',
                                    desc: 'Ethereal & Calm',
                                    color: '#38bdf8',
                                    settings: {
                                        themeMode: 'dark',
                                        glassmorphism: true,
                                        cardStyle: 'flat',
                                        primaryColor: '#38bdf8',
                                        dashboardBackground: 'mesh',
                                        borderRadius: 20,
                                        buttonStyle: 'soft',
                                        navigationStyle: 'sidebar',
                                        animationLevel: 'full'
                                    }
                                }
                            ].map((preset) => (
                                <button
                                    key={preset.id}
                                    onClick={() => setLocalSettings({ ...localSettings, ...preset.settings as any })}
                                    className={cn(
                                        "group/card relative overflow-hidden rounded-2xl border transition-all text-left h-full",
                                        localSettings.primaryColor === preset.color
                                            ? "border-violet-500 bg-violet-50/40 shadow-xl shadow-violet-500/5 ring-2 ring-violet-500/20 translate-y-[-2px]"
                                            : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-lg hover:translate-y-[-2px]"
                                    )}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-white/50 group-hover/card:opacity-0 transition-opacity" />
                                    <div
                                        className="absolute inset-0 opacity-0 group-hover/card:opacity-[0.03] transition-opacity"
                                        style={{ backgroundColor: preset.color }}
                                    />
                                    <div className="relative p-4 sm:p-5 flex items-center gap-4">
                                        <div
                                            className="w-12 h-12 shrink-0 rounded-2xl shadow-lg flex items-center justify-center text-white transform group-hover/card:rotate-6 transition-transform duration-500"
                                            style={{
                                                backgroundColor: preset.color,
                                                boxShadow: `0 8px 20px -6px ${preset.color}60`
                                            }}
                                        >
                                            <Palette size={20} />
                                        </div>
                                        <div className="flex-1 min-w-0 pr-6">
                                            <h4 className="font-black text-gray-900 group-hover/card:text-violet-600 transition-colors text-sm sm:text-base truncate">{preset.name}</h4>
                                            <p className="text-[10px] sm:text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-0.5 line-clamp-1">{preset.desc}</p>
                                        </div>
                                        {localSettings.primaryColor === preset.color && (
                                            <div className="absolute top-4 right-4 bg-violet-600 text-white p-1 rounded-full shadow-lg animate-in zoom-in duration-500">
                                                <Check size={10} strokeWidth={4} />
                                            </div>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>

                    </div>

                </div>



                {/* 2. Color Palette Section */}

                <div className="space-y-4">

                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Brand Essence</h4>

                    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

                            {/* Primary Color */}

                            <div>
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-6">
                                    <div className="w-4 h-4 rounded-full bg-violet-100 flex items-center justify-center">
                                        <div className="w-1.5 h-1.5 rounded-full bg-violet-600" />
                                    </div>
                                    Primary Brand Color
                                </label>
                                <div className="space-y-6">
                                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                                        {[
                                            '#008060', '#2563EB', '#4f46e5', '#7c3aed',
                                            '#9333ea', '#c026d3', '#db2777', '#e11d48',
                                            '#ea580c', '#f59e0b', '#fbbf24', '#84cc16',
                                            '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9'
                                        ].map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => setLocalSettings({ ...localSettings, primaryColor: color })}
                                                className={cn(
                                                    "w-full aspect-square rounded-full transition-all hover:scale-125 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500",
                                                    localSettings.primaryColor === color
                                                        ? "scale-110 shadow-[0_0_15px_rgba(0,0,0,0.1)] ring-2 ring-gray-900 ring-offset-2"
                                                        : "hover:shadow-lg"
                                                )}
                                                style={{ backgroundColor: color }}
                                                title={color}
                                            />
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-4 bg-gray-50/80 p-3 rounded-2xl border border-gray-100/50">
                                        <div className="relative group">
                                            <div
                                                className="w-12 h-12 rounded-xl shadow-inner border border-white/50 cursor-pointer overflow-hidden"
                                                style={{ backgroundColor: localSettings.primaryColor || '#4f46e5' }}
                                            >
                                                <input
                                                    type="color"
                                                    value={localSettings.primaryColor || '#4f46e5'}
                                                    onChange={(e) => setLocalSettings({ ...localSettings, primaryColor: e.target.value })}
                                                    className="absolute inset-0 opacity-0 cursor-pointer scale-150"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Custom Hex</p>
                                            <Input
                                                value={localSettings.primaryColor}
                                                onChange={(e) => setLocalSettings({ ...localSettings, primaryColor: e.target.value })}
                                                className="h-8 border-none bg-transparent p-0 font-mono text-sm focus-visible:ring-0"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>



                            {/* Mode Toggle */}

                            <div>
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-6">
                                    <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    </div>
                                    Appearance Mode
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 bg-gray-100/50 p-1.5 rounded-2xl relative gap-1">
                                    {(['light', 'dark', 'system'] as const).map((m) => (
                                        <button
                                            key={m}
                                            onClick={() => setLocalSettings({ ...localSettings, themeMode: m })}
                                            className={cn(
                                                "py-2.5 rounded-xl transition-all capitalize z-10 flex items-center justify-center gap-2",
                                                (localSettings.themeMode || 'light') === m
                                                    ? "bg-white text-violet-600 shadow-sm font-black"
                                                    : "text-gray-500 hover:text-gray-900 font-bold"
                                            )}
                                        >
                                            {m === 'light' && <Eye size={14} className={cn((localSettings.themeMode || 'light') === m ? "text-violet-600" : "text-gray-400")} />}
                                            {m === 'dark' && <Timer size={14} className={cn((localSettings.themeMode || 'light') === m ? "text-violet-600" : "text-gray-400")} />}
                                            {m === 'system' && <RefreshCcw size={14} className={cn((localSettings.themeMode || 'light') === m ? "text-violet-600" : "text-gray-400")} />}
                                            <span className="text-[11px] whitespace-nowrap">{m}</span>
                                        </button>
                                    ))}
                                </div>



                                <div className="mt-6 pt-6 border-t border-gray-100/50">
                                    <Toggle
                                        enabled={localSettings.glassmorphism}
                                        onChange={(val) => setLocalSettings({ ...localSettings, glassmorphism: val })}
                                        label={t('settings.theme.glassmorphism')}
                                        description="Modern blur effects"
                                    />
                                </div>

                            </div>

                        </div>

                    </div>

                </div>



                {/* 3. Typography & Shape */}

                <div className="space-y-4">

                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Look & Feel</h4>

                    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 w-full">

                            {/* Font Family */}

                            <div className="flex flex-col space-y-4 min-w-0">
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-900 px-1">
                                    <Type size={16} className="text-violet-500" />
                                    Typography
                                </label>
                                <div className="grid grid-cols-1 gap-2.5">
                                    {[
                                        { id: 'inter', name: 'Inter', desc: 'Modern & Precise', style: { fontFamily: '"Inter", sans-serif' } },
                                        { id: 'sans', name: 'System', desc: 'Fast & Familiar', style: { fontFamily: 'sans-serif' } },
                                        { id: 'serif', name: 'Libre', desc: 'Classic & Elegant', style: { fontFamily: 'serif' } },
                                        { id: 'mono', name: 'JetBrains', desc: 'Clean & Technical', style: { fontFamily: 'monospace' } },
                                    ].map((font) => (
                                        <button
                                            key={font.id}
                                            onClick={() => setLocalSettings({ ...localSettings, fontFamily: font.id as 'sans' | 'serif' | 'mono' | 'inter' })}
                                            className={cn(
                                                "w-full px-4 py-3 border rounded-2xl text-sm transition-all text-left flex items-center justify-between group relative overflow-hidden",
                                                localSettings.fontFamily === font.id
                                                    ? "border-violet-500 bg-violet-50/50 ring-1 ring-violet-500/20 shadow-sm"
                                                    : "border-gray-100 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                                            )}
                                        >
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-black text-gray-900" style={font.style}>{font.name}</span>
                                                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">{font.desc}</span>
                                            </div>
                                            {localSettings.fontFamily === font.id && (
                                                <div className="w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center shadow-md">
                                                    <Check size={12} strokeWidth={3} />
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>



                            {/* Radius & Shape */}

                            <div className="flex flex-col space-y-8 min-w-0">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center px-1">
                                        <label className="flex items-center gap-2 text-sm font-bold text-gray-900">
                                            <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                            Corner Radius
                                        </label>
                                        <span className="text-[10px] font-black bg-violet-100 text-violet-600 px-2 py-1 rounded-lg uppercase tracking-wider">{localSettings.borderRadius}px</span>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100/50">
                                        <div className="relative flex items-center h-10">
                                            <input
                                                type="range"
                                                min="0"
                                                max="24"
                                                step="2"
                                                value={localSettings.borderRadius || 8}
                                                onChange={(e) => setLocalSettings({ ...localSettings, borderRadius: parseInt(e.target.value) })}
                                                className="w-full h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-violet-600"
                                            />
                                        </div>
                                        <div className="flex justify-between text-[10px] text-gray-400 font-black uppercase tracking-[0.1em] mt-2">
                                            <span>Sharp</span>
                                            <span>Round</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-900 px-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                        Button Style
                                    </label>
                                    <div className="grid grid-cols-3 gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100/50">
                                        {['solid', 'soft', 'outline'].map((style) => (
                                            <button
                                                key={style}
                                                onClick={() => setLocalSettings({ ...localSettings, buttonStyle: style as 'solid' | 'soft' | 'outline' })}
                                                className={cn(
                                                    "py-3 rounded-xl text-xs font-black capitalize transition-all",
                                                    localSettings.buttonStyle === style
                                                        ? "bg-white text-violet-600 shadow-sm ring-1 ring-violet-500/10"
                                                        : "text-gray-500 hover:text-gray-900"
                                                )}
                                            >
                                                {style}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>



                            {/* Background Pattern */}

                            <div className="flex flex-col space-y-4 min-w-0">

                                <label className="block text-sm font-bold text-gray-900 px-1">Background Mood</label>

                                <div className="grid grid-cols-2 gap-3 px-1">

                                    {[

                                        { id: 'none', label: 'Clean' },

                                        { id: 'dots', label: 'Dots' },

                                        { id: 'grid', label: 'Tech Grid' },

                                        { id: 'mesh', label: 'Aurora' },

                                    ].map((bg) => (

                                        <button

                                            key={bg.id}

                                            onClick={() => setLocalSettings({ ...localSettings, dashboardBackground: bg.id as 'none' | 'mesh' | 'grid' | 'dots' })}

                                            className={cn(

                                                "aspect-[4/3] rounded-xl border transition-all flex items-center justify-center text-xs font-medium relative overflow-hidden group",

                                                localSettings.dashboardBackground === bg.id

                                                    ? "border-violet-500 bg-violet-50/50 text-violet-700"

                                                    : "border-gray-100 hover:border-gray-300 bg-white"

                                            )}

                                        >

                                            <div className="absolute inset-0 opacity-20" style={{

                                                backgroundImage: bg.id === 'grid' ? 'radial-gradient(#000 0.5px, transparent 0.5px)' : bg.id === 'dots' ? 'radial-gradient(#000 1px, transparent 1px)' : 'none',

                                                backgroundSize: '10px 10px'

                                            }} />

                                            <span className="relative z-10">{bg.label}</span>

                                        </button>

                                    ))}

                                </div>

                            </div>

                        </div>

                    </div>

                </div>



                {/* 4. Advanced Section (Collapsible-ish) */}

                <div className="space-y-4">

                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Advanced Config</h4>

                    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            <SettingToggle

                                enabled={localSettings.headerSticky}

                                onChange={(val) => setLocalSettings({ ...localSettings, headerSticky: val })}

                                label={t('settings.theme.header_sticky')}

                            />

                            <SettingToggle

                                enabled={localSettings.pageTransitions}

                                onChange={(val) => setLocalSettings({ ...localSettings, pageTransitions: val })}

                                label={t('settings.theme.page_transitions')}

                            />

                            <div className="md:col-span-2 pt-4 border-t border-gray-100">

                                <label className="block text-sm font-bold text-gray-900 mb-3">Custom Sidebar Width</label>

                                <input

                                    type="range"

                                    min="200"

                                    max="320"

                                    step="10"

                                    value={localSettings.sidebarWidth || 240}

                                    onChange={(e) => setLocalSettings({ ...localSettings, sidebarWidth: parseInt(e.target.value) })}

                                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-gray-900"

                                />

                            </div>

                        </div>

                    </div>

                </div>

            </div>



            {/* Right Column: Sticky Live Preview */}

            <div className="lg:w-[400px] xl:w-[480px] shrink-0">

                <div
                    className="sticky top-4 transition-all duration-300 z-30"
                >

                    <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-black/5 border border-gray-200 overflow-hidden">

                        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">

                            <h3 className="font-black text-gray-900 text-sm uppercase tracking-wider flex items-center gap-2">

                                <Eye size={16} /> {t('settings.theme.live_preview')}

                            </h3>

                            <div className="flex items-center gap-1.5">

                                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />

                                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />

                                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />

                            </div>

                        </div>



                        {/* The Preview Window */}

                        <div

                            className="h-[600px] overflow-hidden relative transition-all duration-500"

                            style={{

                                backgroundColor: localSettings.pageBackgroundColor || (localSettings.themeMode === 'dark' ? '#0b0c0d' : '#f8f9fa'),

                                fontFamily: localSettings.fontFamily === 'serif' ? 'serif' : localSettings.fontFamily === 'mono' ? 'monospace' : '"Inter", sans-serif',

                                color: localSettings.fontColor

                            }}

                        >

                            {/* App Shell Simulation */}

                            <div className="flex h-full">

                                {/* Simulated Sidebar */}

                                <div
                                    className="hidden md:flex flex-col border-r transition-all duration-300 relative z-20"
                                    style={{
                                        width: '72px',
                                        backgroundColor: localSettings.sidebarBackgroundColor || (localSettings.themeMode === 'dark' ? '#0f1115' : '#fff'),
                                        borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#1f2937' : '#f3f4f6'),
                                        backdropFilter: localSettings.glassmorphism ? 'blur(16px)' : 'none',
                                    }}
                                >
                                    <div className="h-16 flex items-center justify-center mb-4">
                                        <div
                                            className="w-10 h-10 flex items-center justify-center text-white font-black shadow-xl animate-in zoom-in duration-500"
                                            style={{
                                                backgroundColor: localSettings.primaryColor,
                                                borderRadius: `${Math.min(localSettings.borderRadius, 14)}px`,
                                                boxShadow: `0 8px 20px -4px ${localSettings.primaryColor}60`
                                            }}
                                        >
                                            S
                                        </div>
                                    </div>
                                    <div className="flex-1 px-3 space-y-4">
                                        {[LayoutDashboard, ShoppingBag, Users, Package, Target, Settings2].map((Icon, i) => (
                                            <div
                                                key={i}
                                                className={cn(
                                                    "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300",
                                                    i === 0 ? "bg-violet-500/10 text-violet-500" : "text-gray-400 hover:bg-gray-100"
                                                )}
                                                style={{ borderRadius: `${Math.min(localSettings.borderRadius, 12)}px` }}
                                            >
                                                <Icon size={18} strokeWidth={i === 0 ? 3 : 2} />
                                            </div>
                                        ))}
                                    </div>
                                </div>



                                {/* Main Content Area */}

                                <div className="flex-1 flex flex-col min-w-0 relative">

                                    {/* Background Pattern */}

                                    {localSettings.dashboardBackground !== 'none' && (

                                        <div className="absolute inset-0 pointer-events-none opacity-30 z-0"

                                            style={{

                                                backgroundImage: localSettings.dashboardBackground === 'grid'
                                                    ? 'radial-gradient(#000 0.5px, transparent 0.5px)'
                                                    : localSettings.dashboardBackground === 'dots'
                                                        ? 'radial-gradient(#000 1px, transparent 1px)'
                                                        : localSettings.dashboardBackground === 'mesh'
                                                            ? 'radial-gradient(at top left, #8b5cf6 20%, transparent 50%), radial-gradient(at bottom right, #008060 10%, transparent 50%)'
                                                            : 'none',

                                                backgroundSize: localSettings.dashboardBackground === 'mesh' ? '100% 100%' : '20px 20px'

                                            }}

                                        />

                                    )}



                                    {/* Header */}

                                    <div

                                        className={cn(

                                            "h-16 border-b flex items-center justify-between px-6 transition-all z-10",

                                            localSettings.headerSticky ? "sticky top-0 shadow-sm" : ""

                                        )}

                                        style={{

                                            backgroundColor: localSettings.glassmorphism
                                                ? (localSettings.themeMode === 'dark' ? 'rgba(20, 21, 22, 0.7)' : 'rgba(255, 255, 255, 0.7)')
                                                : (localSettings.headerBackgroundColor || (localSettings.themeMode === 'dark' ? '#141516' : '#fff')),

                                            borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#333' : '#e5e7eb'),

                                            backdropFilter: localSettings.glassmorphism ? 'blur(12px)' : 'none'

                                        }}

                                    >

                                        <div className="h-4 w-32 bg-gray-200/50 rounded-full" />

                                        <div className="h-8 w-8 rounded-full bg-gray-200/50" />

                                    </div>



                                    {/* Body */}

                                    <div className="flex-1 p-6 space-y-6 overflow-hidden z-10 relative">
                                        {/* Header Simulation */}
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="space-y-1.5">
                                                <div className="h-5 w-32 bg-gray-900/10 rounded-lg animate-pulse" />
                                                <div className="h-3 w-24 bg-gray-900/5 rounded-md" />
                                            </div>
                                            <button
                                                className={cn(
                                                    "px-4 py-2 text-[10px] font-black uppercase tracking-wider transition-all shadow-lg active:scale-95",
                                                    localSettings.buttonStyle === 'solid' ? "text-white" : ""
                                                )}
                                                style={{
                                                    backgroundColor: localSettings.buttonStyle === 'outline' ? 'transparent' : (localSettings.buttonStyle === 'soft' ? `${localSettings.primaryColor}20` : localSettings.primaryColor),
                                                    borderColor: localSettings.primaryColor,
                                                    borderWidth: localSettings.buttonStyle === 'outline' ? '1px' : '0px',
                                                    color: localSettings.buttonStyle === 'solid' ? '#fff' : localSettings.primaryColor,
                                                    borderRadius: `${Math.min(localSettings.borderRadius, 14)}px`,
                                                    boxShadow: localSettings.buttonStyle === 'solid' ? `0 8px 16px -4px ${localSettings.primaryColor}40` : 'none'
                                                }}
                                            >
                                                Main Action
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            {[1, 2].map(i => (
                                                <div
                                                    key={i}
                                                    className={cn(
                                                        "p-4 space-y-3 border transition-all duration-300",
                                                        localSettings.cardStyle === 'elevated' ? "shadow-xl shadow-black/[0.03] hover:shadow-2xl hover:-translate-y-1" : "shadow-sm",
                                                        localSettings.cardStyle === 'flat' ? "border-transparent bg-gray-50/50" : "bg-white"
                                                    )}
                                                    style={{
                                                        backgroundColor: localSettings.panelBackgroundColor || (localSettings.themeMode === 'dark' ? '#1a1b1e' : '#fff'),
                                                        borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#2f3136' : '#f3f4f6'),
                                                        borderRadius: `${localSettings.borderRadius}px`,
                                                        backdropFilter: localSettings.glassmorphism ? 'blur(16px)' : 'none',
                                                    }}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="h-8 w-8 rounded-xl bg-violet-100/50 flex items-center justify-center text-violet-600">
                                                            {i === 1 ? <Activity size={16} /> : <Timer size={16} />}
                                                        </div>
                                                        <div className="h-1.5 w-10 bg-gray-100 rounded-full" />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <div className="h-6 w-16 bg-gray-900/10 rounded-md" />
                                                        <div className="h-3 w-20 bg-gray-900/5 rounded-md" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div
                                            className={cn(
                                                "border transition-all overflow-hidden",
                                                localSettings.cardStyle === 'elevated' ? "shadow-xl shadow-black/[0.03]" : "shadow-sm",
                                                localSettings.cardStyle === 'flat' ? "border-transparent bg-gray-50/50" : "bg-white"
                                            )}
                                            style={{
                                                backgroundColor: localSettings.panelBackgroundColor || (localSettings.themeMode === 'dark' ? '#1a1b1e' : '#fff'),
                                                borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#2f3136' : '#f3f4f6'),
                                                borderRadius: `${localSettings.borderRadius}px`
                                            }}
                                        >
                                            <div className="p-4 border-b border-gray-100/50 flex items-center justify-between bg-gray-50/10">
                                                <div className="h-4 w-28 bg-gray-900/10 rounded-md" />
                                                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                            </div>
                                            <div className="divide-y divide-gray-100/50">
                                                {[1, 2, 3].map(row => (
                                                    <div key={row} className="p-4 flex justify-between items-center hover:bg-gray-50/10 transition-colors">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-gray-100/80 border-2 border-white shadow-sm" />
                                                            <div className="space-y-1.5">
                                                                <div className="h-3 w-24 bg-gray-900/10 rounded" />
                                                                <div className="h-2 w-16 bg-gray-900/5 rounded" />
                                                            </div>
                                                        </div>
                                                        <div className="h-3 w-10 bg-emerald-500/10 text-emerald-600 rounded flex items-center justify-center font-bold text-[8px]" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div >

                    <div className="mt-4 text-center">

                        <p className="text-xs text-gray-400 font-medium max-w-xs mx-auto">

                            Changes are applied immediately. Don't forget to save your masterpiece.

                        </p>

                    </div>

                </div >

            </div >

        </div >

    );

    // --- Render Sections ---

    const renderGeneralSettings = () => (
        <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                        <h3 className="text-base font-semibold text-[#202223] mb-4">{t('settings.store.identity')}</h3>
                        <div className="space-y-4">
                            <Input
                                label={t('settings.store.name')}
                                value={localSettings.storeName}
                                onChange={(e) => setLocalSettings({ ...localSettings, storeName: e.target.value })}
                                helpText={t('settings.store.name_help')}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    label="Store Phone"
                                    value={localSettings.storePhone || ''}
                                    onChange={(e) => setLocalSettings({ ...localSettings, storePhone: e.target.value })}
                                    placeholder="05XX XX XX XX"
                                />
                                <Input
                                    label="Support Phone"
                                    value={localSettings.supportPhone || ''}
                                    onChange={(e) => setLocalSettings({ ...localSettings, supportPhone: e.target.value })}
                                    placeholder="06XX XX XX XX"
                                />
                            </div>

                            {/* Logo Upload */}
                            <div className="space-y-4">
                                <ImageUpload
                                    label={t('settings.store.logo')}
                                    value={localSettings.logoUrl}
                                    onChange={(url) => setLocalSettings({ ...localSettings, logoUrl: url })}
                                    onRemove={() => setLocalSettings({ ...localSettings, logoUrl: '' })}
                                    bucket="store-assets"
                                    pathPrefix="logo"
                                    aspectRatio="square"
                                    className="w-full max-w-sm"
                                />

                                {/* URL fallback input */}
                                <div className="flex items-center gap-2 max-w-sm">
                                    <span className="text-xs text-[#6d7175] whitespace-nowrap">{t('settings.store.or_paste_url')}</span>
                                    <input
                                        type="text"
                                        value={localSettings.logoUrl?.startsWith('data:') ? '' : (localSettings.logoUrl || '')}
                                        onChange={(e) => setLocalSettings({ ...localSettings, logoUrl: e.target.value })}
                                        placeholder="https://example.com/logo.png"
                                        className="flex-1 text-xs border border-[#babfc3] rounded px-2 py-1 focus:outline-none focus:border-[#008060]"
                                    />
                                </div>

                                {/* Help Section */}
                                <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-lg max-w-sm">
                                    <details className="group">
                                        <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-medium text-blue-900 hover:text-blue-700 transition-colors">
                                            <span className="flex items-center gap-2">
                                                <Info className="w-4 h-4" />
                                                How to change your logo
                                            </span>
                                            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </summary>
                                        <div className="mt-3 space-y-3 text-sm text-blue-800">
                                            <p className="font-semibold">Best practices for your logo:</p>
                                            <ul className="list-disc pl-5 space-y-1">
                                                <li>Use a transparent PNG for the best look</li>
                                                <li>Square images (1:1 ratio) work best</li>
                                                <li>Recommended size: 512x512 pixels</li>
                                                <li>Keep the file size under 2MB</li>
                                            </ul>
                                            <p className="text-xs mt-2">
                                                The logo will be displayed in the sidebar, checkout page, and email notifications.
                                            </p>
                                        </div>
                                    </details>
                                </div>
                            </div>

                            {/* Cover/Background Upload */}
                            <div className="space-y-4">
                                <ImageUpload
                                    label={t('settings.store.cover_image')}
                                    value={localSettings.coverImageUrl}
                                    onChange={(url) => setLocalSettings({ ...localSettings, coverImageUrl: url })}
                                    onRemove={() => setLocalSettings({ ...localSettings, coverImageUrl: '' })}
                                    bucket="store-assets"
                                    pathPrefix="cover"
                                    aspectRatio="video"
                                    className="w-full max-w-sm"
                                />

                                {/* URL fallback input */}
                                <div className="flex items-center gap-2 max-w-sm">
                                    <span className="text-xs text-[#6d7175] whitespace-nowrap">{t('settings.store.or_paste_url')}</span>
                                    <input
                                        type="text"
                                        value={localSettings.coverImageUrl?.startsWith('data:') ? '' : (localSettings.coverImageUrl || '')}
                                        onChange={(e) => setLocalSettings({ ...localSettings, coverImageUrl: e.target.value })}
                                        placeholder="https://example.com/cover.jpg"
                                        className="flex-1 text-xs border border-[#babfc3] rounded px-2 py-1 focus:outline-none focus:border-[#008060]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                        <h3 className="text-base font-semibold text-[#202223] mb-4">{t('settings.store.currency')}</h3>
                        <p className="text-sm text-[#6d7175] mb-4">
                            {t('settings.store.currency_desc')}
                        </p>
                        <select
                            value={localSettings.currency}
                            onChange={(e) => setLocalSettings({ ...localSettings, currency: e.target.value })}
                            className="w-full bg-white border border-[#babfc3] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all"
                        >
                            {currencies.length > 0 ? (
                                currencies.map((c) => (
                                    <option key={c.code} value={c.code}>
                                        {c.code} - {c.name}
                                    </option>
                                ))
                            ) : (
                                <>
                                    <option value="DZD">DZD - Algerian Dinar</option>
                                    <option value="USD">USD - United States Dollar</option>
                                    <option value="EUR">EUR - Euro</option>
                                    <option value="GBP">GBP - British Pound</option>
                                </>
                            )}
                        </select>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                        <h3 className="text-base font-semibold text-[#202223] mb-4 flex items-center gap-2">
                            <Globe className="w-5 h-5 text-[#008060]" />
                            {t('settings.store.language')}
                        </h3>
                        <p className="text-sm text-[#6d7175] mb-6">
                            Set the default language for your store's admin panel and customer-facing pages.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {[
                                { id: 'en', name: 'English', native: 'English' },
                                { id: 'fr', name: 'French', native: 'Français' },
                                { id: 'ar', name: 'Arabic', native: 'العربية' }
                            ].map((lng) => (
                                <button
                                    key={lng.id}
                                    onClick={() => handleLanguageChange(lng.id)}
                                    className={cn(
                                        "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all hover:border-[#008060] hover:bg-[#f6f6f7]",
                                        i18n.language === lng.id
                                            ? "border-[#008060] bg-[#f0f9f6] ring-1 ring-[#008060]"
                                            : "border-[#e1e3e5] bg-white"
                                    )}
                                >
                                    <span className="text-sm font-bold text-[#202223]">{lng.native}</span>
                                    <span className="text-[10px] text-[#6d7175] uppercase mt-1">{lng.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                        <h3 className="text-base font-semibold text-[#202223] mb-4">{t('settings.store.features')}</h3>
                        <Toggle
                            enabled={localSettings.enableKanban}
                            onChange={(val) => setLocalSettings({ ...localSettings, enableKanban: val })}
                            label={t('settings.store.enable_kanban')}
                            description={t('settings.store.enable_kanban_desc')}
                        />
                    </div>
                </div>
            </div>


        </div>
    );

    const renderOrderSettings = () => (
        <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                <h3 className="text-base font-semibold text-[#202223] mb-4">Order ID format</h3>
                <p className="text-sm text-[#6d7175] mb-4">
                    Your order IDs appear on orders, notifications, and in your store's URL.
                </p>
                <div className="grid md:grid-cols-3 gap-3 items-end">
                    <Input
                        label="Prefix"
                        value={localSettings.orderPrefix}
                        onChange={(e) => setLocalSettings({ ...localSettings, orderPrefix: e.target.value })}
                        placeholder="#"
                    />
                    <Input
                        label="Starting Number"
                        type="number"
                        value={localSettings.startingOrderNumber.toString()}
                        onChange={(e) => setLocalSettings({ ...localSettings, startingOrderNumber: parseInt(e.target.value) || 1000 })}
                    />
                    <Input
                        label="Suffix"
                        value={localSettings.orderSuffix}
                        onChange={(e) => setLocalSettings({ ...localSettings, orderSuffix: e.target.value })}
                        placeholder=""
                    />
                </div>
                <div className="mt-4 text-sm text-[#6d7175]">
                    Your orders will appear as <span className="font-semibold text-[#202223]">{localSettings.orderPrefix}{localSettings.startingOrderNumber}{localSettings.orderSuffix}</span>, <span className="font-semibold text-[#202223]">{localSettings.orderPrefix}{localSettings.startingOrderNumber + 1}{localSettings.orderSuffix}</span>, etc.
                </div>
            </div>
        </div>
    );

    const renderCustomerSettings = () => (
        <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                <h3 className="text-base font-semibold text-[#202223] mb-4">{t('settings.customers.blacklist_title')}</h3>
                <p className="text-sm text-[#6d7175] mb-4">
                    {t('settings.customers.blacklist_desc')}
                </p>
                <div className="space-y-4">
                    <Toggle
                        enabled={localSettings.autoBlacklistEnabled ?? false}
                        onChange={(val) => setLocalSettings({ ...localSettings, autoBlacklistEnabled: val })}
                        label={t('settings.orders.enable_blacklist')}
                        description={t('settings.orders.enable_blacklist_desc')}
                    />

                    {(localSettings.autoBlacklistEnabled) && (
                        <Input
                            label={t('settings.orders.blacklist_threshold')}
                            type="number"
                            value={(localSettings.blacklistThreshold ?? 3).toString()}
                            onChange={e => setLocalSettings({ ...localSettings, blacklistThreshold: parseInt(e.target.value) || 1 })}
                            helpText={t('settings.orders.blacklist_threshold_help')}
                            placeholder="e.g. 3"
                        />
                    )}
                </div>
            </div>
        </div>
    );

    const renderShippingSettings = () => (
        <div className="space-y-4 md:space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-1">Allowed Delivery Types</h3>
                <p className="text-sm text-[#6d7175] mb-6">Control which delivery options are available to customers.</p>
                <div className="space-y-4">
                    <Toggle
                        enabled={localSettings.allowedShippingTypes?.home ?? true}
                        onChange={(val) => setLocalSettings({
                            ...localSettings,
                            allowedShippingTypes: {
                                home: val,
                                stop: localSettings.allowedShippingTypes?.stop ?? true
                            }
                        })}
                        label="Home Delivery"
                        description="Allow customers to choose home delivery."
                    />
                    <Toggle
                        enabled={localSettings.allowedShippingTypes?.stop ?? true}
                        onChange={(val) => setLocalSettings({
                            ...localSettings,
                            allowedShippingTypes: {
                                home: localSettings.allowedShippingTypes?.home ?? true,
                                stop: val
                            }
                        })}
                        label="Stop Desk (Bureau)"
                        description="Allow customers to choose pickup from a Stop Desk."
                    />
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-1">Global Rates</h3>
                <p className="text-sm text-[#6d7175] mb-6">Standard shipping costs applied to all provinces unless overridden below.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <Toggle
                            enabled={localSettings.freeShippingEnabled ?? true}
                            onChange={(val) => setLocalSettings({ ...localSettings, freeShippingEnabled: val })}
                            label="Enable Free Shipping Threshold"
                            description="Automatically offer free shipping when the order total exceeds a certain amount."
                        />

                        {(localSettings.freeShippingEnabled ?? true) && (
                            <Input
                                label="Free Shipping Threshold"
                                type="number"
                                value={localSettings.freeShippingThreshold.toString()}
                                onChange={e => setLocalSettings({ ...localSettings, freeShippingThreshold: parseFloat(e.target.value) || 0 })}
                                helpText="Cart value required for free shipping."
                                placeholder="e.g. 5000"
                            />
                        )}
                    </div>
                    <div className="space-y-4">
                        <Input
                            label={`Standard Flat Rate (Home) (${settings.currency})`}
                            type="number"
                            value={localSettings.flatRateShipping.toString()}
                            onChange={e => setLocalSettings({ ...localSettings, flatRateShipping: parseFloat(e.target.value) || 0 })}
                            helpText="Default home shipping cost if no threshold met."
                            placeholder="e.g. 600"
                        />
                        <Input
                            label={`Standard Flat Rate (Desk) (${settings.currency})`}
                            type="number"
                            value={(localSettings.flatRateShippingDesk ?? localSettings.flatRateShipping).toString()}
                            onChange={e => setLocalSettings({ ...localSettings, flatRateShippingDesk: parseFloat(e.target.value) || 0 })}
                            helpText="Default desk shipping cost if no threshold met."
                            placeholder="e.g. 400"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-6 border-b border-[#e1e3e5]">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h3 className="text-base font-semibold text-[#202223]">Wilaya-Specific Rates</h3>
                            <p className="text-sm text-[#6d7175]">Customize the delivery cost for each province (Home & Desk).</p>
                        </div>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                                const defaultRates: Record<string, { home: number; desk: number }> = {};
                                ALGERIA_WILAYAS.forEach(w => {
                                    defaultRates[w.name] = {
                                        home: localSettings.flatRateShipping,
                                        desk: localSettings.flatRateShipping
                                    };
                                });
                                setLocalSettings({ ...localSettings, wilayaShippingRates: defaultRates });
                            }}
                        >
                            Reset to Default
                        </Button>
                    </div>
                </div>
                <div className="max-h-[500px] overflow-y-auto divide-y divide-[#e1e3e5]">
                    {ALGERIA_WILAYAS.map(w => {
                        const rate = localSettings.wilayaShippingRates?.[w.name] || {
                            home: localSettings.flatRateShipping,
                            desk: localSettings.flatRateShipping
                        };

                        // Handle legacy data structure if it exists (where it was just a number)
                        const homeRate = typeof rate === 'number' ? rate : rate.home;
                        const deskRate = typeof rate === 'number' ? rate : rate.desk;

                        return (
                            <div key={w.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-500">
                                        {w.id.padStart(2, '0')}
                                    </div>
                                    <div>
                                        <p className="font-medium text-[#202223]">{w.name}</p>
                                        <p className="text-xs text-[#6d7175]">{w.ar_name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col items-end gap-1">
                                        <label className="text-[10px] uppercase font-bold text-gray-400">Home</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                className="w-20 px-2 py-1 border border-[#babfc3] rounded text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#008060]"
                                                value={homeRate}
                                                onChange={(e) => {
                                                    const newRates = { ...localSettings.wilayaShippingRates };
                                                    const current = newRates[w.name] || { home: localSettings.flatRateShipping, desk: localSettings.flatRateShipping };
                                                    // Ensure current is an object if it was legacy number
                                                    const safeCurrent = typeof current === 'number' ? { home: current, desk: current } : current;

                                                    newRates[w.name] = {
                                                        ...safeCurrent,
                                                        home: parseFloat(e.target.value) || 0
                                                    };
                                                    setLocalSettings({ ...localSettings, wilayaShippingRates: newRates });
                                                }}
                                            />
                                            <span className="text-xs font-bold text-gray-400">{settings.currency}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <label className="text-[10px] uppercase font-bold text-gray-400">Desk</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                className="w-20 px-2 py-1 border border-[#babfc3] rounded text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#008060]"
                                                value={deskRate}
                                                onChange={(e) => {
                                                    const newRates = { ...localSettings.wilayaShippingRates };
                                                    const current = newRates[w.name] || { home: localSettings.flatRateShipping, desk: localSettings.flatRateShipping };
                                                    // Ensure current is an object if it was legacy number
                                                    const safeCurrent = typeof current === 'number' ? { home: current, desk: current } : current;

                                                    newRates[w.name] = {
                                                        ...safeCurrent,
                                                        desk: parseFloat(e.target.value) || 0
                                                    };
                                                    setLocalSettings({ ...localSettings, wilayaShippingRates: newRates });
                                                }}
                                            />
                                            <span className="text-xs font-bold text-gray-400">{settings.currency}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    const renderCheckoutSettings = () => (
        <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
            <h3 className="text-base font-semibold text-[#202223] mb-4">Customer contact</h3>
            <Toggle
                enabled={checkoutSettings.showOrderNotes}
                onChange={(val) => setCheckoutSettings({ ...checkoutSettings, showOrderNotes: val })}
                label="Show order notes"
                description="Allow customers to add special instructions to their orders."
            />
        </div>
    );

    const renderCustomizationSettings = () => (
        <div className="space-y-6">
            {renderThemeBranding()}
            {/* Button Text Customization */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-[#202223]">Button Text</h3>
                        <p className="text-sm text-[#6d7175]">Customize action button labels throughout your store</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Add to Cart Button"
                        value={localSettings.addToCartText || 'Add to Cart'}
                        onChange={(e) => setLocalSettings({ ...localSettings, addToCartText: e.target.value })}
                        placeholder="e.g. Add to Cart, Buy Now, Add to Bag"
                        helpText="Appears on product cards"
                    />
                    <Input
                        label="Order Now Button"
                        value={localSettings.orderNowText || 'Order Now'}
                        onChange={(e) => setLocalSettings({ ...localSettings, orderNowText: e.target.value })}
                        placeholder="e.g. Order Now, Checkout, Complete Order"
                        helpText="Appears on checkout and product quick order"
                    />
                </div>
            </div>

            {/* Store Messages */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <Info className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-[#202223]">Store Messages</h3>
                        <p className="text-sm text-[#6d7175]">Customize messages shown to customers</p>
                    </div>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#202223] mb-2">Welcome Message</label>
                        <textarea
                            className="w-full min-h-[80px] px-3 py-2 bg-white border border-[#babfc3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#008060] transition-all resize-y text-sm"
                            value={localSettings.welcomeMessage || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, welcomeMessage: e.target.value })}
                            placeholder="Browse our collection of premium products. Order online without an account."
                        />
                        <p className="text-xs text-[#6d7175] mt-1">Shown on the shop homepage</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[#202223] mb-2">Success Message</label>
                        <textarea
                            className="w-full min-h-[80px] px-3 py-2 bg-white border border-[#babfc3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#008060] transition-all resize-y text-sm"
                            value={localSettings.successMessage || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, successMessage: e.target.value })}
                            placeholder="Thank you for your purchase!"
                        />
                        <p className="text-xs text-[#6d7175] mt-1">Shown after successful order placement</p>
                    </div>
                </div>
            </div>

            {/* Offer Customization */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <Percent className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-[#202223]">Offer & Sale Branding</h3>
                        <p className="text-sm text-[#6d7175]">Manage "Limited Offer" banners and sales messaging</p>
                    </div>
                </div>
                <div className="space-y-6">
                    <Toggle
                        enabled={localSettings.offerEnabled !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, offerEnabled: val })}
                        label="Enable Offer Banner"
                        description="Show the promotional banner with countdown on product pages"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Offer Title"
                            value={localSettings.offerTitle || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, offerTitle: e.target.value })}
                            placeholder="e.g. LIMITED OFFER, FLASH SALE"
                        />
                        <Input
                            label="Discount Text"
                            value={localSettings.offerDiscount || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, offerDiscount: e.target.value })}
                            placeholder="e.g. 40% OFF, SAVE BIG"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Timer Label"
                            value={localSettings.offerSubtitle || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, offerSubtitle: e.target.value })}
                            placeholder="e.g. Ends in:, Valid for:"
                        />
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-[#6d7175] mb-1">Hours</label>
                                <Input
                                    type="number"
                                    value={localSettings.offerTimerHours || 0}
                                    onChange={(e) => setLocalSettings({ ...localSettings, offerTimerHours: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-[#6d7175] mb-1">Minutes</label>
                                <Input
                                    type="number"
                                    value={localSettings.offerTimerMinutes || 0}
                                    onChange={(e) => setLocalSettings({ ...localSettings, offerTimerMinutes: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-[#e1e3e5] space-y-4">
                        <h4 className="text-sm font-medium text-[#202223]">Offer Appearance</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-[#6d7175] mb-1">Background Color</label>
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        value={localSettings.offerBackgroundColor || '#ef4444'}
                                        onChange={(e) => setLocalSettings({ ...localSettings, offerBackgroundColor: e.target.value })}
                                        className="w-10 h-10 rounded border border-[#babfc3] p-1 bg-white cursor-pointer"
                                    />
                                    <Input
                                        value={localSettings.offerBackgroundColor || '#ef4444'}
                                        onChange={(e) => setLocalSettings({ ...localSettings, offerBackgroundColor: e.target.value })}
                                        className="flex-1"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-[#6d7175] mb-1">Text Color</label>
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        value={localSettings.offerTextColor || '#ffffff'}
                                        onChange={(e) => setLocalSettings({ ...localSettings, offerTextColor: e.target.value })}
                                        className="w-10 h-10 rounded border border-[#babfc3] p-1 bg-white cursor-pointer"
                                    />
                                    <Input
                                        value={localSettings.offerTextColor || '#ffffff'}
                                        onChange={(e) => setLocalSettings({ ...localSettings, offerTextColor: e.target.value })}
                                        className="flex-1"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-[#e1e3e5] space-y-4">
                        <h4 className="text-sm font-medium text-[#202223]">Offer Scope</h4>
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setLocalSettings({ ...localSettings, offerScope: 'all' })}
                                    className={cn(
                                        "flex-1 p-3 rounded-lg border-2 text-center transition-all",
                                        localSettings.offerScope === 'all' ? "border-[#008060] bg-[#f0fdf9] font-bold" : "border-[#e1e3e5] bg-white"
                                    )}
                                >
                                    Apply to all products
                                </button>
                                <button
                                    onClick={() => setLocalSettings({ ...localSettings, offerScope: 'specific' })}
                                    className={cn(
                                        "flex-1 p-3 rounded-lg border-2 text-center transition-all",
                                        localSettings.offerScope === 'specific' ? "border-[#008060] bg-[#f0fdf9] font-bold" : "border-[#e1e3e5] bg-white"
                                    )}
                                >
                                    Specific products
                                </button>
                            </div>

                            {localSettings.offerScope === 'specific' && (
                                <div className="space-y-3">
                                    <label className="block text-xs font-medium text-[#6d7175]">Select Products</label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[200px] overflow-y-auto p-2 border border-[#e1e3e5] rounded-lg">
                                        {allProducts.map(p => (
                                            <label key={p.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={localSettings.offerProductIds?.includes(p.id)}
                                                    onChange={(e) => {
                                                        const current = localSettings.offerProductIds || [];
                                                        const next = e.target.checked
                                                            ? [...current, p.id]
                                                            : current.filter(id => id !== p.id);
                                                        setLocalSettings({ ...localSettings, offerProductIds: next });
                                                    }}
                                                    className="rounded border-[#babfc3] text-[#008060] focus:ring-[#008060]"
                                                />
                                                <span className="text-sm text-[#202223] truncate">{p.title}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-[#6d7175]">The global offer will only be shown on these selected products.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quantity Bundles Customization */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                            <Package className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-[#202223]">Quantity Offers</h3>
                            <p className="text-sm text-[#6d7175]">Manage bundle discounts for multiple units</p>
                        </div>
                    </div>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                            const bundles = [...(localSettings.quantityBundles || [])];
                            bundles.push({ qty: bundles.length + 1, label: 'New Offer', discount: 0.1 });
                            setLocalSettings({ ...localSettings, quantityBundles: bundles });
                        }}
                    >
                        <Plus size={16} className="mr-2" />
                        Add Offer
                    </Button>
                </div>

                <div className="space-y-3">
                    {(localSettings.quantityBundles || []).map((bundle, index) => (
                        <div key={index} className="flex flex-col md:flex-row gap-3 p-4 rounded-xl border border-[#e1e3e5] bg-gray-50/50">
                            <div className="flex-1 space-y-3">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Quantity</label>
                                        <Input
                                            type="number"
                                            value={bundle.qty}
                                            onChange={(e) => {
                                                const bundles = [...(localSettings.quantityBundles || [])];
                                                bundles[index] = { ...bundle, qty: parseInt(e.target.value) || 1 };
                                                setLocalSettings({ ...localSettings, quantityBundles: bundles });
                                            }}
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Discount %</label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                value={Math.round(bundle.discount * 100)}
                                                onChange={(e) => {
                                                    const bundles = [...(localSettings.quantityBundles || [])];
                                                    bundles[index] = { ...bundle, discount: (parseInt(e.target.value) || 0) / 100 };
                                                    setLocalSettings({ ...localSettings, quantityBundles: bundles });
                                                }}
                                            />
                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
                                        </div>
                                    </div>
                                    <div className="col-span-2 md:col-span-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Label</label>
                                        <Input
                                            value={bundle.label}
                                            onChange={(e) => {
                                                const bundles = [...(localSettings.quantityBundles || [])];
                                                bundles[index] = { ...bundle, label: e.target.value };
                                                setLocalSettings({ ...localSettings, quantityBundles: bundles });
                                            }}
                                            placeholder="Standard, Eco Pack, etc."
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    const bundles = (localSettings.quantityBundles || []).filter((_, i) => i !== index);
                                    setLocalSettings({ ...localSettings, quantityBundles: bundles });
                                }}
                                className="self-end md:self-center p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                    {(!localSettings.quantityBundles || localSettings.quantityBundles.length === 0) && (
                        <div className="text-center py-6 border-2 border-dashed border-[#e1e3e5] rounded-xl text-gray-400 text-sm font-medium">
                            No quantity offers defined. Click "Add Offer" to create your first bundle discount.
                        </div>
                    )}
                </div>
            </div>

            {/* Scrollbar Customization */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-b border-gray-100 p-8">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                                <MousePointer2 size={28} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-gray-900 tracking-tight">Scrollbar Styling</h3>
                                <p className="text-sm text-gray-600 font-medium mt-1">Fine-tune the look of horizontal and vertical scrollbars</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-white/60 backdrop-blur-sm border border-white/40 rounded-full text-[10px] font-black text-indigo-700 uppercase tracking-wider shadow-sm">
                                Advanced
                            </span>
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-8">
                    {/* Presets */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Sparkles size={16} className="text-indigo-500" />
                            <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Quick Presets</h4>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { name: 'Default', width: 8, height: 8, radius: 4, thumb: '#babfc3', track: 'transparent' },
                                { name: 'Minimal', width: 4, height: 4, radius: 2, thumb: '#d1d5db', track: 'transparent' },
                                { name: 'Bold', width: 12, height: 12, radius: 6, thumb: '#6366f1', track: '#f3f4f6' },
                                { name: 'Rounded', width: 10, height: 10, radius: 10, thumb: '#8b5cf6', track: 'transparent' },
                            ].map((preset) => (
                                <button
                                    key={preset.name}
                                    onClick={() => setLocalSettings({
                                        ...localSettings,
                                        scrollbarWidth: preset.width,
                                        scrollbarHeight: preset.height,
                                        scrollbarBorderRadius: preset.radius,
                                        scrollbarThumbColor: preset.thumb,
                                        scrollbarTrackColor: preset.track,
                                    })}
                                    className={cn(
                                        "group relative p-4 rounded-2xl border-2 transition-all hover:shadow-lg hover:scale-105 active:scale-100",
                                        localSettings.scrollbarWidth === preset.width &&
                                            localSettings.scrollbarThumbColor === preset.thumb
                                            ? "border-indigo-500 bg-indigo-50 shadow-md"
                                            : "border-gray-200 bg-white hover:border-indigo-200"
                                    )}
                                >
                                    <div className="text-center space-y-2">
                                        <div className="h-8 flex items-center justify-center">
                                            <div
                                                className="h-full"
                                                style={{
                                                    width: `${preset.width * 3}px`,
                                                    backgroundColor: preset.thumb,
                                                    borderRadius: `${preset.radius}px`,
                                                }}
                                            />
                                        </div>
                                        <span className={cn(
                                            "text-xs font-bold transition-colors",
                                            localSettings.scrollbarWidth === preset.width &&
                                                localSettings.scrollbarThumbColor === preset.thumb
                                                ? "text-indigo-700"
                                                : "text-gray-600 group-hover:text-gray-900"
                                        )}>
                                            {preset.name}
                                        </span>
                                    </div>
                                    {localSettings.scrollbarWidth === preset.width &&
                                        localSettings.scrollbarThumbColor === preset.thumb && (
                                            <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg">
                                                <Check size={14} className="text-white" />
                                            </div>
                                        )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="h-px bg-gray-100" />

                    {/* Custom Settings */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Dimensions */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-blue-500" />
                                <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest">Dimensions</h4>
                            </div>
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Width (Vertical)
                                        <span className="text-indigo-600 font-black">{localSettings.scrollbarWidth || 8}px</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="2"
                                        max="20"
                                        value={localSettings.scrollbarWidth || 8}
                                        onChange={(e) => setLocalSettings({ ...localSettings, scrollbarWidth: parseInt(e.target.value) })}
                                        className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Height (Horizontal)
                                        <span className="text-indigo-600 font-black">{localSettings.scrollbarHeight || 8}px</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="2"
                                        max="20"
                                        value={localSettings.scrollbarHeight || 8}
                                        onChange={(e) => setLocalSettings({ ...localSettings, scrollbarHeight: parseInt(e.target.value) })}
                                        className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Corner Radius
                                        <span className="text-indigo-600 font-black">{localSettings.scrollbarBorderRadius || 4}px</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="20"
                                        value={localSettings.scrollbarBorderRadius || 4}
                                        onChange={(e) => setLocalSettings({ ...localSettings, scrollbarBorderRadius: parseInt(e.target.value) })}
                                        className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Colors */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-purple-500" />
                                <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest">Colors</h4>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Thumb Color</label>
                                    <div className="relative group">
                                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-20 transition-opacity" />
                                        <div className="relative flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-2xl hover:border-indigo-300 transition-all">
                                            <div className="relative">
                                                <input
                                                    type="color"
                                                    value={localSettings.scrollbarThumbColor || '#babfc3'}
                                                    onChange={(e) => setLocalSettings({ ...localSettings, scrollbarThumbColor: e.target.value })}
                                                    className="w-14 h-14 rounded-xl border-2 border-white shadow-lg cursor-pointer"
                                                />
                                                <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
                                                    <Palette size={10} className="text-gray-500" />
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <Input
                                                    value={localSettings.scrollbarThumbColor || '#babfc3'}
                                                    onChange={(e) => setLocalSettings({ ...localSettings, scrollbarThumbColor: e.target.value })}
                                                    placeholder="#babfc3"
                                                    className="font-mono text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                                        <Info size={10} />
                                        The draggable part of the scrollbar
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Track Color</label>
                                        <button
                                            onClick={() => setLocalSettings({ ...localSettings, scrollbarTrackColor: 'transparent' })}
                                            className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded text-[9px] font-bold text-gray-600 uppercase tracking-wider transition-colors"
                                        >
                                            Reset
                                        </button>
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-20 transition-opacity" />
                                        <div className="relative flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-2xl hover:border-blue-300 transition-all">
                                            <div className="relative">
                                                <input
                                                    type="color"
                                                    value={localSettings.scrollbarTrackColor === 'transparent' ? '#ffffff' : (localSettings.scrollbarTrackColor || '#ffffff')}
                                                    onChange={(e) => setLocalSettings({ ...localSettings, scrollbarTrackColor: e.target.value })}
                                                    className="w-14 h-14 rounded-xl border-2 border-white shadow-lg cursor-pointer"
                                                />
                                                {localSettings.scrollbarTrackColor === 'transparent' && (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <Eye size={20} className="text-gray-400" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <Input
                                                    value={localSettings.scrollbarTrackColor || 'transparent'}
                                                    onChange={(e) => setLocalSettings({ ...localSettings, scrollbarTrackColor: e.target.value })}
                                                    placeholder="transparent"
                                                    className="font-mono text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                                        <Info size={10} />
                                        Background track (use transparent for minimal design)
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-gray-100" />

                    {/* Live Preview */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Eye size={16} className="text-emerald-500" />
                                <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Live Preview</h4>
                            </div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Scroll to test →</span>
                        </div>
                        <div className="relative rounded-3xl overflow-hidden border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100 p-6">
                            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent" />
                            <div className="space-y-4">
                                {/* Horizontal Scroll Preview */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Horizontal Scrollbar</label>
                                    <div
                                        className="overflow-x-auto p-6 bg-white rounded-2xl border border-gray-200 shadow-inner"
                                    >
                                        <div className="w-[200%] h-16 flex items-center justify-center gap-4">
                                            {Array.from({ length: 10 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="h-12 w-32 shrink-0 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-300 flex items-center justify-center"
                                                >
                                                    <span className="text-xs font-bold text-gray-600">Item {i + 1}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Vertical Scroll Preview */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Vertical Scrollbar</label>
                                    <div
                                        className="overflow-y-auto p-6 bg-white rounded-2xl border border-gray-200 shadow-inner h-48"
                                    >
                                        <div className="space-y-3">
                                            {Array.from({ length: 15 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="h-16 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 flex items-center px-4"
                                                >
                                                    <span className="text-sm font-bold text-gray-600">List Item {i + 1}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-200 to-transparent" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Preview */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    Live Preview
                </h3>
                <div className="bg-white rounded-lg p-4 space-y-4">
                    {/* Offer Banner Preview */}
                    {localSettings.offerEnabled !== false && (
                        <div
                            className="border p-3 rounded-xl flex items-center justify-between"
                            style={{
                                backgroundColor: localSettings.offerBackgroundColor + '20', // Add some transparency
                                borderColor: localSettings.offerBackgroundColor + '40'
                            }}
                        >
                            <div className="flex items-center gap-2">
                                <div
                                    className="p-1.5 rounded-md"
                                    style={{ backgroundColor: localSettings.offerBackgroundColor }}
                                >
                                    <Timer size={14} style={{ color: localSettings.offerTextColor }} />
                                </div>
                                <div>
                                    <p
                                        className="text-[10px] font-bold uppercase tracking-tight"
                                        style={{ color: localSettings.offerBackgroundColor }}
                                    >
                                        {localSettings.offerTitle || 'Limited Offer'}
                                    </p>
                                    <p className="text-[12px] font-bold text-gray-900">
                                        {localSettings.offerSubtitle || 'Ends in:'} {localSettings.offerTimerHours || 0}:{localSettings.offerTimerMinutes || 0}
                                    </p>
                                </div>
                            </div>
                            <p
                                className="text-lg font-black"
                                style={{ color: localSettings.offerBackgroundColor }}
                            >
                                {localSettings.offerDiscount || '40% OFF'}
                            </p>
                        </div>
                    )}

                    <div className="flex gap-2">
                        <button className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                            {localSettings.addToCartText || 'Add to Cart'}
                        </button>
                        <button className="flex-[2] px-4 py-2 rounded-lg text-sm font-bold text-white transition-colors" style={{ backgroundColor: localSettings.primaryColor }}>
                            {localSettings.orderNowText || 'Order Now'}
                        </button>
                    </div>
                    {localSettings.welcomeMessage && (
                        <p className="text-sm text-gray-600 italic">"{localSettings.welcomeMessage}"</p>
                    )}
                </div>
            </div>
        </div>
    );

    const renderInventorySettings = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                        <Archive className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-[#202223]">{t('inventory.title')}</h3>
                        <p className="text-sm text-[#6d7175]">{t('inventory.description')}</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <Toggle
                        enabled={localSettings.manageStock ?? true}
                        onChange={(val) => setLocalSettings({ ...localSettings, manageStock: val })}
                        label={t('inventory.manage_stock')}
                        description={t('inventory.manage_stock_desc')}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            type="number"
                            label={t('inventory.low_stock_threshold')}
                            value={localSettings.lowStockThreshold || 0}
                            onChange={(e) => setLocalSettings({ ...localSettings, lowStockThreshold: parseInt(e.target.value) || 0 })}
                            helpText={t('inventory.low_stock_threshold_desc')}
                        />
                    </div>

                    <Toggle
                        enabled={localSettings.showStockOnStorefront ?? true}
                        onChange={(val) => setLocalSettings({ ...localSettings, showStockOnStorefront: val })}
                        label={t('inventory.show_stock_storefront')}
                        description={t('inventory.show_stock_storefront_desc')}
                    />
                </div>
            </div>
        </div>
    );

    const renderPaymentsSettings = () => (
        <div className="space-y-6">
            {/* Payment Providers Section */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-6 border-b border-[#e1e3e5] bg-[#f9fafb]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#008060]/10 flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-[#008060]" />
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-[#202223]">Payment Providers</h3>
                            <p className="text-sm text-[#6d7175]">Accept credit cards and digital payments through integrated gateways.</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between p-4 border border-[#e1e3e5] rounded-xl bg-white shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-20 bg-gray-100 rounded flex items-center justify-center p-2 border">
                                <span className="font-bold text-gray-400 text-xs italic">Chargily</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-[#202223]">Chargily Pay</h4>
                                <p className="text-xs text-[#6d7175]">Accept Edahabia, CIB, and more in Algeria.</p>
                            </div>
                        </div>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setShowChargilyModal(true)}
                        >
                            Manage
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <Toggle
                            label={t('settings.payments.credit_card')}
                            description="Visa, Mastercard, American Express"
                            enabled={localSettings.paymentMethods?.creditCard ?? false}
                            onChange={(val) => setLocalSettings({
                                ...localSettings,
                                paymentMethods: { ...localSettings.paymentMethods, creditCard: val }
                            })}
                        />
                        <Toggle
                            label="Edahabia / CIB"
                            description="Algerian local cards"
                            enabled={localSettings.paymentMethods?.edahabia ?? false}
                            onChange={(val) => setLocalSettings({
                                ...localSettings,
                                paymentMethods: { ...localSettings.paymentMethods, edahabia: val, cib: val }
                            })}
                        />
                    </div>
                </div>
            </div>

            {/* Manual Payment Methods */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-6 border-b border-[#e1e3e5] bg-[#f9fafb]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                            <Truck className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-[#202223]">Manual Payment Methods</h3>
                            <p className="text-sm text-[#6d7175]">Payments that are processed outside your online store.</p>
                        </div>
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <div className="p-4 rounded-xl border border-[#e1e3e5] space-y-4">
                        <Toggle
                            label={t('settings.payments.cash_on_delivery')}
                            description={t('settings.payments.cash_on_delivery_desc')}
                            enabled={localSettings.paymentMethods?.cashOnDelivery ?? true}
                            onChange={(val) => setLocalSettings({
                                ...localSettings,
                                paymentMethods: { ...localSettings.paymentMethods, cashOnDelivery: val }
                            })}
                        />
                        {localSettings.paymentMethods?.cashOnDelivery && (
                            <div className="pl-14">
                                <textarea
                                    className="w-full h-24 p-2 text-sm border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#303030]"
                                    placeholder="Instructions shown to customers at checkout..."
                                />
                            </div>
                        )}
                    </div>

                    <div className="p-4 rounded-xl border border-[#e1e3e5] space-y-4">
                        <Toggle
                            label={t('settings.payments.bank_transfer')}
                            description={t('settings.payments.bank_transfer_desc')}
                            enabled={localSettings.paymentMethods?.bankTransfer ?? false}
                            onChange={(val) => setLocalSettings({
                                ...localSettings,
                                paymentMethods: { ...localSettings.paymentMethods, bankTransfer: val }
                            })}
                        />
                    </div>

                    <div className="p-4 rounded-xl border border-[#e1e3e5] space-y-4">
                        <Toggle
                            label="BaridiMob"
                            description="Accept payments via Algeria Poste Mobile App"
                            enabled={localSettings.paymentMethods?.baridiMob ?? false}
                            onChange={(val) => setLocalSettings({
                                ...localSettings,
                                paymentMethods: { ...localSettings.paymentMethods, baridiMob: val }
                            })}
                        />
                    </div>

                    <div className="p-4 rounded-xl border border-[#e1e3e5] space-y-4">
                        <Toggle
                            label="BaridiPay"
                            description="Accept payments via BaridiPay QR Code"
                            enabled={localSettings.paymentMethods?.baridiPay ?? false}
                            onChange={(val) => setLocalSettings({
                                ...localSettings,
                                paymentMethods: { ...localSettings.paymentMethods, baridiPay: val }
                            })}
                        />
                    </div>
                </div>
            </div>

            {/* Bank Account Details - Only show if Bank Transfer is enabled */}
            {localSettings.paymentMethods?.bankTransfer && (
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-6 border-b border-[#e1e3e5]">
                        <h3 className="text-base font-semibold text-[#202223] mb-1">{t('settings.payments.bank_details_title')}</h3>
                        <p className="text-sm text-[#6d7175]">{t('settings.payments.bank_details_desc')}</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <Input
                            label={t('settings.payments.bank_name')}
                            value={localSettings.bankDetails?.bankName ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                bankDetails: { ...localSettings.bankDetails, bankName: e.target.value }
                            })}
                            placeholder="e.g., BEA, BNA, Gulf Bank..."
                        />
                        <Input
                            label={t('settings.payments.account_holder')}
                            value={localSettings.bankDetails?.accountHolder ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                bankDetails: { ...localSettings.bankDetails, accountHolder: e.target.value }
                            })}
                            placeholder="Full name of the account holder"
                        />
                        <Input
                            label={t('settings.payments.account_number')}
                            value={localSettings.bankDetails?.accountNumber ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                bankDetails: { ...localSettings.bankDetails, accountNumber: e.target.value }
                            })}
                            placeholder="20-digit RIB"
                        />
                        <div className="grid md:grid-cols-2 gap-4">
                            <Input
                                label={t('settings.payments.iban')}
                                value={localSettings.bankDetails?.iban ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    bankDetails: { ...localSettings.bankDetails, iban: e.target.value }
                                })}
                                placeholder="DZ67..."
                            />
                            <Input
                                label={t('settings.payments.swift')}
                                value={localSettings.bankDetails?.swift ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    bankDetails: { ...localSettings.bankDetails, swift: e.target.value }
                                })}
                                placeholder="SWIFT code"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* CCP / Algeria Poste (BaridiMob) - Only show if Edahabia, Mobile Payment, or BaridiMob is enabled */}
            {(localSettings.paymentMethods?.edahabia || localSettings.paymentMethods?.mobilePayment || localSettings.paymentMethods?.baridiMob) && (
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-6 border-b border-[#e1e3e5]">
                        <h3 className="text-base font-semibold text-[#202223] mb-1">{t('settings.payments.ccp_details_title')}</h3>
                        <p className="text-sm text-[#6d7175]">{t('settings.payments.ccp_details_desc')}</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <Input
                                label={t('settings.payments.ccp_number')}
                                value={localSettings.ccpDetails?.ccpNumber ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    ccpDetails: { ...localSettings.ccpDetails, ccpNumber: e.target.value }
                                })}
                                placeholder="0012345678"
                            />
                            <Input
                                label={t('settings.payments.ccp_key')}
                                value={localSettings.ccpDetails?.key ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    ccpDetails: { ...localSettings.ccpDetails, key: e.target.value }
                                })}
                                placeholder="99"
                            />
                        </div>
                        <Input
                            label={t('settings.payments.ccp_rip')}
                            value={localSettings.ccpDetails?.rip ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                ccpDetails: { ...localSettings.ccpDetails, rip: e.target.value }
                            })}
                            placeholder="00799999001234567899"
                        />
                        <Input
                            label={t('settings.payments.ccp_account_holder')}
                            value={localSettings.ccpDetails?.accountHolder ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                ccpDetails: { ...localSettings.ccpDetails, accountHolder: e.target.value }
                            })}
                            placeholder="Full name (Nom et PrÃ©nom)"
                        />
                        {localSettings.paymentMethods?.baridiMob && (
                            <div className="mt-4 pt-4 border-t border-gray-100">
                                <label className="block text-sm font-medium text-[#202223] mb-2">BaridiMob Instructions</label>
                                <textarea
                                    className="w-full min-h-[80px] px-3 py-2 bg-white border border-[#babfc3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#008060] transition-all resize-y text-sm"
                                    value={localSettings.baridiMobDetails?.instructions || ''}
                                    onChange={(e) => setLocalSettings({
                                        ...localSettings,
                                        baridiMobDetails: { ...localSettings.baridiMobDetails, instructions: e.target.value }
                                    })}
                                    placeholder="Instructions for the customer (e.g. Send screenshot to WhatsApp...)"
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* BaridiPay Details */}
            {localSettings.paymentMethods?.baridiPay && (
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-6 border-b border-[#e1e3e5]">
                        <h3 className="text-base font-semibold text-[#202223] mb-1">BaridiPay Settings</h3>
                        <p className="text-sm text-[#6d7175]">Configure your BaridiPay merchant details</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <Input
                            label="Merchant ID / RIP"
                            value={localSettings.baridiPayDetails?.merchantId ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                baridiPayDetails: { ...localSettings.baridiPayDetails, merchantId: e.target.value }
                            })}
                            placeholder="Your BaridiPay Merchant ID"
                        />
                        <Input
                            label="QR Code URL (Optional)"
                            value={localSettings.baridiPayDetails?.qrCodeUrl ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                baridiPayDetails: { ...localSettings.baridiPayDetails, qrCodeUrl: e.target.value }
                            })}
                            placeholder="https://..."
                        />
                    </div>
                </div>
            )}

            {/* CIB Card Details - Only show if CIB is enabled */}
            {localSettings.paymentMethods?.cib && (
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-6 border-b border-[#e1e3e5]">
                        <h3 className="text-base font-semibold text-[#202223] mb-1">{t('settings.payments.cib_details_title')}</h3>
                        <p className="text-sm text-[#6d7175]">{t('settings.payments.cib_details_desc')}</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <Input
                            label={t('settings.payments.cib_bank_name')}
                            value={localSettings.cibDetails?.bankName ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                cibDetails: { ...localSettings.cibDetails, bankName: e.target.value }
                            })}
                            placeholder="e.g., AGB, CPA, BNP..."
                        />
                        <Input
                            label={t('settings.payments.cib_account_holder')}
                            value={localSettings.cibDetails?.accountHolder ?? ''}
                            onChange={(e) => setLocalSettings({
                                ...localSettings,
                                cibDetails: { ...localSettings.cibDetails, accountHolder: e.target.value }
                            })}
                            placeholder="Full name of the account holder"
                        />
                        <div className="grid md:grid-cols-2 gap-4">
                            <Input
                                label={t('settings.payments.cib_card_number')}
                                value={localSettings.cibDetails?.cardNumber ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    cibDetails: { ...localSettings.cibDetails, cardNumber: e.target.value }
                                })}
                                placeholder="6280..."
                            />
                            <Input
                                label={t('settings.payments.cib_rib')}
                                value={localSettings.cibDetails?.rib ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    cibDetails: { ...localSettings.cibDetails, rib: e.target.value }
                                })}
                                placeholder="20-digit RIB"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Manual Card Info - Only show if Credit Card is enabled */}
            {localSettings.paymentMethods?.creditCard && (
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-6 border-b border-[#e1e3e5]">
                        <h3 className="text-base font-semibold text-[#202223] mb-1">{t('settings.payments.manual_card_title')}</h3>
                        <p className="text-sm text-[#6d7175]">{t('settings.payments.manual_card_desc')}</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">{t('settings.payments.visa_master_info')}</label>
                            <textarea
                                className="w-full min-h-[80px] px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all resize-y text-sm"
                                value={localSettings.manualCardDetails?.visaMasterInfo ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    manualCardDetails: { ...localSettings.manualCardDetails, visaMasterInfo: e.target.value }
                                })}
                                placeholder="Instructions for Visa/Mastercard transfers..."
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">{t('settings.payments.edahabia_info')}</label>
                            <textarea
                                className="w-full min-h-[80px] px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all resize-y text-sm"
                                value={localSettings.manualCardDetails?.edahabiaInfo ?? ''}
                                onChange={(e) => setLocalSettings({
                                    ...localSettings,
                                    manualCardDetails: { ...localSettings.manualCardDetails, edahabiaInfo: e.target.value }
                                })}
                                placeholder="Instructions for Edahabia-to-Edahabia transfers..."
                            />
                        </div>
                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-3">
                            <AlertTriangle className="text-amber-600 shrink-0" size={18} />
                            <p className="text-xs text-amber-700">
                                <strong>Security Note:</strong> Never ask customers for their PIN or CVV. These instructions should only be used for direct card-to-card transfers via official apps (like BaridiMob or bank apps).
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Gateway Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-6 border-b border-[#e1e3e5]">
                    <h3 className="text-base font-semibold text-[#202223] mb-1">{t('settings.payments.gateway_settings')}</h3>
                    <p className="text-sm text-[#6d7175]">{t('settings.payments.description')}</p>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#202223] mb-2">
                            {t('settings.payments.payment_gateway')}
                        </label>
                        <select
                            value={localSettings.paymentGateway ?? 'none'}
                            onChange={(e) => setLocalSettings({ ...localSettings, paymentGateway: e.target.value })}
                            className="w-full bg-white border border-[#babfc3] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all"
                        >
                            <option value="none">{t('settings.payments.select_gateway')}</option>
                            <option value="chargily">Chargily (Pay v2)</option>
                            <option value="stripe">Stripe</option>
                            <option value="paypal">PayPal</option>
                            <option value="satim">SATIM (Algeria)</option>
                            <option value="cib">CIB Payment Gateway</option>
                            <option value="baridimob">BaridiMob</option>
                        </select>
                    </div>

                    {localSettings.paymentGateway === 'chargily' && (
                        <div className="space-y-4 p-4 bg-green-50/50 rounded-xl border border-green-100 animate-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-2 text-green-700 font-bold text-sm mb-2">
                                <ShieldCheck size={16} />
                                Chargily Configuration (Pay v2)
                            </div>
                            <Input
                                label="Chargily API Key"
                                value={localSettings.chargilyApiKey || ''}
                                onChange={(e) => setLocalSettings({ ...localSettings, chargilyApiKey: e.target.value })}
                                placeholder="test_sk_..."
                                type="password"
                            />
                            <Input
                                label="Chargily Secret Key"
                                value={localSettings.chargilyApiSecret || ''}
                                onChange={(e) => setLocalSettings({ ...localSettings, chargilyApiSecret: e.target.value })}
                                placeholder="test_sk_..."
                                type="password"
                            />
                        </div>
                    )}

                    {localSettings.paymentGateway === 'cib' && (
                        <div className="space-y-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100 animate-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-2 text-blue-700 font-bold text-sm mb-2">
                                <CreditCard size={16} />
                                CIB Gateway Configuration
                            </div>
                            <Input
                                label="CIB Merchant ID"
                                value={localSettings.cibMerchantId || ''}
                                onChange={(e) => setLocalSettings({ ...localSettings, cibMerchantId: e.target.value })}
                                placeholder="MERCHANT_123"
                            />
                            <Input
                                label="CIB Terminal ID"
                                value={localSettings.cibApiKey || ''}
                                onChange={(e) => setLocalSettings({ ...localSettings, cibApiKey: e.target.value })}
                                placeholder="TERM_123"
                            />
                        </div>
                    )}

                    {localSettings.paymentGateway === 'satim' && (
                        <div className="space-y-4 p-4 bg-orange-50/50 rounded-xl border border-orange-100 animate-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-2 text-orange-700 font-bold text-sm mb-2">
                                <Activity size={16} />
                                SATIM Configuration
                            </div>
                            <Input
                                label="SATIM Merchant ID"
                                value={localSettings.satimMerchantId || ''}
                                onChange={(e) => setLocalSettings({ ...localSettings, satimMerchantId: e.target.value })}
                                placeholder="SATIM_MERCHANT"
                            />
                            <Input
                                label="SATIM Terminal ID"
                                value={localSettings.satimTerminalId || ''}
                                onChange={(e) => setLocalSettings({ ...localSettings, satimTerminalId: e.target.value })}
                                placeholder="SATIM_TERM"
                            />
                        </div>
                    )}

                    <Toggle
                        label={t('settings.payments.test_mode')}
                        description={t('settings.payments.test_mode_desc')}
                        enabled={localSettings.paymentTestMode ?? false}
                        onChange={(val) => setLocalSettings({ ...localSettings, paymentTestMode: val })}
                    />

                    <Input
                        label={t('settings.payments.api_key')}
                        value={localSettings.paymentApiKey ?? ''}
                        onChange={(e) => setLocalSettings({ ...localSettings, paymentApiKey: e.target.value })}
                        placeholder="pk_test_..."
                        type="password"
                    />

                    <Input
                        label={t('settings.payments.api_secret')}
                        value={localSettings.paymentApiSecret ?? ''}
                        onChange={(e) => setLocalSettings({ ...localSettings, paymentApiSecret: e.target.value })}
                        placeholder="sk_test_..."
                        type="password"
                    />

                    <Input
                        label={t('settings.payments.merchant_id')}
                        value={localSettings.paymentMerchantId ?? ''}
                        onChange={(e) => setLocalSettings({ ...localSettings, paymentMerchantId: e.target.value })}
                        placeholder="merchant_..."
                    />

                    <Input
                        label={t('settings.payments.transaction_fee')}
                        type="number"
                        value={localSettings.paymentTransactionFee?.toString() ?? '0'}
                        onChange={(e) => setLocalSettings({ ...localSettings, paymentTransactionFee: parseFloat(e.target.value) || 0 })}
                        helpText={t('settings.payments.transaction_fee_desc')}
                        placeholder="2.5"
                    />

                    <Input
                        label={t('settings.payments.minimum_amount')}
                        type="number"
                        value={localSettings.paymentMinimumAmount?.toString() ?? '0'}
                        onChange={(e) => setLocalSettings({ ...localSettings, paymentMinimumAmount: parseFloat(e.target.value) || 0 })}
                        helpText={t('settings.payments.minimum_amount_desc')}
                        placeholder="100"
                    />

                    <Toggle
                        label={t('settings.payments.auto_capture')}
                        description={t('settings.payments.auto_capture_desc')}
                        enabled={localSettings.paymentAutoCapture ?? true}
                        onChange={(val) => setLocalSettings({ ...localSettings, paymentAutoCapture: val })}
                    />
                </div>
            </div>

            {/* Help & Documentation Section */}
            <div className="bg-[#f0f9ff] rounded-lg border border-[#bae6fd] p-6 space-y-6">
                <div className="flex items-center gap-3 text-[#0369a1]">
                    <HelpCircle size={24} />
                    <h3 className="text-lg font-bold">{t('settings.payments.help_title')}</h3>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Cart Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-[#0c4a6e] font-semibold">
                            <ShoppingBag size={18} />
                            <h4>{t('settings.payments.help_cart_title')}</h4>
                        </div>
                        <ul className="space-y-3 text-sm text-[#0369a1]">
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">1.</span>
                                <span>{t('settings.payments.help_cart_step1')}</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">2.</span>
                                <span>{t('settings.payments.help_cart_step2')}</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">3.</span>
                                <span>{t('settings.payments.help_cart_step3')}</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">4.</span>
                                <span>{t('settings.payments.help_cart_step4')}</span>
                            </li>
                        </ul>
                    </div>

                    {/* Payment Flow Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-[#0c4a6e] font-semibold">
                            <CreditCard size={18} />
                            <h4>{t('settings.payments.help_payment_title')}</h4>
                        </div>
                        <ul className="space-y-3 text-sm text-[#0369a1]">
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">1.</span>
                                <span>{t('settings.payments.help_payment_step1')}</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">2.</span>
                                <span>{t('settings.payments.help_payment_step2')}</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">3.</span>
                                <span>{t('settings.payments.help_payment_step3')}</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold underline min-w-[20px]">4.</span>
                                <span>{t('settings.payments.help_payment_step4')}</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="pt-4 border-t border-[#bae6fd]">
                    <div className="bg-white/50 rounded-lg p-4 space-y-3">
                        <div className="flex items-center gap-2 text-[#0c4a6e] font-semibold">
                            <Info size={18} />
                            <h4>{t('settings.payments.help_where_payments_go')}</h4>
                        </div>
                        <p className="text-sm text-[#0369a1] leading-relaxed">
                            {t('settings.payments.help_payments_destination')}
                        </p>
                        <div className="flex items-center gap-2 text-[#059669] text-xs font-medium pt-2">
                            <ShieldCheck size={14} />
                            <span>{t('settings.payments.help_security_note')}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );


    const renderNotificationsSettings = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-6 border-b border-[#e1e3e5] bg-[#f9fafb]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-[#202223]">{t('settings.notifications.title')}</h3>
                            <p className="text-sm text-[#6d7175]">{t('settings.notifications.description')}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 space-y-8">
                    {/* Push Notifications Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Smartphone className="w-4 h-4 text-gray-500" />
                            <h4 className="text-sm font-bold text-[#202223] uppercase tracking-wider">{t('settings.notifications.push_notifications')}</h4>
                        </div>

                        <div className="space-y-4 max-w-3xl">
                            <Toggle
                                label={t('settings.notifications.order_updates')}
                                description={t('settings.notifications.order_updates_desc')}
                                enabled={localSettings.orderNotifications}
                                onChange={(val) => setLocalSettings({ ...localSettings, orderNotifications: val })}
                            />
                            <Toggle
                                label={t('settings.notifications.stock_alerts')}
                                description={t('settings.notifications.stock_alerts_desc')}
                                enabled={localSettings.stockNotifications}
                                onChange={(val) => setLocalSettings({ ...localSettings, stockNotifications: val })}
                            />
                            <Toggle
                                label={t('settings.notifications.customer_activity')}
                                description={t('settings.notifications.customer_activity_desc')}
                                enabled={localSettings.customerNotifications}
                                onChange={(val) => setLocalSettings({ ...localSettings, customerNotifications: val })}
                            />
                        </div>
                    </div>

                    <div className="h-px bg-gray-100" />

                    {/* Email Notifications Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Mail className="w-4 h-4 text-gray-500" />
                            <h4 className="text-sm font-bold text-[#202223] uppercase tracking-wider">{t('settings.notifications.email_notifications')}</h4>
                        </div>
                        <div className="space-y-4 max-w-3xl">
                            <Toggle
                                label={t('settings.notifications.email_alerts')}
                                description={t('settings.notifications.email_alerts_desc')}
                                enabled={localSettings.emailAlerts}
                                onChange={(val) => setLocalSettings({ ...localSettings, emailAlerts: val })}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-blue-50/50 rounded-lg border border-blue-100 p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                    <h4 className="text-sm font-semibold text-blue-900">Notification Channels</h4>
                    <p className="text-xs text-blue-700 mt-1">
                        Push notifications are sent to your logged-in devices. Email alerts are sent to your registered admin email address: <strong>{user?.email || 'your email'}</strong>
                    </p>
                </div>
            </div>
        </div>
    );

    const renderMarketingSettings = () => {
        const hasErrors = Object.values(pixelErrors).some(err => !!err);

        return (
            <div className="space-y-6">
                {hasErrors && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                        <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={18} />
                        <div>
                            <p className="text-sm font-bold text-red-800">Pixel Configuration Alert</p>
                            <p className="text-sm text-red-700 mt-1">
                                One or more of your Marketing Pixel IDs has an incorrect format. Please verify the IDs before saving to ensure tracking works correctly.
                            </p>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                    <h3 className="text-base font-semibold text-[#202223] mb-1">{t('settings.marketing.title')}</h3>
                    <p className="text-sm text-[#6d7175] mb-6">{t('settings.marketing.description')}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative">
                            <Input
                                label={t('settings.marketing.facebook')}
                                value={localSettings.facebookPixelId || ''}
                                onChange={(e) => handlePixelChange('facebookPixelId', e.target.value, 'facebook')}
                                error={pixelErrors.facebookPixelId}
                                placeholder="1234567890123456"
                                helpText={t('settings.marketing.facebook_help')}
                            />
                            {localSettings.facebookPixelId && !pixelErrors.facebookPixelId && (
                                <button
                                    onClick={() => verifyPixel('facebook')}
                                    className="absolute right-2 top-9 p-1.5 text-gray-500 hover:text-[#008060] hover:bg-green-50 rounded-md transition-colors"
                                    title="Test Facebook Pixel"
                                >
                                    <Activity size={16} />
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <Input
                                label={t('settings.marketing.tiktok')}
                                value={localSettings.tiktokPixelId || ''}
                                onChange={(e) => handlePixelChange('tiktokPixelId', e.target.value, 'tiktok')}
                                error={pixelErrors.tiktokPixelId}
                                placeholder="C1234567890ABCDE"
                                helpText={t('settings.marketing.tiktok_help')}
                            />
                            {localSettings.tiktokPixelId && !pixelErrors.tiktokPixelId && (
                                <button
                                    onClick={() => verifyPixel('tiktok')}
                                    className="absolute right-2 top-9 p-1.5 text-gray-500 hover:text-[#008060] hover:bg-green-50 rounded-md transition-colors"
                                    title="Test TikTok Pixel"
                                >
                                    <Activity size={16} />
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <Input
                                label={t('settings.marketing.google')}
                                value={localSettings.googleAnalyticsId || ''}
                                onChange={(e) => handlePixelChange('googleAnalyticsId', e.target.value, 'google')}
                                error={pixelErrors.googleAnalyticsId}
                                placeholder="G-XXXXXXXXXX"
                                helpText={t('settings.marketing.google_help')}
                            />
                            {localSettings.googleAnalyticsId && !pixelErrors.googleAnalyticsId && (
                                <button
                                    onClick={() => verifyPixel('google')}
                                    className="absolute right-2 top-9 p-1.5 text-gray-500 hover:text-[#008060] hover:bg-green-50 rounded-md transition-colors"
                                    title="Test Google Analytics"
                                >
                                    <Activity size={16} />
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <Input
                                label={t('settings.marketing.snapchat')}
                                value={localSettings.snapchatPixelId || ''}
                                onChange={(e) => handlePixelChange('snapchatPixelId', e.target.value, 'snapchat')}
                                error={pixelErrors.snapchatPixelId}
                                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                helpText={t('settings.marketing.snapchat_help')}
                            />
                            {localSettings.snapchatPixelId && !pixelErrors.snapchatPixelId && (
                                <button
                                    onClick={() => verifyPixel('snapchat')}
                                    className="absolute right-2 top-9 p-1.5 text-gray-500 hover:text-[#008060] hover:bg-green-50 rounded-md transition-colors"
                                    title="Test Snapchat Pixel"
                                >
                                    <Activity size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* How to Connect Help Card */}
                <div className="bg-[#f0fdf9] rounded-lg border border-[#a7f3d0] p-6">
                    <div className="flex items-center gap-2 text-[#008060] mb-4">
                        <HelpCircle size={20} />
                        <h3 className="font-semibold">{t('settings.marketing.how_to_connect')}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-4 rounded-lg border border-[#e1e3e5] shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-[#202223]">Facebook Pixel</span>
                                <ExternalLink size={14} className="text-[#6d7175]" />
                            </div>
                            <p className="text-sm text-[#6d7175] leading-relaxed">
                                {t('settings.marketing.facebook_howto')}
                            </p>
                        </div>

                        <div className="bg-white p-4 rounded-lg border border-[#e1e3e5] shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-[#202223]">TikTok Pixel</span>
                                <ExternalLink size={14} className="text-[#6d7175]" />
                            </div>
                            <p className="text-sm text-[#6d7175] leading-relaxed">
                                {t('settings.marketing.tiktok_howto')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const handleSaveRole = () => {
        if (!roleFormName) return;

        if (editingRole) {
            // Update existing
            setRoles(roles.map(r => r.id === editingRole.id ? { ...r, name: roleFormName, description: roleFormDesc, permissions: roleFormPerms } : r));
        } else {
            // Create new
            const newRole: Role = {
                id: `role_${Date.now()}`,
                name: roleFormName,
                description: roleFormDesc,
                permissions: roleFormPerms,
                isSystem: false
            };
            setRoles([...roles, newRole]);
        }
        setShowRoleModal(false);
        setEditingRole(null);
    };

    const openCreateRole = () => {
        setEditingRole(null);
        setRoleFormName('');
        setRoleFormDesc('');
        setRoleFormPerms([]);
        setShowRoleModal(true);
    };

    const openEditRole = (role: Role) => {
        setEditingRole(role);
        setRoleFormName(role.name);
        setRoleFormDesc(role.description);
        setRoleFormPerms(role.permissions);
        setShowRoleModal(true);
    };

    const togglePermission = (permId: string) => {
        if (roleFormPerms.includes(permId)) {
            setRoleFormPerms(roleFormPerms.filter(p => p !== permId));
        } else {
            setRoleFormPerms([...roleFormPerms, permId]);
        }
    };

    const renderRolesSettings = () => (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-5 border-b border-[#e1e3e5] flex justify-between items-center">
                    <div>
                        <h3 className="text-base font-semibold text-[#202223]">Roles & Permissions</h3>
                        <p className="text-sm text-[#6d7175]">Manage what users can see and do in your store.</p>
                    </div>
                    <Button size="sm" onClick={openCreateRole}>Create role</Button>
                </div>
                <div className="divide-y divide-[#e1e3e5]">
                    {roles.map(role => (
                        <div key={role.id} className="p-5 flex items-start justify-between hover:bg-[#f9fafb] transition-colors">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-semibold text-[#202223]">{role.name}</h4>
                                    {role.isSystem && <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] uppercase font-bold rounded">System</span>}
                                </div>
                                <p className="text-sm text-[#6d7175] mb-3">{role.description}</p>
                                <div className="flex flex-wrap gap-2">
                                    {role.permissions.slice(0, 6).map(pId => {
                                        const p = AVAILABLE_PERMISSIONS.find(ap => ap.id === pId);
                                        return p ? (
                                            <span key={pId} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                                                {p.name}
                                            </span>
                                        ) : null;
                                    })}
                                    {role.permissions.length > 6 && (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
                                            +{role.permissions.length - 6} more
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="ml-4 flex items-center">
                                <Button variant="ghost" size="sm" onClick={() => openEditRole(role)}>Edit</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Role Modal */}
            {showRoleModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-[#e1e3e5] flex justify-between items-center">
                            <h3 className="text-lg font-bold">{editingRole ? 'Edit Role' : 'Create New Role'}</h3>
                            <button onClick={() => setShowRoleModal(false)} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Role Name"
                                    value={roleFormName}
                                    onChange={e => setRoleFormName(e.target.value)}
                                    placeholder="e.g. Fulfillment Staff"
                                />
                                <Input
                                    label="Description"
                                    value={roleFormDesc}
                                    onChange={e => setRoleFormDesc(e.target.value)}
                                    placeholder="Briefly describe what this role is for"
                                />
                            </div>

                            <div>
                                <h4 className="text-sm font-bold text-[#202223] mb-3 border-b pb-2">Permissions</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {['orders', 'products', 'customers', 'settings', 'finance'].map(group => {
                                        const groupPerms = AVAILABLE_PERMISSIONS.filter(p => p.group === group);
                                        if (groupPerms.length === 0) return null;
                                        return (
                                            <div key={group} className="bg-[#f9fafb] p-4 rounded-lg border border-[#e1e3e5]">
                                                <h5 className="capitalize font-semibold mb-3 text-sm text-gray-700">{group}</h5>
                                                <div className="space-y-3">
                                                    {groupPerms.map(perm => (
                                                        <label key={perm.id} className="flex items-start gap-3 cursor-pointer group">
                                                            <div className={cn(
                                                                "w-5 h-5 rounded border flex items-center justify-center transition-colors mt-0.5",
                                                                roleFormPerms.includes(perm.id) ? "bg-[#008060] border-[#008060]" : "bg-white border-gray-300 group-hover:border-[#008060]"
                                                            )}>
                                                                {roleFormPerms.includes(perm.id) && <Check size={14} className="text-white" />}
                                                                <input
                                                                    type="checkbox"
                                                                    className="hidden"
                                                                    checked={roleFormPerms.includes(perm.id)}
                                                                    onChange={() => togglePermission(perm.id)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-medium text-[#202223]">{perm.name}</div>
                                                                <div className="text-xs text-[#6d7175]">{perm.description}</div>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-[#e1e3e5] flex justify-end gap-3 bg-gray-50 rounded-b-lg">
                            <Button variant="secondary" onClick={() => setShowRoleModal(false)}>Cancel</Button>
                            <Button onClick={handleSaveRole} disabled={!roleFormName}>{editingRole ? 'Update Role' : 'Create Role'}</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const renderTeamMembers = () => (
        <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-5 border-b border-[#e1e3e5] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <h3 className="text-base font-semibold text-[#202223]">Team Members</h3>
                        <p className="text-sm text-[#6d7175] mt-0.5">Manage your team's access and roles</p>
                    </div>
                    <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setShowInviteModal(true)}>
                            <span className="flex items-center gap-1.5">
                                <UserPlus size={14} />
                                Invite
                            </span>
                        </Button>
                        <Button size="sm" onClick={() => setShowAddUserModal(true)}>
                            <span className="flex items-center gap-1.5">
                                <UserPlus size={14} />
                                Add User
                            </span>
                        </Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#f7f8fa]">
                            <tr>
                                <th className="px-5 py-3 text-xs font-semibold text-[#5c5f62] uppercase">User</th>
                                <th className="px-5 py-3 text-xs font-semibold text-[#5c5f62] uppercase">Role</th>
                                <th className="px-5 py-3 text-xs font-semibold text-[#5c5f62] uppercase text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e1e3e5]">
                            {isLoadingUsers ? (
                                <tr>
                                    <td colSpan={3} className="px-5 py-8 text-center text-[#6d7175]">Loading...</td>
                                </tr>
                            ) : (
                                <>
                                    {users.map((u) => {
                                        const isCurrentUser = profile?.id === u.id;
                                        return (
                                            <tr key={u.id} className={cn("hover:bg-[#f9fafb] transition-colors", isCurrentUser && "bg-blue-50/30")}>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#008060] to-[#00a67d] flex items-center justify-center text-white font-semibold text-sm">
                                                            {(u.username || 'U').charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-[#202223] flex items-center gap-2">
                                                                {u.username || 'Unknown'}
                                                                {isCurrentUser && (
                                                                    <span className="text-[10px] uppercase bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">You</span>
                                                                )}
                                                            </div>
                                                            <div className="text-sm text-[#6d7175]">{u.email_mapping}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <select
                                                        value={u.role || 'USER'}
                                                        onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                                                        className="bg-white border border-[#babfc3] rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#008060]"
                                                        disabled={isCurrentUser}
                                                    >
                                                        {roles.map(role => (
                                                            <option key={role.id} value={role.id}>{role.name}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        onClick={() => openRemoveUserModal(u)}
                                                        disabled={isCurrentUser}
                                                    >
                                                        <span className="flex items-center gap-1.5">
                                                            <Trash2 size={14} />
                                                            Remove
                                                        </span>
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {/* Invite Rows */}
                                    {invites.map((inv) => (
                                        <tr key={inv.id} className="bg-yellow-50/30 hover:bg-yellow-50/50 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center text-white font-semibold text-sm">
                                                        ?
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-[#6d7175] flex items-center gap-2">
                                                            {inv.email}
                                                            <span className="text-[10px] uppercase bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-bold">Pending Invite</span>
                                                        </div>
                                                        <div className="text-sm text-[#8c9196]">Waiting for response</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#f1f2f4] text-[#6d7175]">
                                                    {roles.find(r => r.id === inv.role)?.name || inv.role}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="ghost" size="sm" className="text-[#6d7175] hover:text-[#202223]">Resend</Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:bg-red-50"
                                                        onClick={() => handleCancelInvite(inv.id)}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </>
                            )}
                            {!isLoadingUsers && users.length === 0 && invites.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-5 py-8 text-center text-[#6d7175]">No users found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Invite Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                        <h3 className="text-lg font-bold mb-4">Invite Team Member</h3>
                        <div className="space-y-4">
                            <Input
                                label="Email Address"
                                type="email"
                                placeholder="colleague@example.com"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                            />
                            <div>
                                <label className="block text-sm font-medium text-[#202223] mb-1">Role</label>
                                <select
                                    className="w-full bg-white border border-[#babfc3] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#303030]"
                                    value={inviteRole}
                                    onChange={(e) => setInviteRole(e.target.value)}
                                >
                                    {roles.map(role => (
                                        <option key={role.id} value={role.id}>{role.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <Button variant="secondary" onClick={() => setShowInviteModal(false)}>Cancel</Button>
                            <Button onClick={handleInviteUser} disabled={!inviteEmail || isSendingInvite}>
                                {isSendingInvite ? 'Sending...' : 'Send Invite'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add User Modal */}
            {showAddUserModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-[#e1e3e5] flex justify-between items-center bg-gradient-to-r from-[#008060] to-[#00a67d]">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <UserPlus className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">Add New User</h3>
                                    <p className="text-sm text-white/80">Create a new team member account</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowAddUserModal(false)}
                                className="text-white/80 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <Input
                                label="Username"
                                type="text"
                                placeholder="john_doe"
                                value={newUserUsername}
                                onChange={(e) => setNewUserUsername(e.target.value)}
                            />
                            <Input
                                label="Email Address"
                                type="email"
                                placeholder="user@example.com"
                                value={newUserEmail}
                                onChange={(e) => setNewUserEmail(e.target.value)}
                            />
                            <div>
                                <label className="block text-sm font-medium text-[#202223] mb-1">Role</label>
                                <select
                                    className="w-full bg-white border border-[#babfc3] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#008060] transition-all"
                                    value={newUserRole}
                                    onChange={(e) => setNewUserRole(e.target.value)}
                                >
                                    {roles.map(role => (
                                        <option key={role.id} value={role.id}>{role.name} - {role.description}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="p-6 border-t border-[#e1e3e5] flex justify-end gap-3 bg-[#f9fafb]">
                            <Button variant="secondary" onClick={() => setShowAddUserModal(false)}>Cancel</Button>
                            <Button onClick={handleAddUser} disabled={!newUserEmail || !newUserUsername || isAddingUser}>
                                {isAddingUser ? 'Adding...' : 'Add User'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Remove User Confirmation Modal */}
            {showRemoveUserModal && userToRemove && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 border-b border-[#e1e3e5] flex justify-between items-center bg-gradient-to-r from-red-500 to-red-600">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <AlertTriangle className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">Remove User</h3>
                                    <p className="text-sm text-white/80">This action cannot be undone</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowRemoveUserModal(false)}
                                className="text-white/80 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg border border-red-100 mb-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#008060] to-[#00a67d] flex items-center justify-center text-white font-bold text-lg">
                                    {(userToRemove.username || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-[#202223]">{userToRemove.username}</p>
                                    <p className="text-sm text-[#6d7175]">{userToRemove.email_mapping}</p>
                                </div>
                            </div>
                            <p className="text-[#6d7175]">
                                Are you sure you want to remove <span className="font-semibold text-[#202223]">{userToRemove.username}</span> from your team?
                                They will lose access to all store features immediately.
                            </p>
                        </div>
                        <div className="p-6 border-t border-[#e1e3e5] flex justify-end gap-3 bg-[#f9fafb]">
                            <Button variant="secondary" onClick={() => setShowRemoveUserModal(false)}>Cancel</Button>
                            <Button
                                onClick={handleRemoveUser}
                                disabled={isRemovingUser}
                                className="bg-red-600 hover:bg-red-700 border-red-600 hover:border-red-700"
                            >
                                {isRemovingUser ? 'Removing...' : 'Remove User'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const renderUsersSettings = () => (
        <div className="space-y-6">
            {/* Sub-navigation for Users Section */}
            <div className="border-b border-[#e1e3e5] flex gap-6">
                <button
                    onClick={() => setUsersSubTab('members')}
                    className={cn(
                        "pb-3 text-sm font-medium border-b-2 transition-colors",
                        usersSubTab === 'members'
                            ? "border-[#008060] text-[#008060]"
                            : "border-transparent text-[#5c5f62] hover:text-[#202223]"
                    )}
                >
                    Team Members
                </button>
                <button
                    onClick={() => setUsersSubTab('roles')}
                    className={cn(
                        "pb-3 text-sm font-medium border-b-2 transition-colors",
                        usersSubTab === 'roles'
                            ? "border-[#008060] text-[#008060]"
                            : "border-transparent text-[#5c5f62] hover:text-[#202223]"
                    )}
                >
                    Roles & Permissions
                </button>
            </div>

            {usersSubTab === 'members' ? renderTeamMembers() : renderRolesSettings()}
        </div>
    );

    const renderDashboardSettings = () => (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-xl font-semibold text-[#202223]">Dashboard Customization</h2>
                <p className="text-sm text-[#6d7175] mt-1">Customize your dashboard layout and widgets</p>
            </div>

            {/* Dashboard Layout */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-4">Dashboard Layout</h3>
                <div className="space-y-4">
                    <Toggle
                        enabled={localSettings.dashboardShowQuickActions !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowQuickActions: val })}
                        label="Show Quick Actions"
                        description="Display quick action buttons at the top of the dashboard"
                    />
                    <Toggle
                        enabled={localSettings.dashboardShowStats !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowStats: val })}
                        label="Show Statistics Cards"
                        description="Display key metrics like sales, orders, and products"
                    />
                    <Toggle
                        enabled={localSettings.dashboardShowCharts !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowCharts: val })}
                        label="Show Charts"
                        description="Display sales overview and order status charts"
                    />
                    <Toggle
                        enabled={localSettings.dashboardShowRecentOrders !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowRecentOrders: val })}
                        label="Show Recent Orders"
                        description="Display list of recent orders"
                    />
                    <Toggle
                        enabled={localSettings.dashboardShowRecentProducts !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowRecentProducts: val })}
                        label="Show Recent Products"
                        description="Display list of recently added products"
                    />
                </div>
            </div>

            {/* Welcome Message */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-4">Welcome Section</h3>
                <div className="space-y-4">
                    <Input
                        label="Dashboard Welcome Message"
                        value={localSettings.dashboardWelcomeMessage || 'Welcome back! ðŸ‘‹'}
                        onChange={(e) => setLocalSettings({ ...localSettings, dashboardWelcomeMessage: e.target.value })}
                        placeholder="Welcome back! ðŸ‘‹"
                        helpText="Customize the greeting message shown on your dashboard"
                    />
                    <Toggle
                        enabled={localSettings.dashboardShowDate !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowDate: val })}
                        label="Show Current Date"
                        description="Display the current date in the dashboard header"
                    />
                </div>
            </div>

            {/* Stats Configuration */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-4">Statistics Display</h3>
                <div className="space-y-4">
                    <Toggle
                        enabled={localSettings.dashboardShowTrendIndicators !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardShowTrendIndicators: val })}
                        label="Show Trend Indicators"
                        description="Display percentage changes and trend arrows on stat cards"
                    />
                    <Toggle
                        enabled={localSettings.dashboardAnimateStats !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardAnimateStats: val })}
                        label="Animate Statistics"
                        description="Enable smooth animations when loading dashboard stats"
                    />
                    <div>
                        <label className="block text-sm font-medium text-[#202223] mb-2">
                            Number of Recent Items
                        </label>
                        <select
                            value={localSettings.dashboardRecentItemsCount || 5}
                            onChange={(e) => setLocalSettings({ ...localSettings, dashboardRecentItemsCount: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-[#e1e3e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#008060] focus:border-transparent"
                        >
                            <option value={3}>3 items</option>
                            <option value={5}>5 items</option>
                            <option value={10}>10 items</option>
                            <option value={15}>15 items</option>
                        </select>
                        <p className="text-xs text-[#6d7175] mt-1">Number of recent orders and products to display</p>
                    </div>
                </div>
            </div>

            {/* Chart Preferences */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-4">Chart Preferences</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#202223] mb-2">
                            Default Chart Type
                        </label>
                        <select
                            value={localSettings.dashboardChartType || 'area'}
                            onChange={(e) => setLocalSettings({ ...localSettings, dashboardChartType: e.target.value as 'area' | 'line' | 'bar' })}
                            className="w-full px-3 py-2 border border-[#e1e3e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#008060] focus:border-transparent"
                        >
                            <option value="area">Area Chart</option>
                            <option value="line">Line Chart</option>
                            <option value="bar">Bar Chart</option>
                        </select>
                        <p className="text-xs text-[#6d7175] mt-1">Choose your preferred chart visualization style</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[#202223] mb-2">
                            Chart Time Range
                        </label>
                        <select
                            value={localSettings.dashboardChartTimeRange || '7days'}
                            onChange={(e) => setLocalSettings({ ...localSettings, dashboardChartTimeRange: e.target.value })}
                            className="w-full px-3 py-2 border border-[#e1e3e5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#008060] focus:border-transparent"
                        >
                            <option value="7days">Last 7 days</option>
                            <option value="30days">Last 30 days</option>
                            <option value="90days">Last 90 days</option>
                            <option value="1year">Last year</option>
                        </select>
                        <p className="text-xs text-[#6d7175] mt-1">Default time range for dashboard charts</p>
                    </div>
                </div>
            </div>

            {/* Quick Actions Customization */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <h3 className="text-base font-semibold text-[#202223] mb-4">Quick Actions</h3>
                <p className="text-sm text-[#6d7175] mb-4">Choose which quick action buttons to display</p>
                <div className="grid grid-cols-2 gap-4">
                    <Toggle
                        enabled={localSettings.dashboardQuickActionAddProduct !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardQuickActionAddProduct: val })}
                        label="Add Product"
                    />
                    <Toggle
                        enabled={localSettings.dashboardQuickActionViewOrders !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardQuickActionViewOrders: val })}
                        label="View Orders"
                    />
                    <Toggle
                        enabled={localSettings.dashboardQuickActionCustomers !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardQuickActionCustomers: val })}
                        label="Customers"
                    />
                    <Toggle
                        enabled={localSettings.dashboardQuickActionSettings !== false}
                        onChange={(val) => setLocalSettings({ ...localSettings, dashboardQuickActionSettings: val })}
                        label="Settings"
                    />
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-3 pt-4 border-t border-[#e1e3e5]">
                <Button
                    variant="outline"
                    onClick={() => setLocalSettings(settings)}
                >
                    Reset
                </Button>
                <Button
                    onClick={handleSaveSettings}
                    isLoading={isSaving}
                    className="min-w-[120px]"
                >
                    {saveSuccess ? (
                        <>
                            <Check size={16} className="mr-2" />
                            Saved!
                        </>
                    ) : (
                        'Save Changes'
                    )}
                </Button>
            </div>
        </div>
    );

    const renderDomainsSettings = () => (
        <div className="space-y-8 pb-10">
            {/* Hero Header Section */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-700 p-8 md:p-12 text-white shadow-2xl shadow-blue-200/50">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-xl">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                            <Globe size={12} className="text-blue-100" />
                            {t('settings.domains.title')}
                        </div>
                        <h2 className="mt-4 text-3xl md:text-4xl font-black tracking-tight">{t('settings.domains.title')}</h2>
                        <p className="mt-2 text-blue-100 text-lg font-medium opacity-90">{t('settings.domains.description')}</p>
                    </div>

                    <div className="hidden lg:block">
                        <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl shadow-inner">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-green-400/20 flex items-center justify-center text-green-300">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-blue-100 uppercase tracking-widest">{t('settings.domains.ssl_active')}</p>
                                    <p className="text-sm font-medium text-white">Cloudflare Edge & SSL</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left Side: Domain Config */}
                <div className="xl:col-span-2 space-y-8">
                    {/* Primary Domain Card */}
                    <div className="group relative rounded-[2rem] border border-gray-100 bg-white p-8 shadow-xl shadow-gray-100/50 transition-all hover:shadow-2xl hover:shadow-gray-200/50">
                        <div className="flex items-start justify-between">
                            <div className="space-y-1">
                                <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">{t('settings.domains.current_domain')}</h3>
                                <div className="flex items-center gap-3">
                                    <p className="text-2xl font-black text-gray-900 font-mono">
                                        {localSettings.storeName?.toLowerCase().replace(/\s+/g, '-')}.ender-store.com
                                    </p>
                                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-black text-blue-600 border border-blue-100 uppercase">
                                        Primary
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 font-medium mt-1">{t('settings.domains.default_domain')}</p>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(`https://${localSettings.storeName?.toLowerCase().replace(/\s+/g, '-')}.ender-store.com`, '_blank')}
                                className="h-10 w-10 rounded-xl p-0 hover:bg-gray-100"
                            >
                                <ExternalLink size={18} className="text-gray-400" />
                            </Button>
                        </div>
                    </div>

                    {/* Custom Domain Section */}
                    <div className="rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-100/50 overflow-hidden">
                        <div className="border-b border-gray-50 bg-gray-50/30 p-8">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm">
                                    <Link2 size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900">{t('settings.domains.custom_domain')}</h3>
                                    <p className="text-sm text-gray-500 font-medium">{t('settings.domains.custom_domain_desc')}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-8">
                            {domainStatus === 'not_connected' ? (
                                <div className="space-y-8">
                                    <div className="relative group">
                                        <div className="flex flex-col md:flex-row gap-4">
                                            <div className="relative flex-1">
                                                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                                    <Globe size={18} />
                                                </div>
                                                <input
                                                    type="text"
                                                    value={customDomain}
                                                    onChange={(e) => setCustomDomain(e.target.value)}
                                                    placeholder="www.yourstore.com"
                                                    className="w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 py-4 pl-12 pr-4 text-lg font-bold text-gray-900 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 placeholder:text-gray-400"
                                                />
                                            </div>
                                            <Button
                                                onClick={() => {
                                                    if (customDomain) {
                                                        setDomainStatus('pending');
                                                        setShowDNSInstructions(true);
                                                    }
                                                }}
                                                disabled={!customDomain}
                                                className="h-[60px] px-10 rounded-2xl bg-gray-900 text-white hover:bg-gray-800 transition-all font-black text-lg shadow-xl shadow-gray-900/10 active:scale-95"
                                            >
                                                {t('settings.domains.connect_domain')}
                                            </Button>
                                        </div>
                                        <p className="mt-4 text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 px-1">
                                            <Info size={14} /> {t('settings.domains.domain_name_help')}
                                        </p>
                                    </div>

                                    <div className="rounded-3xl bg-blue-50/50 border border-blue-100 p-6 flex items-start gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                                            <ShoppingBag size={20} />
                                        </div>
                                        <div className="space-y-3">
                                            <p className="text-sm font-black text-blue-900 uppercase tracking-wider">{t('settings.domains.need_domain')}</p>
                                            <p className="text-sm text-blue-800/80 leading-relaxed font-medium">{t('settings.domains.need_domain_desc')}</p>
                                            <div className="flex flex-wrap gap-2">
                                                {['Namecheap', 'GoDaddy', 'Google Domains', 'Hostinger'].map((provider) => (
                                                    <a
                                                        key={provider}
                                                        href="#"
                                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-blue-200 rounded-xl text-xs font-black text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-all shadow-sm"
                                                    >
                                                        {provider}
                                                        <ChevronRight size={12} />
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : domainStatus === 'pending' ? (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-8 bg-amber-50/50 border border-amber-100 rounded-[2rem]">
                                        <div className="flex items-center gap-5">
                                            <div className="relative">
                                                <div className="absolute inset-0 rounded-2xl bg-amber-400 animate-ping opacity-20" />
                                                <div className="relative h-16 w-16 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner">
                                                    <Timer size={32} />
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="text-2xl font-black text-gray-900">{customDomain}</h4>
                                                <p className="text-sm text-amber-700 font-bold uppercase tracking-widest">{t('settings.domains.pending_verification')}</p>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={() => {
                                                setIsVerifyingDomain(true);
                                                setTimeout(() => {
                                                    setIsVerifyingDomain(false);
                                                    setDomainStatus('verified');
                                                    toast('Domain verified and secured successfully!', 'success');
                                                }, 2500);
                                            }}
                                            disabled={isVerifyingDomain}
                                            className="h-14 px-8 rounded-2xl bg-amber-600 text-white hover:bg-amber-700 transition-all font-black shadow-lg shadow-amber-600/20 active:scale-95 flex items-center gap-2"
                                        >
                                            {isVerifyingDomain ? (
                                                <><Loader2 size={20} className="animate-spin" /> {t('settings.domains.verifying')}</>
                                            ) : (
                                                <>
                                                    <RefreshCcw size={20} />
                                                    {t('settings.domains.verify_now')}
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    {showDNSInstructions && (
                                        <div className="animate-in zoom-in-95 duration-700">
                                            <div className="mb-6 flex items-center justify-between">
                                                <div>
                                                    <h4 className="text-lg font-black text-gray-900">{t('settings.domains.dns_configuration')}</h4>
                                                    <p className="text-sm text-gray-500 font-medium">{t('settings.domains.dns_instructions')}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 rounded-full text-[10px] font-black text-green-700 border border-green-100 uppercase tracking-tighter">
                                                        <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                                        Propagation Optimized
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                {/* DNS Record Entry 1 */}
                                                <div className="group relative rounded-3xl border border-gray-100 bg-gray-50/50 p-6 transition-all hover:bg-white hover:shadow-xl hover:shadow-gray-100/50">
                                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                                                        <div>
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Type</p>
                                                            <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-black">A Record</span>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Host/Name</p>
                                                            <p className="text-sm font-black font-mono text-gray-800">@</p>
                                                        </div>
                                                        <div className="md:col-span-2">
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Points To / Value</p>
                                                            <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-2 group-hover:border-blue-200">
                                                                <p className="text-sm font-black font-mono text-blue-600">76.76.21.21</p>
                                                                <button onClick={() => handleCopy('76.76.21.21', 'IP Address')} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                                                    <Copy size={14} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* DNS Record Entry 2 */}
                                                <div className="group relative rounded-3xl border border-gray-100 bg-gray-50/50 p-6 transition-all hover:bg-white hover:shadow-xl hover:shadow-gray-100/50">
                                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                                                        <div>
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Type</p>
                                                            <span className="px-2.5 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-black">CNAME</span>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Host/Name</p>
                                                            <p className="text-sm font-black font-mono text-gray-800">www</p>
                                                        </div>
                                                        <div className="md:col-span-2">
                                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Points To / Value</p>
                                                            <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-2 group-hover:border-blue-200">
                                                                <p className="text-sm font-black font-mono text-blue-600">shops.ender-store.com</p>
                                                                <button onClick={() => handleCopy('shops.ender-store.com', 'CNAME Value')} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                                                    <Copy size={14} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-8 flex items-center gap-2 px-4 py-3 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                                                <RefreshCcw size={14} className="text-indigo-500" />
                                                <p className="text-xs font-bold text-indigo-700 select-none">
                                                    {t('settings.domains.dns_propagation')}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : domainStatus === 'verified' ? (
                                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-8 bg-green-50/50 border border-green-100 rounded-[2rem] shadow-sm">
                                        <div className="flex items-center gap-5">
                                            <div className="h-20 w-20 rounded-3xl bg-green-100 flex items-center justify-center text-green-600 shadow-inner">
                                                <Check size={40} className="stroke-[3]" />
                                            </div>
                                            <div>
                                                <h4 className="text-3xl font-black text-gray-900 tracking-tight">{customDomain}</h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-100 rounded-full text-[10px] font-black text-green-700 uppercase tracking-widest">
                                                        Active
                                                    </span>
                                                    <p className="text-sm text-green-700 font-bold tracking-tight">{t('settings.domains.domain_connected')}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            onClick={() => {
                                                setCustomDomain('');
                                                setDomainStatus('not_connected');
                                                setShowDNSInstructions(false);
                                            }}
                                            className="px-6 py-3 rounded-2xl text-red-500 font-black hover:bg-red-50 transition-all flex items-center gap-2"
                                        >
                                            <Trash2 size={18} />
                                            {t('settings.domains.remove_domain')}
                                        </Button>
                                    </div>

                                    {/* SSL Excellence Card */}
                                    <div className="group relative overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white p-8 shadow-xl shadow-gray-100/50">
                                        <div className="absolute top-0 right-0 h-32 w-32 bg-green-500/5 blur-3xl rounded-full" />
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="flex items-center gap-4">
                                                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white shadow-lg shadow-green-200">
                                                    <Lock size={28} />
                                                </div>
                                                <div>
                                                    <h4 className="text-xl font-black text-gray-900">{t('settings.domains.ssl_active')}</h4>
                                                    <p className="text-sm text-gray-500 font-medium">{t('settings.domains.ssl_desc')}</p>
                                                </div>
                                            </div>
                                            <div className="hidden sm:block text-right">
                                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Provider</p>
                                                <p className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                                                    <ShieldCheck size={16} className="text-green-500" />
                                                    Ender Secure Edge
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                                                <span className="text-sm font-bold text-gray-500">Validation System</span>
                                                <span className="text-sm font-black text-gray-900">DV Certificate</span>
                                            </div>
                                            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                                                <span className="text-sm font-bold text-gray-500">Encryption Level</span>
                                                <span className="text-sm font-black text-gray-900">AES-256 GCM</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    {/* Buy Domain Section */}
                    <div className="rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-100/50 overflow-hidden">
                        <div className="border-b border-gray-50 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 p-8">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                                    <ShoppingBag size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900">{t('settings.domains.buy_domain')}</h3>
                                    <p className="text-sm text-gray-500 font-medium">{t('settings.domains.buy_domain_desc')}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-8">
                            <div className="relative group mb-8">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="relative flex-1">
                                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                            <Search size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            value={domainSearch}
                                            onChange={(e) => setDomainSearch(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleDomainSearch()}
                                            placeholder={t('settings.domains.search_placeholder')}
                                            className="w-full rounded-2xl border-2 border-gray-100 bg-gray-50/50 py-4 pl-12 pr-4 text-lg font-bold text-gray-900 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 placeholder:text-gray-400"
                                        />
                                    </div>
                                    <Button
                                        onClick={handleDomainSearch}
                                        isLoading={isSearchingDomain}
                                        disabled={!domainSearch}
                                        className="h-[60px] px-10 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 transition-all font-black text-lg shadow-xl shadow-blue-600/20 active:scale-95"
                                    >
                                        {t('settings.domains.search_button')}
                                    </Button>
                                </div>
                            </div>

                            {/* Search Results */}
                            {searchResults.length > 0 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
                                    <div className="flex items-center justify-between px-2 mb-2">
                                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('settings.domains.search_results')}</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {searchResults.map((result) => (
                                            <div
                                                key={result.name}
                                                className={cn(
                                                    "group relative flex items-center justify-between p-5 rounded-3xl border transition-all",
                                                    result.available
                                                        ? "bg-white border-gray-100 hover:border-blue-200 hover:shadow-lg hover:shadow-gray-100/50"
                                                        : "bg-gray-50 border-gray-100 opacity-60 pointer-events-none"
                                                )}
                                            >
                                                <div className="flex flex-col">
                                                    <span className="text-lg font-black text-gray-900 font-mono tracking-tight">{result.name}</span>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className={cn(
                                                            "text-[10px] font-black uppercase px-2 py-0.5 rounded-full border",
                                                            result.available
                                                                ? "bg-green-50 text-green-700 border-green-100"
                                                                : "bg-red-50 text-red-700 border-red-100"
                                                        )}>
                                                            {result.available ? t('settings.domains.available') : t('settings.domains.unavailable')}
                                                        </span>
                                                        {result.available && (
                                                            <span className="text-xs font-bold text-gray-500">
                                                                ${result.price}{t('settings.domains.price_per_year')}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                {result.available && (
                                                    <Button
                                                        size="sm"
                                                        className="rounded-xl bg-gray-900 text-white hover:bg-blue-600 transition-colors font-black text-xs px-4"
                                                    >
                                                        {t('settings.domains.buy_now')}
                                                    </Button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Side: Settings & Help */}
                <div className="space-y-8">
                    {/* Feature Toggles */}
                    <div className="rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-100/50 overflow-hidden">
                        <div className="bg-gray-50/50 p-6 border-b border-gray-100">
                            <h3 className="text-base font-black text-gray-900 uppercase tracking-widest">{t('settings.domains.domain_settings')}</h3>
                        </div>
                        <div className="p-6 space-y-2">
                            <div className="group hover:bg-gray-50 rounded-2xl p-4 transition-all">
                                <Toggle
                                    enabled={localSettings.forceHTTPS !== false}
                                    onChange={(val) => setLocalSettings({ ...localSettings, forceHTTPS: val })}
                                    label={t('settings.domains.force_https')}
                                    description={t('settings.domains.force_https_desc')}
                                />
                            </div>
                            <div className="group hover:bg-gray-50 rounded-2xl p-4 transition-all">
                                <Toggle
                                    enabled={localSettings.redirectWWW !== false}
                                    onChange={(val) => setLocalSettings({ ...localSettings, redirectWWW: val })}
                                    label={t('settings.domains.redirect_www')}
                                    description={t('settings.domains.redirect_www_desc')}
                                />
                            </div>
                        </div>
                    </div>

                    {/* FAQ Quick Links */}
                    <div className="relative rounded-[2.5rem] bg-gray-900 p-8 text-white shadow-xl shadow-gray-900/10 overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-10 -mt-10 h-32 w-32 bg-blue-500/10 blur-[60px] rounded-full" />
                        <div className="relative z-10">
                            <h4 className="flex items-center gap-2 text-lg font-black tracking-tight mb-6 text-blue-400">
                                <HelpCircle size={24} />
                                {t('settings.domains.help_title')}
                            </h4>

                            <div className="space-y-6">
                                <div>
                                    <p className="text-sm font-black text-white leading-snug mb-2">{t('settings.domains.help_q1')}</p>
                                    <p className="text-xs text-gray-400 font-medium leading-relaxed">{t('settings.domains.help_a1')}</p>
                                </div>
                                <div className="h-px bg-gray-800" />
                                <div>
                                    <p className="text-sm font-black text-white leading-snug mb-2">{t('settings.domains.help_q2')}</p>
                                    <p className="text-xs text-gray-400 font-medium leading-relaxed">{t('settings.domains.help_a2')}</p>
                                </div>
                                <div className="h-px bg-gray-800" />
                                <div>
                                    <p className="text-sm font-black text-white leading-snug mb-2">{t('settings.domains.help_q3')}</p>
                                    <p className="text-xs text-gray-400 font-medium leading-relaxed">{t('settings.domains.help_a3')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'general': return renderGeneralSettings();

            case 'customization': return renderCustomizationSettings();
            case 'dashboard': return renderDashboardSettings();
            case 'users': return renderUsersSettings();
            case 'orders':
                return renderOrderSettings();
            case 'customers':
                return renderCustomerSettings();
            case 'inventory': return renderInventorySettings();
            case 'shipping': return renderShippingSettings();
            case 'checkout': return renderCheckoutSettings();
            case 'payments': return renderPaymentsSettings();
            case 'notifications': return renderNotificationsSettings();
            case 'marketing': return renderMarketingSettings();
            case 'domains': return renderDomainsSettings();
            case 'account': return (
                <div className="space-y-6">
                    {/* Profile Section */}
                    <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                        <h3 className="text-base font-semibold text-[#202223] mb-4">Profile</h3>
                        <div className="flex flex-col md:flex-row gap-6 items-start">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#e1e3e5] bg-[#f1f2f4] flex items-center justify-center relative shadow-inner">
                                    {isUploadingAvatar ? (
                                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
                                            <Loader2 size={24} className="animate-spin text-primary" />
                                        </div>
                                    ) : null}
                                    {profile?.avatar_url ? (
                                        <img src={profile.avatar_url} className="w-full h-full object-cover" alt="Avatar" />
                                    ) : (
                                        <User size={40} className="text-[#babfc3]" />
                                    )}
                                </div>
                                <button
                                    onClick={() => document.getElementById('account-avatar-upload')?.click()}
                                    disabled={isUploadingAvatar}
                                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full disabled:cursor-not-allowed"
                                    title="Update photo"
                                >
                                    {!isUploadingAvatar && <Upload size={20} className="text-white" />}
                                </button>
                                <input
                                    id="account-avatar-upload"
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        // Validation
                                        const validation = validateImage(file);
                                        if (!validation.valid) {
                                            toast(validation.error || 'Invalid image', 'error');
                                            return;
                                        }

                                        setIsUploadingAvatar(true);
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
                                                toast('Profile picture updated successfully', 'success');
                                            } else {
                                                // Both buckets failed, fallback to compressed base64
                                                console.warn('Falling back to compressed base64 avatar...');
                                                const compressedBase64 = await compressImage(file, 400, 0.7); // Smaller 400px width for avatar
                                                await updateProfile({ avatar_url: compressedBase64 });
                                                toast('Profile picture updated (Offline Mode)', 'info');
                                            }
                                        } catch (err: any) {
                                            console.error("Failed to update avatar:", err);
                                            toast(`Error: ${err.message}`, 'error');
                                        } finally {
                                            setIsUploadingAvatar(false);
                                            // Reset input
                                            if (e.target) {
                                                e.target.value = '';
                                            }
                                        }
                                    }}
                                />
                            </div>
                            <div className="flex-1 space-y-4 w-full">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Input
                                        label="Full Name"
                                        value={profile?.full_name || ''}
                                        onChange={(e) => updateProfile({ full_name: e.target.value })}
                                        placeholder="Enter your full name"
                                    />
                                    <Input
                                        label="Username"
                                        value={profile?.username || ''}
                                        onChange={(e) => updateProfile({ username: e.target.value })}
                                        placeholder="your_username"
                                    />
                                </div>
                                <Input
                                    label="Email Address"
                                    value={profile?.email_mapping || ''}
                                    disabled
                                    helpText="Email address cannot be changed."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Security Section */}
                    <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                        <h3 className="text-base font-semibold text-[#202223] mb-4">Security</h3>
                        <div className="py-4 border-t border-[#e1e3e5]">
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="font-medium text-[#202223]">Two-Step Authentication</span>
                                    <p className="text-sm text-[#6d7175] mt-1">
                                        {profile?.mfa_enabled ? "Active" : "Not active"}
                                    </p>
                                </div>
                                {!profile?.mfa_enabled && mfaStatus === 'IDLE' ? (
                                    <Button size="sm" onClick={startMfaEnrollment}>Turn on</Button>
                                ) : profile?.mfa_enabled && (
                                    <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setShowDisableMfaModal(true)}>
                                        Turn off
                                    </Button>
                                )}
                            </div>

                            {mfaStatus === 'VERIFYING' && (
                                <div className="mt-6 p-4 bg-[#f6f6f7] rounded-lg border border-[#e1e3e5]">
                                    <p className="mb-4 font-medium text-[#202223]">Scan QR Code</p>
                                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                                        <div className="bg-white p-3 rounded-xl border border-[#e1e3e5] shadow-sm">
                                            <img src={qrCode} className="w-32 h-32" alt="QR Code" />
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <p className="text-sm text-[#6d7175]">
                                                Scan this code with your authenticator app, then enter the 6-digit code below.
                                            </p>
                                            <div className="max-w-xs">
                                                <Input
                                                    label="Verification Code"
                                                    value={mfaCode}
                                                    onChange={e => setMfaCode(e.target.value.replace(/\D/g, ''))}
                                                    placeholder="000 000"
                                                    maxLength={6}
                                                />
                                            </div>
                                            {mfaError && <p className="text-red-500 text-sm">{mfaError}</p>}
                                            <div className="flex gap-2">
                                                <Button onClick={verifyMfaEnrollment}>Activate</Button>
                                                <Button variant="ghost" onClick={() => setMfaStatus('IDLE')}>Cancel</Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            );
            default: return (
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-12 text-center">
                    <div className="mx-auto w-12 h-12 bg-[#f1f2f4] rounded-full flex items-center justify-center mb-4">
                        <Settings2 className="text-[#babfc3]" />
                    </div>
                    <h3 className="text-lg font-medium text-[#202223]">Coming Soon</h3>
                    <p className="text-[#6d7175]">This settings section is under development.</p>
                </div>
            );
        }
    };

    return (
        <div className="flex flex-col gap-4 md:gap-6 max-w-[1400px] mx-auto w-full pb-20 px-4 sm:px-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-lg md:text-xl font-bold text-[#202223]">{t('settings.title')}</h1>
                <Button
                    onClick={handleSaveSettings}
                    disabled={isSaving}
                    className="shrink-0"
                >
                    {isSaving ? 'Saving' : (saveSuccess ? 'Saved' : 'Save')}
                </Button>
            </div>

            {/* Mobile Tab Navigation - Horizontal Scroll */}
            <div className="md:hidden -mx-3 sm:-mx-4 px-3 sm:px-4">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0",
                                activeTab === tab.id
                                    ? "bg-white text-[#202223] shadow-sm border border-[#e1e3e5]"
                                    : "text-[#5c5f62] hover:bg-[#f6f6f7] hover:text-[#202223] bg-[#f1f2f4]"
                            )}
                        >
                            <tab.icon size={16} className={cn(activeTab === tab.id ? "text-[#5c5f62]" : "text-[#8c9196]")} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                {/* Desktop Sidebar Navigation */}
                <nav className="hidden md:block md:w-56 lg:w-60 shrink-0">
                    <div
                        className="sticky top-6 transition-all duration-300 flex flex-col gap-1 z-30"
                    >
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left",
                                    activeTab === tab.id
                                        ? "bg-[#f1f2f4] text-[#202223]"
                                        : "text-[#5c5f62] hover:bg-[#f6f6f7] hover:text-[#202223]"
                                )}
                            >
                                <tab.icon size={18} className={cn(activeTab === tab.id ? "text-[#5c5f62]" : "text-[#8c9196]")} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </nav>
                <main className="flex-1 min-w-0">
                    {renderContent()}
                </main>
            </div>

            <Modal
                isOpen={showDisableMfaModal}
                onClose={() => setShowDisableMfaModal(false)}
                title="Disable Two-Factor Authentication"
                variant="danger"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowDisableMfaModal(false)}>Cancel</Button>
                        <Button
                            className="bg-red-600 hover:bg-red-700 border-none"
                            onClick={handleDisableMfa}
                            isLoading={isDisablingMfa}
                        >
                            Disable MFA
                        </Button>
                    </>
                }
            >
                <div className="flex items-start gap-4">
                    <div className="p-3 bg-red-500/10 rounded-xl text-red-500">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-white">Are you sure?</p>
                        <p className="text-sm mt-1">
                            Disabling Two-Factor Authentication makes your account less secure. You will no longer be prompted for a code when signing in.
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Chargily Settings Modal */}
            <Modal
                isOpen={showChargilyModal}
                onClose={() => setShowChargilyModal(false)}
                title="Chargily Pay Settings"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowChargilyModal(false)}>Cancel</Button>
                        <Button
                            onClick={() => {
                                setShowChargilyModal(false);
                                handleSaveSettings();
                            }}
                        >
                            Save
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div className="p-4 bg-blue-50 text-blue-700 rounded-lg text-sm border border-blue-100">
                        <p className="font-bold mb-1">About Chargily Pay</p>
                        Chargily Pay allows you to accept Edahabia and CIB card payments in Algeria.
                        You need to create an account at <a href="https://chargily.com" target="_blank" rel="noreferrer" className="underline">chargily.com</a> to get your API keys.
                    </div>

                    <div className="space-y-4">
                        <Input
                            label="API Key (Public Key)"
                            value={localSettings.chargilyApiKey || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, chargilyApiKey: e.target.value })}
                            placeholder="pk_test_..."
                            helpText="Found in your Chargily Dashboard > Developers > API Keys."
                        />

                        <Input
                            label="API Secret (Secret Key)"
                            type="password"
                            value={localSettings.chargilyApiSecret || ''}
                            onChange={(e) => setLocalSettings({ ...localSettings, chargilyApiSecret: e.target.value })}
                            placeholder="sk_test_..."
                            helpText="Keep this key secret. Do not share it."
                        />

                        <Input
                            label="Webhook URL"
                            value={localSettings.webhookUrl || `${window.location.origin}/api/webhooks/chargily`}
                            readOnly
                            helpText="Add this URL to your Chargily Dashboard > Webhooks."
                            className="bg-gray-50 text-gray-500 cursor-not-allowed"
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
}

