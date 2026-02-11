import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'rect' | 'circle';
    width?: string | number;
    height?: string | number;
    shimmer?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
    className,
    variant = 'rect',
    width,
    height,
    shimmer = true
}) => {
    return (
        <div
            className={cn(
                "bg-gray-200 animate-pulse",
                shimmer && "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
                variant === 'text' && "h-4 w-full rounded",
                variant === 'rect' && "rounded-lg",
                variant === 'circle' && "rounded-full",
                className
            )}
            style={{
                width: width,
                height: height
            }}
        />
    );
};
