import { useTranslation } from 'react-i18next';
import { cn } from '../lib/utils';

const languages = [
    { code: 'en', name: 'EN', fullName: 'English', dir: 'ltr', flagCode: 'gb' },
    { code: 'fr', name: 'FR', fullName: 'Français', dir: 'ltr', flagCode: 'fr' },
    { code: 'ar', name: 'AR', fullName: 'العربية', dir: 'rtl', flagCode: 'dz' },
];

interface LanguageSwitcherProps {
    variant?: 'light' | 'dark';
}

export default function LanguageSwitcher({ variant = 'dark' }: LanguageSwitcherProps) {
    const { i18n } = useTranslation();

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <div className={cn(
            "flex p-1 rounded-xl border transition-all duration-300",
            variant === 'dark'
                ? "bg-white/5 backdrop-blur-md border-white/10 shadow-inner"
                : "bg-gray-100 border-gray-200 shadow-sm"
        )}>
            {languages.map((lang) => {
                const isActive = i18n.language?.startsWith(lang.code);
                return (
                    <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={cn(
                            "relative px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 flex items-center gap-2",
                            isActive
                                ? "bg-primary text-white shadow-lg scale-105"
                                : variant === 'dark'
                                    ? "text-white/60 hover:text-white hover:bg-white/5"
                                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-200/50"
                        )}
                        title={lang.fullName}
                    >
                        <img
                            src={`https://flagcdn.com/w40/${lang.flagCode}.png`}
                            srcSet={`https://flagcdn.com/w80/${lang.flagCode}.png 2x`}
                            width="20"
                            alt={lang.name}
                            className="rounded-[2px] object-cover h-3.5 w-5 shadow-sm"
                        />
                        <span>{lang.name}</span>
                        {isActive && (
                            <div className={cn(
                                "absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full",
                                variant === 'dark' ? "bg-white" : "bg-primary"
                            )} />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
