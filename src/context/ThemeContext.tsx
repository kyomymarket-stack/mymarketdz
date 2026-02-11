import React, { createContext, useContext, useState, useEffect } from 'react';

// Define the available styling options
export type ThemeMode = 'dark' | 'light' | 'system';

// Predefined color palettes (Hues)
export const COLOR_PRESETS = [
    { name: 'Passion Red', hue: 0 },
    { name: 'Sunset Orange', hue: 25 },
    { name: 'Amber Glow', hue: 45 },
    { name: 'Lime Zest', hue: 80 },
    { name: 'Emerald Green', hue: 150 },
    { name: 'Teal Dream', hue: 180 },
    { name: 'Ocean Blue', hue: 210 },
    { name: 'Indigo Night', hue: 235 },
    { name: 'Royal Purple', hue: 270 },
    { name: 'Violet Velvet', hue: 285 },
    { name: 'Magenta Pink', hue: 320 },
    { name: 'Deep Rose', hue: 345 },
];

interface ThemeContextType {
    mode: ThemeMode;
    toggleMode: () => void;
    setMode: (mode: ThemeMode) => void;
    primaryHue: number;
    setPrimaryHue: (hue: number) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [mode, setMode] = useState<ThemeMode>(() => {
        const saved = localStorage.getItem('theme_mode');
        return (saved as ThemeMode) || 'system';
    });

    const [primaryHue, setPrimaryHueState] = useState<number>(() => {
        const saved = localStorage.getItem('theme_hue');
        return saved ? parseInt(saved, 10) : 0;
    });

    // Apply the theme class to the html element
    useEffect(() => {
        const root = document.documentElement;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const applyTheme = (currentMode: ThemeMode) => {
            root.classList.remove('dark', 'light');

            let actualMode: 'dark' | 'light';
            if (currentMode === 'system') {
                actualMode = mediaQuery.matches ? 'dark' : 'light';
            } else {
                actualMode = currentMode;
            }

            root.classList.add(actualMode);
            root.setAttribute('data-theme', actualMode);
            localStorage.setItem('theme_mode', currentMode);
        };

        applyTheme(mode);

        const handleChange = () => {
            if (mode === 'system') {
                applyTheme('system');
            }
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, [mode]);

    // Apply the primary hue variable
    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--hue-primary', primaryHue.toString());
        localStorage.setItem('theme_hue', primaryHue.toString());
    }, [primaryHue]);

    const toggleMode = () => {
        setMode(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const setPrimaryHue = (hue: number) => {
        setPrimaryHueState(hue);
    };

    return (
        <ThemeContext.Provider value={{ mode, toggleMode, setMode, primaryHue, setPrimaryHue }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
