import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
    size?: 'sm' | 'md' | 'lg' | 'icon'
    isLoading?: boolean
    fullWidth?: boolean
    children?: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    fullWidth = false,
    className = '',
    disabled,
    ...props
}) => {
    // Polaris-like Base Styles
    const baseStyles = 'inline-flex items-center justify-center transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed font-medium focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary/60'

    const variants = {
        primary: 'bg-[var(--primary)] text-[var(--primary-content)] hover:bg-[var(--primary-hover)] shadow-sm active:opacity-90 rounded-lg border border-transparent',
        secondary: 'bg-[var(--bg-panel)] text-[var(--text-main)] border border-[var(--border-panel)] shadow-sm hover:bg-[var(--bg-app)] rounded-lg',
        outline: 'bg-transparent border border-[#babfc3] text-[var(--text-main)] hover:bg-[var(--bg-app)] rounded-lg',
        ghost: 'bg-transparent text-[var(--text-main)] hover:bg-[var(--bg-app)] rounded-lg border border-transparent'
    }

    const sizes = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base',
        icon: 'p-2',
    }

    const sizeClass = sizes[size] || sizes.md
    const widthStyles = fullWidth ? 'w-full' : ''

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizeClass} ${widthStyles} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
            ) : null}
            {children}
        </button>
    )
}
