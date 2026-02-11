import React, { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string | React.ReactNode
    error?: string
    helpText?: string
    icon?: React.ReactNode
    outsideIcon?: boolean
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    helpText,
    className = '',
    id,
    type,
    icon,
    outsideIcon = false,
    ...props
}) => {
    const [showPassword, setShowPassword] = useState(false)
    const [isFocused, setIsFocused] = useState(false)
    const inputId = id || props.name || Math.random().toString(36).substring(2, 9)

    const isPassword = type === 'password'
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

    const renderInput = () => (
        <div className="relative flex-1">
            {icon && !outsideIcon && (
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none flex items-center justify-center">
                    {icon}
                </div>
            )}
            <input
                id={inputId}
                type={inputType}
                onFocus={(e) => {
                    setIsFocused(true)
                    props.onFocus?.(e)
                }}
                onBlur={(e) => {
                    setIsFocused(false)
                    props.onBlur?.(e)
                }}
                className={cn(
                    "w-full px-4 py-3 bg-[#f8f9fa] border border-[#e1e3e5] rounded-xl",
                    "text-[#202223] text-base placeholder:text-[#a0a6ac] placeholder:font-normal placeholder:opacity-100",
                    "focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 transition-all duration-200",
                    "shadow-[0_1px_2px_rgba(0,0,0,0.02)]",
                    icon && !outsideIcon ? "pl-12" : "",
                    error ? 'border-[#d82c0d] focus:ring-[#d82c0d]/5 focus:border-[#d82c0d]' : '',
                    isPassword ? 'pr-12' : '',
                    className
                )}
                {...props}
            />
            {isPassword && (
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5c5f62] hover:text-[#202223] transition-colors p-2"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            )}
        </div>
    )

    return (
        <div className="flex flex-col gap-1.5 mb-5 group">
            {label && (
                <label
                    htmlFor={inputId}
                    className={cn(
                        "text-sm font-bold text-[#202223] transition-colors duration-200",
                        isFocused ? "text-primary" : "text-[#202223]"
                    )}
                >
                    {label}
                </label>
            )}

            <div className="flex items-center gap-3">
                {icon && outsideIcon && (
                    <div className={cn(
                        "w-12 h-12 rounded-xl bg-gray-50/50 border border-[#e1e3e5] flex items-center justify-center text-gray-400 transition-all duration-300 shadow-sm",
                        isFocused ? "border-primary/50 text-primary bg-primary/5 shadow-md shadow-primary/5 scale-105" : ""
                    )}>
                        {icon}
                    </div>
                )}
                {renderInput()}
            </div>

            {error && (
                <span className="text-sm text-[#d82c0d] flex items-center gap-1.5 mt-1 font-medium animate-in fade-in slide-in-from-top-1">
                    <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current"><path d="M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-1-8h2V6H9v4zm0 4h2v-2H9v2z" /></svg>
                    {error}
                </span>
            )}
            {helpText && !error && (
                <span className="text-xs text-[#6d7175] mt-1 font-medium italic">
                    {helpText}
                </span>
            )}
        </div>
    )
}
