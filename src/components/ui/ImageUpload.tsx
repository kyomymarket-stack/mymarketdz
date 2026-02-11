import React, { useRef, useState } from 'react';
import { Upload, X, Loader2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { compressImage, validateImage } from '../../lib/image-utils';
import { useToast } from '../../context/ToastContext';

interface ImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
    onRemove?: () => void;
    bucket?: string;
    pathPrefix?: string;
    label?: string;
    aspectRatio?: 'square' | 'video' | 'auto';
    className?: string;
    disabled?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
    value,
    onChange,
    onRemove,
    bucket = 'product-images',
    pathPrefix = 'products',
    label,
    aspectRatio = 'square',
    className,
    disabled = false
}) => {
    const [isUploading, setIsUploading] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Reset input value to allow selecting same file again
        e.target.value = '';

        const validation = validateImage(file);
        if (!validation.valid) {
            toast(validation.error || 'Invalid image', 'error');
            return;
        }

        setIsUploading(true);

        try {
            // Always prepare compressed version as fallback
            const compressedBase64 = await compressImage(file, 1200, 0.82);

            const fileExt = file.name.split('.').pop() || 'jpg';
            const fileName = `${pathPrefix}-${Date.now()}.${fileExt}`;

            // Try Supabase first
            const { error: uploadError } = await supabase.storage
                .from(bucket)
                .upload(fileName, file);

            if (!uploadError) {
                const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
                onChange(data.publicUrl);
                toast('Image uploaded to cloud', 'success');
            } else {
                // Fallback to compressed base64
                console.warn('Supabase storage error (fallback to base64):', uploadError);
                onChange(compressedBase64);
                toast('Image saved locally (Cloud unavailable)', 'info');
            }
        } catch (error) {
            console.error('Upload failed:', error);
            toast('Failed to process image', 'error');
        } finally {
            setIsUploading(false);
        }
    };

    const triggerSelect = () => {
        if (!disabled && !isUploading) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className={cn("space-y-2", className)}>
            {label && <label className="text-sm font-semibold text-text-main ml-1">{label}</label>}

            <div
                className={cn(
                    "relative group cursor-pointer transition-all duration-300 rounded-2xl overflow-hidden border-2 border-dashed",
                    aspectRatio === 'square' && "aspect-square",
                    aspectRatio === 'video' && "aspect-video",
                    aspectRatio === 'auto' && "min-h-[200px]",
                    isHovered ? "border-primary bg-primary/5 shadow-lg scale-[1.01]" : "border-border-subtle bg-bg-surface",
                    disabled && "opacity-50 cursor-not-allowed grayscale",
                    value ? "border-solid" : "border-dashed"
                )}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={triggerSelect}
            >
                {/* Background Image Preview */}
                {value ? (
                    <div className="absolute inset-0 z-0">
                        <img
                            src={value}
                            alt="Preview"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className={cn(
                            "absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 transition-opacity flex items-center justify-center gap-3 z-10",
                            isHovered && "opacity-100"
                        )}>
                            <div className="p-3 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-xl">
                                <Upload size={24} />
                            </div>
                            {onRemove && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemove();
                                    }}
                                    className="p-3 rounded-full bg-red-500/80 backdrop-blur-md border border-red-400 text-white shadow-xl hover:bg-red-500"
                                >
                                    <X size={24} />
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-0">
                        <div className={cn(
                            "w-16 h-16 rounded-3xl flex items-center justify-center mb-4 transition-all duration-300",
                            isHovered ? "bg-primary text-white scale-110 rotate-3 shadow-xl" : "bg-primary/10 text-primary"
                        )}>
                            <ImageIcon size={32} />
                        </div>
                        <p className="font-bold text-text-main text-lg mb-1">Click to upload</p>
                        <p className="text-sm text-text-muted">High resolution images supported (PNG, JPG)</p>
                    </div>
                )}

                {/* Upload Overlay */}
                {isUploading && (
                    <div className="absolute inset-0 z-20 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
                        <div className="relative">
                            <Loader2 size={48} className="text-primary animate-spin" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-primary">UI</span>
                            </div>
                        </div>
                        <p className="mt-4 font-bold text-primary animate-pulse">Processing Media...</p>
                    </div>
                )}

                {/* Hidden File Input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileSelect}
                    disabled={disabled || isUploading}
                />
            </div>

            {/* Success Label if value exists and not uploading */}
            {value && !isUploading && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-bold w-fit animate-slide-up border border-emerald-100/50">
                    <CheckCircle2 size={12} />
                    <span>READY FOR PUBLISH</span>
                </div>
            )}
        </div>
    );
};
