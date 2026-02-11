import React, { useState, useRef, useEffect } from 'react';
import { Palette, Sun, Moon, Check } from 'lucide-react';
import { useTheme, COLOR_PRESETS } from '../../context/ThemeContext';
import { Button } from '../ui/Button';

export const ThemeCustomizer: React.FC = () => {
    const { mode, setMode, primaryHue, setPrimaryHue } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <Button
                variant="outline"
                className="rounded-full h-10 w-10 p-0 border-white/10 text-text-muted hover:text-text-main"
                onClick={() => setIsOpen(!isOpen)}
                title="Customize Theme"
            >
                <Palette size={20} />
            </Button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 glass-panel p-4 z-50 animate-in fade-in zoom-in-95 duration-200 shadow-xl border border-white/10 backdrop-blur-xl">
                    <h3 className="text-sm font-semibold mb-4 text-text-main border-b border-white/10 pb-2">Theme Settings</h3>

                    <div className="space-y-5">
                        {/* Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-text-muted font-medium">Mode</span>
                            <div className="flex bg-bg-input rounded-lg p-1 border border-white/5">
                                <button
                                    onClick={() => setMode('light')}
                                    className={`p-1.5 rounded-md transition-all ${mode === 'light' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text-main hover:bg-white/5'}`}
                                    title="Light Mode"
                                >
                                    <Sun size={16} />
                                </button>
                                <button
                                    onClick={() => setMode('dark')}
                                    className={`p-1.5 rounded-md transition-all ${mode === 'dark' ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text-main hover:bg-white/5'}`}
                                    title="Dark Mode"
                                >
                                    <Moon size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Color Picker */}
                        <div>
                            <span className="text-sm text-text-muted font-medium block mb-3">Primary Color</span>
                            <div className="grid grid-cols-5 gap-2">
                                {COLOR_PRESETS.map((preset) => (
                                    <button
                                        key={preset.name}
                                        onClick={() => setPrimaryHue(preset.hue)}
                                        className={`h-8 w-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 ring-primary/50 relative border border-white/10 ${primaryHue === preset.hue ? 'ring-2 ring-primary ring-offset-2 ring-offset-bg-panel' : ''}`}
                                        style={{ backgroundColor: `hsl(${preset.hue}, 75%, 55%)` }}
                                        title={preset.name}
                                    >
                                        {primaryHue === preset.hue && (
                                            <Check size={14} className="text-white drop-shadow-md" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
