import React from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { cn } from '../../lib/utils';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    containerClassName?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
    className,
    containerClassName,
    ...props
}) => {
    const { settings } = useStore();

    return (
        <div className={cn("relative flex-1", containerClassName)}>
            <input
                type="text"
                className={cn(
                    "w-full bg-[var(--bg-panel)] border border-[var(--border-panel)] text-[var(--text-main)] rounded-lg py-2 sm:py-1.5 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all",
                    className
                )}
                style={{
                    paddingLeft: settings.logoUrl ? '48px' : '44px',
                    ...(settings.logoUrl ? {
                        backgroundImage: `url(${settings.logoUrl})`,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'left 14px center',
                        backgroundSize: '20px 20px'
                    } : {})
                }}
                {...props}
            />
            {!settings.logoUrl && (
                <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none opacity-60"
                    size={16}
                />
            )}
        </div>
    );
};
