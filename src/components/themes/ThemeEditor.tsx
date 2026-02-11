import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { useScrollDirection } from '../../hooks/useScrollDirection';

// Toggle Component
const Toggle = ({ enabled, onChange, label, description }: { enabled: boolean; onChange: (val: boolean) => void; label: string; description?: string }) => (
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

interface ThemeEditorProps {
    localSettings: any;
    setLocalSettings: Dispatch<SetStateAction<any>>;
    onSave: () => void;
    isSaving: boolean;
    onCancel: () => void;
}

export default function ThemeEditor({ localSettings, setLocalSettings, onSave, isSaving, onCancel }: ThemeEditorProps) {
    const { t } = useTranslation();
    const scrollDirection = useScrollDirection();

    return (
        <div className="flex flex-col gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Theme Editor</h1>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={onCancel} className="font-medium">Exit</Button>
                    <Button onClick={onSave} isLoading={isSaving} className="font-bold px-6">Save Changes</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Theme Options */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Section 0: Presets */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Presets</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                {
                                    id: 'default',
                                    name: 'Classic Store',
                                    settings: {
                                        themeMode: 'light' as const,
                                        glassmorphism: false,
                                        cardStyle: 'bordered' as const,
                                        primaryColor: '#008060',
                                        dashboardBackground: 'none' as const,
                                        borderRadius: 8,
                                        buttonStyle: 'solid' as const,
                                        navigationStyle: 'sidebar' as const,
                                        animationLevel: 'full' as const
                                    }
                                },
                                {
                                    id: 'glassy-dark',
                                    name: 'Nova Dark',
                                    settings: {
                                        themeMode: 'dark' as const,
                                        glassmorphism: true,
                                        cardStyle: 'elevated' as const,
                                        primaryColor: '#8b5cf6',
                                        dashboardBackground: 'mesh' as const,
                                        borderRadius: 16,
                                        buttonStyle: 'soft' as const,
                                        navigationStyle: 'compact' as const,
                                        animationLevel: 'full' as const
                                    }
                                },
                                {
                                    id: 'enterprise',
                                    name: 'Enterprise',
                                    settings: {
                                        themeMode: 'light' as const,
                                        glassmorphism: false,
                                        cardStyle: 'flat' as const,
                                        primaryColor: '#1e293b',
                                        dashboardBackground: 'grid' as const,
                                        borderRadius: 4,
                                        buttonStyle: 'outline' as const,
                                        navigationStyle: 'topbar' as const,
                                        animationLevel: 'minimal' as const
                                    }
                                },
                                {
                                    id: 'bloom',
                                    name: 'Ocean Bloom',
                                    settings: {
                                        themeMode: 'light' as const,
                                        glassmorphism: true,
                                        cardStyle: 'elevated' as const,
                                        primaryColor: '#0ea5e9',
                                        dashboardBackground: 'dots' as const,
                                        borderRadius: 24,
                                        buttonStyle: 'soft' as const,
                                        navigationStyle: 'sidebar' as const,
                                        animationLevel: 'full' as const
                                    }
                                },
                                {
                                    id: 'nzxt',
                                    name: 'NZXT Pro',
                                    settings: {
                                        themeMode: 'dark' as const,
                                        glassmorphism: true,
                                        cardStyle: 'elevated' as const,
                                        primaryColor: '#8133ff',
                                        dashboardBackground: 'grid' as const,
                                        borderRadius: 12,
                                        buttonStyle: 'solid' as const,
                                        navigationStyle: 'compact' as const,
                                        animationLevel: 'full' as const,
                                        sidebarTransparency: 10,
                                        headerSticky: true
                                    }
                                },
                                {
                                    id: 'moonlight',
                                    name: 'Moonlight',
                                    settings: {
                                        themeMode: 'dark' as const,
                                        glassmorphism: true,
                                        cardStyle: 'flat' as const,
                                        primaryColor: '#38bdf8',
                                        dashboardBackground: 'mesh' as const,
                                        borderRadius: 20,
                                        buttonStyle: 'soft' as const,
                                        navigationStyle: 'sidebar' as const,
                                        animationLevel: 'full' as const
                                    }
                                }
                            ].map((preset) => (
                                <button
                                    key={preset.id}
                                    onClick={() => setLocalSettings({ ...localSettings, ...preset.settings })}
                                    className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-100 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                                >
                                    <div
                                        className="w-full aspect-video rounded-lg border border-gray-200 overflow-hidden relative shadow-sm transition-transform group-hover:scale-95"
                                        style={{ backgroundColor: preset.settings.themeMode === 'dark' ? '#141516' : '#f9fafb' }}
                                    >
                                        <div className="absolute top-0 left-0 w-2 h-full bg-gray-200/50" />
                                        <div className="mt-2 ml-4 w-8 h-1 rounded" style={{ backgroundColor: preset.settings.primaryColor }} />
                                        <div className="mt-2 ml-4 w-12 h-6 rounded border border-gray-300/30 bg-white/10" style={{ borderRadius: `${preset.settings.borderRadius / 4}px` }} />
                                    </div>
                                    <span className="text-xs font-bold text-gray-700 truncate w-full text-center">{preset.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Section 1: Mode & Presets */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">{t('settings.theme.mode_presets')}</h3>
                        <div className="grid grid-cols-3 gap-4">
                            <button
                                onClick={() => setLocalSettings({ ...localSettings, themeMode: 'light' })}
                                className={cn(
                                    "relative flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all text-left group hover:border-gray-300",
                                    (!localSettings.themeMode || localSettings.themeMode === 'light')
                                        ? "border-primary bg-primary/5"
                                        : "border-gray-100 bg-white"
                                )}
                            >
                                <div className="w-full aspect-[16/10] bg-gray-50 rounded-lg border border-gray-200 relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-8 bg-white border-b border-gray-200" />
                                    <div className="absolute top-12 left-4 w-16 h-2 bg-gray-300 rounded" />
                                </div>
                                <span className={cn(
                                    "font-bold text-sm",
                                    (!localSettings.themeMode || localSettings.themeMode === 'light') ? "text-primary" : "text-gray-500"
                                )}>{t('settings.theme.light_mode')}</span>
                            </button>

                            <button
                                onClick={() => setLocalSettings({ ...localSettings, themeMode: 'dark' })}
                                className={cn(
                                    "relative flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all text-left group hover:border-gray-300",
                                    localSettings.themeMode === 'dark'
                                        ? "border-primary bg-primary/5"
                                        : "border-gray-100 bg-white"
                                )}
                            >
                                <div className="w-full aspect-[16/10] bg-[#141516] rounded-lg border border-[#444] relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-8 bg-[#202123] border-b border-[#444]" />
                                    <div className="absolute top-12 left-4 w-16 h-2 bg-[#444] rounded" />
                                </div>
                                <span className={cn(
                                    "font-bold text-sm",
                                    localSettings.themeMode === 'dark' ? "text-primary" : "text-gray-500"
                                )}>{t('settings.theme.dark_mode')}</span>
                            </button>

                            <button
                                onClick={() => setLocalSettings({ ...localSettings, themeMode: 'system' })}
                                className={cn(
                                    "relative flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all text-left group hover:border-gray-300",
                                    (localSettings.themeMode === 'system')
                                        ? "border-primary bg-primary/5"
                                        : "border-gray-100 bg-white"
                                )}
                            >
                                <div className="w-full aspect-[16/10] bg-gray-50 rounded-lg border border-gray-200 relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1/2 h-full bg-gray-50" />
                                    <div className="absolute top-0 right-0 w-1/2 h-full bg-[#141516]" />
                                    <div className="absolute top-0 left-0 w-full h-8 bg-white border-b border-gray-200" />
                                    <div className="absolute top-12 left-4 w-16 h-2 bg-gray-300 rounded" />
                                </div>
                                <span className={cn(
                                    "font-bold text-sm",
                                    (localSettings.themeMode === 'system') ? "text-primary" : "text-gray-500"
                                )}>{t('settings.theme.system_mode')}</span>
                            </button>
                        </div>
                    </div>

                    {/* Section 2: Colors */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">{t('settings.theme.colors')}</h3>

                        <div className="space-y-6">
                            {/* Primary Brand Color */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.theme.primary_color')}</label>
                                <div className="flex flex-wrap gap-3">
                                    {[
                                        { name: 'Classic Green', value: '#008060' },
                                        { name: 'Royal Blue', value: '#2563EB' },
                                        { name: 'Indigo', value: '#4f46e5' },
                                        { name: 'Violet', value: '#7c3aed' },
                                        { name: 'Purple', value: '#9333ea' },
                                        { name: 'Fuchsia', value: '#c026d3' },
                                        { name: 'Pink', value: '#db2777' },
                                        { name: 'Rose', value: '#e11d48' },
                                        { name: 'Sunset', value: '#f43f5e' },
                                        { name: 'Orange', value: '#ea580c' },
                                        { name: 'Amber', value: '#d97706' },
                                        { name: 'Yellow', value: '#ca8a04' },
                                        { name: 'Lime', value: '#65a30d' },
                                        { name: 'Forest', value: '#166534' },
                                        { name: 'Emerald', value: '#059669' },
                                        { name: 'Teal', value: '#0d9488' },
                                        { name: 'Cyan', value: '#0891b2' },
                                        { name: 'Ocean', value: '#0ea5e9' },
                                        { name: 'Sky', value: '#0284c7' },
                                        { name: 'Blue', value: '#3b82f6' },
                                        { name: 'Indigo', value: '#6366f1' },
                                        { name: 'Deep Purple', value: '#6d28d9' },
                                        { name: 'Plum', value: '#67e8f9' },
                                        { name: 'Mint', value: '#6ee7b7' },
                                        { name: 'Gold', value: '#fbbf24' },
                                        { name: 'Bronze', value: '#a85507' },
                                        { name: 'Midnight', value: '#1e293b' },
                                        { name: 'Slate', value: '#475569' },
                                        { name: 'Charcoal', value: '#374151' },
                                        { name: 'Stone', value: '#78716c' },
                                        { name: 'Red', value: '#ef4444' },
                                        { name: 'Orange', value: '#f97316' },
                                    ].map((color) => (
                                        <button
                                            key={color.value}
                                            onClick={() => setLocalSettings({ ...localSettings, primaryColor: color.value })}
                                            className={cn(
                                                "w-8 h-8 rounded-full border border-gray-200 shadow-sm flex items-center justify-center transition-all hover:scale-110",
                                                localSettings.primaryColor === color.value ? "ring-2 ring-offset-2 ring-primary" : ""
                                            )}
                                            style={{ backgroundColor: color.value }}
                                            title={color.name}
                                        />
                                    ))}
                                    <input
                                        type="color"
                                        value={localSettings.primaryColor || '#008060'}
                                        onChange={(e) => setLocalSettings({ ...localSettings, primaryColor: e.target.value })}
                                        className="w-8 h-8 p-0 border-0 rounded-full overflow-hidden cursor-pointer"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Secondary/Accent Color */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">{t('settings.theme.accent_color')}</label>
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="w-16 h-16 rounded-xl border-2 border-gray-200 shadow-sm transition-transform hover:scale-105 cursor-pointer"
                                            style={{ backgroundColor: localSettings.secondaryColor || '#ffffff' }}
                                            onClick={() => document.getElementById('accent-color-input')?.click()}
                                        />
                                        <div className="flex-1">
                                            <input
                                                id="accent-color-input"
                                                type="color"
                                                value={localSettings.secondaryColor || '#ffffff'}
                                                onChange={(e) => setLocalSettings({ ...localSettings, secondaryColor: e.target.value })}
                                                className="w-full h-10 border border-gray-200 rounded-lg cursor-pointer"
                                            />
                                            <span className="text-xs text-gray-500 mt-1 block font-mono">{localSettings.secondaryColor || '#FFFFFF'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 4: Layout & Shape */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">{t('settings.theme.layout_shape')}</h3>

                        <div className="space-y-6">
                            {/* Border Radius */}
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-700">{t('settings.theme.corner_radius')}</label>
                                    <span className="text-sm text-gray-500">{localSettings.borderRadius}px</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="24"
                                    step="1"
                                    value={localSettings.borderRadius || 8}
                                    onChange={(e) => setLocalSettings({ ...localSettings, borderRadius: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                />
                                <div className="flex justify-between text-xs text-gray-400 mt-1">
                                    <span>{t('settings.theme.square')} (0px)</span>
                                    <span>{t('settings.theme.round')} (24px)</span>
                                </div>
                            </div>

                            {/* Button Style */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.theme.button_style')}</label>
                                <div className="flex gap-3">
                                    {['solid', 'outline', 'soft'].map((style) => (
                                        <button
                                            key={style}
                                            onClick={() => setLocalSettings({ ...localSettings, buttonStyle: style as any })}
                                            className={cn(
                                                "flex-1 px-4 py-2 border rounded-lg text-sm capitalize transition-all font-medium",
                                                localSettings.buttonStyle === style
                                                    ? "border-primary bg-primary/5 text-primary"
                                                    : "border-gray-200 hover:border-gray-300 text-gray-600"
                                            )}
                                        >
                                            {style}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 5: Advanced Theme Settings */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">{t('settings.theme.advanced')}</h3>

                        <div className="space-y-6">
                            {/* Card Style */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.theme.card_style')}</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { id: 'bordered', label: t('settings.theme.card_bordered') },
                                        { id: 'elevated', label: t('settings.theme.card_elevated') },
                                        { id: 'flat', label: t('settings.theme.card_flat') },
                                    ].map((style) => (
                                        <button
                                            key={style.id}
                                            onClick={() => setLocalSettings({ ...localSettings, cardStyle: style.id as any })}
                                            className={cn(
                                                "px-3 py-2 border rounded-lg text-sm transition-all text-center font-medium",
                                                localSettings.cardStyle === style.id
                                                    ? "border-primary bg-primary/5 text-primary"
                                                    : "border-gray-200 hover:border-gray-300 text-gray-600"
                                            )}
                                        >
                                            {style.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2 pt-4 border-t border-gray-50">
                                {/* Glassmorphism Toggle */}
                                <Toggle
                                    enabled={localSettings.glassmorphism}
                                    onChange={(val) => setLocalSettings({ ...localSettings, glassmorphism: val })}
                                    label={t('settings.theme.glassmorphism')}
                                    description={t('settings.theme.glass_desc')}
                                />

                                {/* Sticky Header Toggle */}
                                <Toggle
                                    enabled={localSettings.headerSticky}
                                    onChange={(val) => setLocalSettings({ ...localSettings, headerSticky: val })}
                                    label={t('settings.theme.header_sticky')}
                                />

                                {/* Page Transitions Toggle */}
                                <Toggle
                                    enabled={localSettings.pageTransitions}
                                    onChange={(val) => setLocalSettings({ ...localSettings, pageTransitions: val })}
                                    label={t('settings.theme.page_transitions')}
                                />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Right Column: Live Preview */}
                <div className="space-y-4 md:space-y-6">
                    <div
                        className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 lg:sticky transition-all duration-300 z-30"
                        style={{ top: scrollDirection === 'down' ? '2rem' : '6rem' }}
                    >
                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                            Preview
                        </h3>
                        <div
                            className="border border-[#e1e3e5] rounded-xl overflow-hidden shadow-sm transition-all duration-300"
                            style={{
                                backgroundColor: localSettings.pageBackgroundColor || (localSettings.themeMode === 'dark' ? '#0b0c0d' : '#f1f2f4'),
                                fontFamily: localSettings.fontFamily === 'serif' ? 'serif' : localSettings.fontFamily === 'mono' ? 'monospace' : 'inherit',
                                fontSize: localSettings.fontSize === 'sm' ? '12px' : localSettings.fontSize === 'lg' ? '16px' : '14px',
                                color: localSettings.fontColor
                            }}
                        >
                            {/* Dummy Header */}
                            <div
                                className={cn(
                                    "h-10 border-b flex items-center px-4 transition-colors duration-500",
                                    localSettings.headerSticky ? "sticky top-0 z-10" : ""
                                )}
                                style={{
                                    backgroundColor: localSettings.headerBackgroundColor || (localSettings.themeMode === 'dark' ? (localSettings.glassmorphism ? 'rgba(32, 33, 35, 0.8)' : '#141516') : (localSettings.glassmorphism ? 'rgba(255, 255, 255, 0.8)' : '#ffffff')),
                                    borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#444' : '#e1e3e5'),
                                    backdropFilter: localSettings.glassmorphism ? 'blur(8px)' : 'none',
                                    justifyContent: localSettings.logoAlignment === 'center' ? 'center' : localSettings.logoAlignment === 'right' ? 'flex-end' : 'flex-start'
                                }}
                            >
                                <div className="w-16 h-2 rounded bg-gray-200 opacity-50" />
                            </div>

                            {/* Dummy Sidebar & Content */}
                            <div className="flex h-80 relative overflow-hidden">
                                {/* Background Pattern Simulation */}
                                <div className="absolute inset-0 z-0 pointer-events-none opacity-20"
                                    style={{
                                        backgroundImage: localSettings.dashboardBackground === 'grid' ? 'radial-gradient(#000 0.5px, transparent 0.5px), radial-gradient(#000 0.5px, transparent 0.5px)' : localSettings.dashboardBackground === 'dots' ? 'radial-gradient(#000 1px, transparent 1px)' : localSettings.dashboardBackground === 'mesh' ? 'linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%)' : 'none',
                                        backgroundSize: localSettings.dashboardBackground === 'grid' ? '10px 10px' : localSettings.dashboardBackground === 'dots' ? '15px 15px' : 'none'
                                    }}
                                />

                                <div
                                    className="border-r hidden md:flex flex-col items-center py-4 gap-3 transition-all duration-500 z-10"
                                    style={{
                                        width: `${(localSettings.sidebarWidth || 240) / 4}px`,
                                        backgroundColor: localSettings.sidebarBackgroundColor || (localSettings.themeMode === 'dark' ? '#141516' : '#fff'),
                                        borderColor: localSettings.themeMode === 'dark' ? '#444' : '#e1e3e5',
                                        backdropFilter: localSettings.glassmorphism ? 'blur(8px)' : 'none',
                                        opacity: 1 - ((localSettings.sidebarTransparency || 0) / 100)
                                    }}
                                >
                                    <div className="w-2/3 h-4 rounded bg-gray-200 opacity-20" />
                                    <div className="w-2/3 h-4 rounded bg-gray-200 opacity-20" />
                                    <div
                                        className="w-8 h-8 rounded flex items-center justify-center text-white text-[10px] shadow-sm transform transition-transform hover:scale-110"
                                        style={{ backgroundColor: localSettings.primaryColor, borderRadius: `${localSettings.borderRadius}px` }}
                                    >
                                        B
                                    </div>
                                </div>

                                <div className="flex-1 p-4 overflow-hidden relative z-10">
                                    <div
                                        className={cn(
                                            "p-4 border transition-all duration-300 space-y-3 max-w-xs mx-auto mt-2",
                                            localSettings.cardStyle === 'elevated' ? "shadow-lg scale-100" : "shadow-sm",
                                            localSettings.cardStyle === 'flat' ? "border-transparent bg-transparent" : "",
                                            localSettings.tableStyle === 'zebra' ? "divide-y divide-gray-100" : ""
                                        )}
                                        style={{
                                            backgroundColor: localSettings.cardStyle === 'flat' ? 'transparent' : (localSettings.panelBackgroundColor || (localSettings.themeMode === 'dark' ? (localSettings.glassmorphism ? 'rgba(32, 33, 35, 0.8)' : '#141516') : (localSettings.glassmorphism ? 'rgba(255, 255, 255, 0.8)' : '#ffffff'))),
                                            borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#444' : '#e1e3e5'),
                                            borderRadius: `${localSettings.borderRadius}px`,
                                            backdropFilter: localSettings.glassmorphism && localSettings.cardStyle !== 'flat' ? 'blur(12px)' : 'none',
                                        }}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="w-full">
                                                <div className="font-bold text-xs" style={{ color: localSettings.fontColor }}>Premium Dashboard</div>
                                                <div className="w-full h-1 bg-gray-100/50 rounded-full mt-2 overflow-hidden">
                                                    <div className="h-full w-2/3 transition-all duration-1000" style={{ backgroundColor: localSettings.primaryColor }} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            {[1, 2].map(i => (
                                                <div key={i} className={cn(
                                                    "p-2 rounded text-[10px] flex justify-between",
                                                    localSettings.tableStyle === 'zebra' && i % 2 === 0 ? "bg-gray-50/50" : ""
                                                )}>
                                                    <div className="w-12 h-2 bg-gray-200 rounded opacity-50" />
                                                    <div className="w-8 h-2 bg-gray-200 rounded opacity-50" />
                                                </div>
                                            ))}
                                        </div>

                                        <div className="pt-2 grid grid-cols-2 gap-2">
                                            <button
                                                className={cn(
                                                    "text-[10px] px-2 py-1.5 rounded font-medium transition-all transform hover:scale-105",
                                                    localSettings.buttonStyle === 'solid' ? "text-white shadow-sm" : "",
                                                    localSettings.buttonStyle === 'outline' ? "bg-transparent border" : "",
                                                    localSettings.buttonStyle === 'soft' ? "bg-opacity-20" : ""
                                                )}
                                                style={{
                                                    backgroundColor: localSettings.buttonStyle === 'outline' ? 'transparent' : (localSettings.buttonStyle === 'soft' ? `${localSettings.primaryColor}20` : localSettings.primaryColor),
                                                    borderColor: localSettings.primaryColor,
                                                    color: localSettings.buttonStyle === 'solid' ? '#fff' : localSettings.primaryColor,
                                                    borderRadius: `${localSettings.borderRadius}px`
                                                }}
                                            >
                                                Apply
                                            </button>
                                            <button
                                                className="text-[10px] px-2 py-1.5 rounded font-medium w-full border hover:bg-gray-50 transition-colors"
                                                style={{
                                                    borderColor: localSettings.borderColor || (localSettings.themeMode === 'dark' ? '#444' : '#e1e3e5'),
                                                    color: localSettings.fontColor,
                                                    borderRadius: `${localSettings.borderRadius}px`
                                                }}
                                            >
                                                Reset
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-4 text-center">
                            {t('settings.theme.preview_desc')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
