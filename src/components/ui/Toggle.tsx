import React from 'react'
import { Switch } from '@headlessui/react'

interface ToggleProps {
    enabled: boolean
    onChange: (enabled: boolean) => void
    label?: string
    description?: string
    disabled?: boolean
}

export const Toggle: React.FC<ToggleProps> = ({
    enabled,
    onChange,
    label,
    description,
    disabled = false
}) => {
    return (
        <Switch.Group>
            <div className="flex items-center justify-between">
                {(label || description) && (
                    <Switch.Label className="mr-4 cursor-pointer">
                        {label && <span className="text-sm font-medium text-gray-900 block">{label}</span>}
                        {description && <span className="text-xs text-gray-500 block mt-0.5">{description}</span>}
                    </Switch.Label>
                )}
                <Switch
                    checked={enabled}
                    onChange={onChange}
                    disabled={disabled}
                    className={`${enabled ? 'bg-black' : 'bg-gray-200'}
            relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2  focus-visible:ring-white focus-visible:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    <span className="sr-only">Use setting</span>
                    <span
                        aria-hidden="true"
                        className={`${enabled ? 'translate-x-5' : 'translate-x-0'}
              pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out`}
                    />
                </Switch>
            </div>
        </Switch.Group>
    )
}
