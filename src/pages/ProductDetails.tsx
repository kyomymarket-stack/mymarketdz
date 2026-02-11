import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Toggle } from '../components/ui/Toggle';
import {
    ArrowLeft, Edit2, Save, X, Loader2, Image as ImageIcon, Plus,
    Trash2, Grid, LayoutGrid, ChevronLeft, ChevronRight, XCircle,
    Percent, Package, DollarSign, Layers, Eye, GripVertical, ChevronDown,
    Copy, Search, Settings2, Sparkles, Layout
} from 'lucide-react';
import { Skeleton } from '../components/ui/Skeleton';
import { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { ImageUpload } from '../components/ui/ImageUpload';
import { compressImage, validateImage } from '../lib/image-utils';

import { motion, AnimatePresence } from 'framer-motion';
import type { Product, ProductOption, ProductVariant } from '../types';
import { AIDesignAssistant } from '../components/products/AIDesignAssistant';

const getColorSwatch = (color: string) => {
    const colors: Record<string, string> = {
        'Beige': '#D5C4A1',
        'Black': '#1A1A1A',
        'Gray': '#8E8E93',
        'White': '#FFFFFF',
        'Red': '#E02020',
        'Blue': '#007AFF',
        'Green': '#34C759',
        'Yellow': '#FFCC00',
        'Brown': '#A2845E',
        'Orange': '#FF9500',
        'Pink': '#FF2D55',
        'Purple': '#AF52DE',
        'Navy': '#000080',
        'Cyan': '#5AC8FA',
        'Indigo': '#5856D6',
        'Teal': '#5FB3B3',
    };
    // If it's a known color name, return the hex, otherwise try returning the name itself if it's a valid hex/color string
    return colors[color] || (color.startsWith('#') ? color : '#E5E7EB');
};

export default function ProductDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { settings } = useStore();
    const { t } = useTranslation();
    const { toast } = useToast();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState<Partial<Product>>({});

    const [isUploadingDesc, setIsUploadingDesc] = useState(false);
    const [descriptionImages, setDescriptionImages] = useState<string[]>([]);

    const descImageInputRef = useRef<HTMLInputElement>(null);
    const [imageLayoutMode, setImageLayoutMode] = useState<'grid' | 'masonry' | 'carousel'>('grid');
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    const [variantGrouping, setVariantGrouping] = useState<string>('');
    const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
    const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(true);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        if (!id) return;
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching product:', error);
        } else {
            setProduct(data);
            setFormData(data);
            // Initialize description images from stored data
            if (data.description_images) {
                setDescriptionImages(data.description_images);
            }
        }
        setLoading(false);
    };

    // Add a description image
    const addDescriptionImage = (url: string) => {
        const newImages = [...descriptionImages, url];
        setDescriptionImages(newImages);
        setFormData({ ...formData, description_images: newImages });
    };

    // Remove a description image
    const removeDescriptionImage = (index: number) => {
        const newImages = descriptionImages.filter((_, i) => i !== index);
        setDescriptionImages(newImages);
        setFormData({ ...formData, description_images: newImages });
    };

    const handleDescriptionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Reset input
        e.target.value = '';

        const validation = validateImage(file);
        if (!validation.valid) {
            alert(validation.error);
            return;
        }

        setIsUploadingDesc(true);

        try {
            // Always prepare compressed version as fallback
            const compressedBase64 = await compressImage(file, 1200, 0.82);

            const fileExt = file.name.split('.').pop() || 'jpg';
            const fileName = `desc-${Date.now()}.${fileExt}`;

            // Try Supabase first
            const { error: uploadError } = await supabase.storage
                .from('product-images')
                .upload(fileName, file);

            if (!uploadError) {
                const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
                addDescriptionImage(data.publicUrl);
            } else {
                console.warn('Supabase storage error (fallback to base64):', uploadError);
                addDescriptionImage(compressedBase64);
            }
        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Failed to upload image');
        } finally {
            setIsUploadingDesc(false);
        }
    };

    const handleSave = async () => {
        if (!id || !formData) return;
        setIsSaving(true);
        try {
            // Strip out fields that shouldn't be updated or might cause issues
            const { id: _id, created_at, updated_at, has_variants, ...updateData } = formData as any;

            const { error } = await supabase
                .from('products')
                .update(updateData)
                .eq('id', id);

            if (error) throw error;

            // Merge with local state to ensure UI updates
            setProduct({ ...product, ...formData } as Product);
            setIsEditing(false);

            // Re-fetch to be safe and get DB defaults
            fetchProduct();
        } catch (error) {
            console.error('Error updating product:', error);
            const errorMessage = (error as any).message || 'Failed to update product';
            alert(`Error: ${errorMessage}`);
        } finally {
            setIsSaving(false);
        }
    };

    const generateVariants = (options: ProductOption[]) => {
        if (!options.length) return [];

        const combinations = options.reduce((acc, option) => {
            const result: any[] = [];
            const values = option.values.length ? option.values : ['Default'];

            if (acc.length === 0) {
                return values.map(val => ({ [option.name]: val }));
            }

            acc.forEach(prev => {
                values.forEach(val => {
                    result.push({ ...prev, [option.name]: val });
                });
            });
            return result;
        }, [] as any[]);

        return combinations.map((combo, idx) => {
            const title = Object.values(combo).join(' / ');
            const existingVariant = product?.variants?.find(v => v.title === title);
            // Check if we have an edited version in formData
            const existingFormVariant = formData.variants?.find(v => v.title === title);

            const variantToUse = existingFormVariant || existingVariant;

            return {
                id: variantToUse?.id || crypto.randomUUID(),
                title,
                sku: variantToUse?.sku || `${formData.sku || product?.sku || 'SKU'}-${idx + 1}`,
                price: variantToUse?.price !== undefined ? variantToUse.price : (formData.price || product?.price || 0),
                stock_quantity: variantToUse?.stock_quantity !== undefined ? variantToUse.stock_quantity : 0,
                options: combo,
                image_url: variantToUse?.image_url || formData.image_url || product?.image_url
            };
        });
    };

    const handleAddOption = () => {
        const newOptions = [...(formData.options || []), { name: 'New Option', values: [] }];
        const newVariants = generateVariants(newOptions);
        setFormData({
            ...formData,
            options: newOptions,
            variants: newVariants,
            has_variants: true
        });
    };

    const handleRemoveOption = (index: number) => {
        const newOptions = (formData.options || []).filter((_, i) => i !== index);
        const newVariants = generateVariants(newOptions);
        setFormData({
            ...formData,
            options: newOptions,
            variants: newVariants,
            has_variants: newOptions.length > 0
        });
    };

    const handleUpdateOption = (index: number, field: keyof ProductOption, value: any) => {
        const newOptions = [...(formData.options || [])];
        newOptions[index] = { ...newOptions[index], [field]: value };
        // Recalculate variants when options change, preserving data where possible
        const newVariants = generateVariants(newOptions);
        setFormData({ ...formData, options: newOptions, variants: newVariants });
    };

    const handleUpdateVariant = (index: number, field: keyof ProductVariant, value: any) => {
        const newVariants = [...(formData.variants || [])];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setFormData({ ...formData, variants: newVariants });
    };

    const handleCancel = () => {
        setFormData(product || {});
        setIsEditing(false);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <div className="flex flex-col items-center gap-4 w-full max-w-7xl px-8">
                    <div className="flex items-center justify-between w-full mb-8">
                        <Skeleton className="h-10 w-48" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
                        <div className="lg:col-span-2 space-y-8">
                            <Skeleton className="h-[400px] w-full rounded-2xl" />
                            <Skeleton className="h-[200px] w-full rounded-2xl" />
                        </div>
                        <div className="space-y-8">
                            <Skeleton className="h-[300px] w-full rounded-2xl" />
                            <Skeleton className="h-[150px] w-full rounded-2xl" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4 bg-gray-50">
                <p className="text-gray-500">Product not found</p>
                <Button variant="secondary" onClick={() => navigate('/products')}>
                    Back to Products
                </Button>
            </div>
        );
    }

    const groupedVariants = variantGrouping && formData.variants
        ? formData.variants.reduce((acc, v) => {
            const groupKey = v.options[variantGrouping] || 'Other';
            if (!acc[groupKey]) acc[groupKey] = [];
            acc[groupKey].push(v);
            return acc;
        }, {} as Record<string, ProductVariant[]>)
        : null;

    const toggleGroup = (groupKey: string) => {
        setExpandedGroups(prev =>
            prev.includes(groupKey)
                ? prev.filter(g => g !== groupKey)
                : [...prev, groupKey]
        );
    };

    const toggleAllGroups = () => {
        if (groupedVariants) {
            const allKeys = Object.keys(groupedVariants);
            setExpandedGroups(expandedGroups.length === allKeys.length ? [] : allKeys);
        }
    };

    const isAllSelected = formData.variants && formData.variants.length > 0 && selectedVariants.length === formData.variants.length;

    // Modern "Pro" Layout
    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Top Navigation Bar - Sticky */}
            <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm transition-all duration-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate('/products')}
                            className="p-2 h-10 w-10 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </Button>
                        <div className="flex flex-col">
                            <h1 className="text-lg font-bold text-gray-900 leading-tight truncate max-w-[200px] sm:max-w-md">
                                {isEditing ? t('products.details.edit_product') : product.title}
                            </h1>
                            {!isEditing && (
                                <span className="text-xs text-gray-500 flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${product.status === 'Active' ? 'bg-green-500' :
                                        product.status === 'Draft' ? 'bg-gray-400' : 'bg-yellow-500'
                                        }`} />
                                    {product.status}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {isEditing ? (
                            <>
                                <Button variant="secondary" onClick={handleCancel} disabled={isSaving} className="border-gray-300 text-gray-700 hover:bg-gray-50">
                                    {t('common.cancel')}
                                </Button>
                                <Button onClick={handleSave} disabled={isSaving} className="bg-black text-white hover:bg-gray-800 shadow-lg shadow-black/10">
                                    {isSaving ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save size={16} className="mr-2" />}
                                    {t('products.details.save_changes')}
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="secondary" onClick={() => window.open(`/product/${id}`, '_blank')} className="hidden sm:flex">
                                    <Eye size={16} className="mr-2" />
                                    {t('products.details.view_live')}
                                </Button>
                                <Button variant="secondary" onClick={() => window.open(`/landing/${id}`, '_blank')} className="hidden sm:flex ml-2">
                                    <Layout size={16} className="mr-2" />
                                    {t('products.details.landing_page')}
                                </Button>
                                <Button onClick={() => setIsEditing(true)} className="bg-black text-white hover:bg-gray-800 shadow-md">
                                    <Edit2 size={16} className="mr-2" />
                                    {t('products.details.edit_product')}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column - Main Info */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Basic Info Card */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center gap-2">
                                <Layers className="text-gray-400" size={20} />
                                <h2 className="text-lg font-semibold text-gray-900">{t('products.details.title_label')}</h2>
                            </div>
                            <div className="p-6 space-y-6">
                                {isEditing ? (
                                    <>
                                        <Input
                                            label={t('products.details.title_label')}
                                            value={formData.title || ''}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder={t('products.details.title_placeholder')}
                                            className="text-lg font-medium"
                                        />
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <label className="text-sm font-medium text-gray-700">{t('products.details.description_label')}</label>
                                                <span className="text-xs text-gray-400">{t('products.details.description_help')}</span>
                                            </div>
                                            <textarea
                                                className="w-full min-h-[200px] px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black/40 transition-all resize-y text-sm leading-relaxed"
                                                value={formData.description || ''}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                placeholder={t('products.details.description_placeholder')}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.title}</h3>
                                            <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                                                {product.description || <span className="text-gray-400 italic">No description provided.</span>}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Media Gallery */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <ImageIcon className="text-gray-400" size={20} />
                                    <h2 className="text-lg font-semibold text-gray-900">{t('products.details.media_gallery')}</h2>
                                </div>
                                {/* Layout Toggles */}
                                <div className="flex p-0.5 bg-gray-100 rounded-lg">
                                    <button
                                        onClick={() => setImageLayoutMode('grid')}
                                        className={`p-1.5 rounded-md transition-all ${imageLayoutMode === 'grid' ? 'bg-white shadow text-black' : 'text-gray-500'}`}
                                    >
                                        <Grid size={14} />
                                    </button>
                                    <button
                                        onClick={() => setImageLayoutMode('masonry')}
                                        className={`p-1.5 rounded-md transition-all ${imageLayoutMode === 'masonry' ? 'bg-white shadow text-black' : 'text-gray-500'}`}
                                    >
                                        <LayoutGrid size={14} />
                                    </button>
                                    <button
                                        onClick={() => setImageLayoutMode('carousel')}
                                        className={`p-1.5 rounded-md transition-all ${imageLayoutMode === 'carousel' ? 'bg-white shadow text-black' : 'text-gray-500'}`}
                                    >
                                        <ChevronRight size={14} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                {/* Main Product Image */}
                                <div className="mb-8">
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">{t('products.details.main_image')}</h3>
                                    <div className="flex gap-6 items-start">
                                        <div className="w-1/3 min-w-[200px]">
                                            {isEditing ? (
                                                <ImageUpload
                                                    value={formData.image_url}
                                                    onChange={(url) => setFormData({ ...formData, image_url: url })}
                                                    onRemove={() => setFormData({ ...formData, image_url: '' })}
                                                    bucket="product-images"
                                                    pathPrefix={`product-${id}`}
                                                    aspectRatio="square"
                                                />
                                            ) : (
                                                <div className="aspect-square rounded-lg border border-gray-200 overflow-hidden bg-gray-50 relative group">
                                                    {product.image_url ? (
                                                        <img src={product.image_url} alt="Main" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center w-full h-full text-gray-300 bg-gray-50/50">
                                                            <ImageIcon size={48} strokeWidth={1.5} className="mb-2 opacity-50" />
                                                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">No Image</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 text-sm text-gray-500 pt-2">
                                            <p className="mb-2">{t('products.details.main_image_desc')}</p>
                                            <p>{t('products.details.recommended_size')}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Images */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">{t('products.details.gallery_images')}</h3>

                                    {!isEditing && (!descriptionImages || descriptionImages.length === 0) && (
                                        <div className="text-sm text-gray-400 italic">{t('products.details.no_additional_images')}</div>
                                    )}

                                    <div className={`
                                        ${imageLayoutMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-4 gap-4' : ''}
                                        ${imageLayoutMode === 'masonry' ? 'columns-2 sm:columns-4 gap-4 space-y-4' : ''}
                                        ${imageLayoutMode === 'carousel' ? 'flex overflow-x-auto gap-4 pb-4 snap-x' : ''}
                                    `}>
                                        {descriptionImages.map((imgUrl, index) => (
                                            <div
                                                key={index}
                                                className={`relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-50 transition-all hover:shadow-md
                                                    ${imageLayoutMode === 'carousel' ? 'min-w-[150px] w-[150px] aspect-square snap-center' : 'aspect-square'}
                                                `}
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`Gallery ${index}`}
                                                    className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-500"
                                                    onClick={() => {
                                                        setLightboxIndex(index);
                                                        setLightboxOpen(true);
                                                    }}
                                                />
                                                {isEditing && (
                                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => removeDescriptionImage(index)}
                                                            className="bg-red-500 text-white p-1.5 rounded-full shadow-sm hover:bg-red-600 transition-colors"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {isEditing && (
                                            <div
                                                className={`
                                                    border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-black/30 hover:bg-gray-50 transition-all
                                                    ${imageLayoutMode === 'carousel' ? 'min-w-[150px] w-[150px] aspect-square' : 'aspect-square'}
                                                `}
                                                onClick={() => descImageInputRef.current?.click()}
                                            >
                                                <input
                                                    type="file"
                                                    ref={descImageInputRef}
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleDescriptionImageUpload}
                                                />
                                                {isUploadingDesc ? (
                                                    <Loader2 className="animate-spin text-gray-400" size={24} />
                                                ) : (
                                                    <>
                                                        <Plus className="text-gray-400 mb-2" size={24} />
                                                        <span className="text-xs font-medium text-gray-500">{t('products.details.add_image')}</span>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Variants Management */}
                        <div className="space-y-6">
                            {/* Suggestions - Purple Block from Reference Image */}
                            <AnimatePresence>
                                {showSuggestions && isEditing && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-[#F8F7FF] border border-[#E5E1FF] rounded-xl overflow-hidden shadow-sm"
                                    >
                                        <div className="px-4 py-3 flex items-center justify-between border-b border-[#E5E1FF]">
                                            <div className="flex items-center gap-2">
                                                <div className="bg-[#6D5DD3] text-white p-1 rounded-md">
                                                    <Sparkles size={14} />
                                                </div>
                                                <span className="text-sm font-bold text-[#6D5DD3]">{t('products.details.variants.ai_suggestions')}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button className="px-3 py-1 bg-[#6D5DD3] text-white text-xs font-bold rounded-lg hover:bg-[#5949B3] transition-colors">
                                                    {t('products.details.variants.accept_all')}
                                                </button>
                                                <button
                                                    onClick={() => setShowSuggestions(false)}
                                                    className="p-1 text-[#6D5DD3]/60 hover:text-[#6D5DD3] transition-colors"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-4">
                                            <div className="flex items-start justify-between">
                                                <span className="text-xs font-bold text-[#6D5DD3] uppercase tracking-wider">{t('products.details.variants.suggested_metafields')}</span>
                                                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">Shoes in Apparel</span>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                                {[
                                                    { label: 'Color', values: ['Beige', 'Black', 'Gray'], hasSwatch: true },
                                                    { label: 'Shoe size', values: ['39-40', '40-41', '41-42', '42-43', '43-44'], hasSwatch: false },
                                                    { label: 'Material', values: ['Mesh', 'Synthetic', 'Rubber'], hasSwatch: false },
                                                ].map((suggestion, i) => (
                                                    <div key={i} className="flex flex-col gap-1.5">
                                                        <span className="text-xs font-medium text-gray-500">{suggestion.label}</span>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {suggestion.values.map((v, vi) => (
                                                                <span key={vi} className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-[#E5E1FF] rounded text-[11px] font-medium text-gray-700 shadow-sm">
                                                                    {suggestion.hasSwatch && (
                                                                        <span className="w-2.5 h-2.5 rounded-full border border-black/5" style={{ backgroundColor: getColorSwatch(v) }} />
                                                                    )}
                                                                    {v}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                    <h2 className="font-semibold text-gray-900">{t('products.details.variants.title')}</h2>
                                    {isEditing && (
                                        <Button variant="outline" size="sm" onClick={handleAddOption} className="gap-2 h-8 text-xs font-medium border-gray-300">
                                            <Plus size={14} /> {t('products.details.variants.add')}
                                        </Button>
                                    )}
                                </div>

                                <div className="p-0">
                                    {(!formData.has_variants && !isEditing) ? (
                                        <div className="text-center py-10 text-gray-500">
                                            <Package className="mx-auto mb-3 text-gray-300" size={32} />
                                            <p>{t('products.details.variants.none')}</p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-100">
                                            {/* Options List */}
                                            <div className="p-2 space-y-1 bg-gray-50/10">
                                                {(formData.options || []).map((option, idx) => (
                                                    <div key={idx} className="bg-white border border-gray-200/60 rounded-lg shadow-sm flex items-center p-3 gap-4 group hover:border-black/10 transition-all">
                                                        <div className="text-gray-300 cursor-grab hover:text-gray-600 transition-colors">
                                                            <GripVertical size={16} />
                                                        </div>
                                                        <div className="flex-1 space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                {isEditing ? (
                                                                    <input
                                                                        type="text"
                                                                        className="font-bold text-sm text-gray-900 outline-none p-0 border-none bg-transparent w-full"
                                                                        value={option.name}
                                                                        onChange={(e) => handleUpdateOption(idx, 'name', e.target.value)}
                                                                        placeholder={t('products.details.variants.option_name')}
                                                                    />
                                                                ) : (
                                                                    <span className="font-bold text-sm text-gray-900">{option.name}</span>
                                                                )}
                                                                {isEditing && (
                                                                    <div className="flex items-center gap-2">
                                                                        <button className="text-[#6D5DD3] hover:bg-[#F8F7FF] p-1 rounded transition-colors">
                                                                            <Copy size={16} />
                                                                        </button>
                                                                        <button onClick={() => handleRemoveOption(idx)} className="text-gray-400 hover:text-red-500 p-1 rounded transition-colors">
                                                                            <Trash2 size={16} />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {option.values.map((val, vIdx) => (
                                                                    <div key={vIdx} className="group relative flex items-center gap-1.5 px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs font-bold text-gray-700 hover:bg-white transition-all">
                                                                        {(option.name.toLowerCase() === 'color' || option.name === 'اللون') && (
                                                                            <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: getColorSwatch(val) }} />
                                                                        )}
                                                                        {val}
                                                                        {isEditing && (
                                                                            <button
                                                                                onClick={() => {
                                                                                    const newValues = option.values.filter((_, i) => i !== vIdx);
                                                                                    handleUpdateOption(idx, 'values', newValues);
                                                                                }}
                                                                                className="text-gray-400 hover:text-red-500 transition-colors ml-1"
                                                                            >
                                                                                <X size={10} />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                {isEditing && (
                                                                    <input
                                                                        type="text"
                                                                        className="outline-none bg-transparent text-xs py-1 px-2 border border-dashed border-gray-300 rounded hover:border-gray-400 focus:border-black transition-all min-w-[80px]"
                                                                        placeholder="Add value..."
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'Enter' || e.key === ',') {
                                                                                e.preventDefault();
                                                                                const val = (e.target as HTMLInputElement).value.trim();
                                                                                if (val && !option.values.includes(val)) {
                                                                                    handleUpdateOption(idx, 'values', [...option.values, val]);
                                                                                    (e.target as HTMLInputElement).value = '';
                                                                                }
                                                                            }
                                                                        }}
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {isEditing && (
                                                    <button
                                                        onClick={handleAddOption}
                                                        className="w-full flex items-center gap-2 p-3 text-sm font-bold text-[#6D5DD3] hover:underline"
                                                    >
                                                        <Plus size={16} />
                                                        Add another option
                                                    </button>
                                                )}
                                            </div>

                                            {/* Variants Filtering & Search Header */}
                                            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-gray-100 bg-white">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-gray-500">Group by</span>
                                                    <div className="relative">
                                                        <select
                                                            className="appearance-none pl-3 pr-8 py-1.5 bg-gray-100 border border-gray-200 rounded-lg text-xs font-bold text-gray-900 outline-none hover:border-black/20 focus:ring-1 focus:ring-black/10 transition-all cursor-pointer"
                                                            value={variantGrouping}
                                                            onChange={(e) => setVariantGrouping(e.target.value)}
                                                        >
                                                            <option value="">None</option>
                                                            {formData.options?.map(opt => (
                                                                <option key={opt.name} value={opt.name}>{opt.name}</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="relative">
                                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                                        <input
                                                            type="text"
                                                            placeholder="Search variants..."
                                                            className="pl-9 pr-4 py-1.5 bg-gray-100 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-black w-48 transition-all"
                                                        />
                                                    </div>
                                                    <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg transition-all" title="Variant Settings">
                                                        <Settings2 size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Bulk Actions Bar */}
                                            <AnimatePresence>
                                                {selectedVariants.length > 0 && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="bg-black text-white px-4 py-2 flex items-center justify-between"
                                                    >
                                                        <span className="text-xs font-bold">{selectedVariants.length} selected</span>
                                                        <div className="flex items-center gap-4">
                                                            <button className="text-xs font-bold hover:underline">Edit prices</button>
                                                            <button className="text-xs font-bold hover:underline">Edit quantities</button>
                                                            <button className="text-xs font-bold text-red-400 hover:underline">Delete</button>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            {/* Variants Table Content */}
                                            <div className="p-0 overflow-x-auto">
                                                <div className="min-w-[700px]">
                                                    {/* Table Header */}
                                                    <div className="px-4 py-2.5 grid grid-cols-[40px_1fr_150px_100px] gap-4 text-[10px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-50 bg-white sticky top-0 z-10">
                                                        <div className="flex items-center">
                                                            <input
                                                                type="checkbox"
                                                                className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
                                                                checked={isAllSelected}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setSelectedVariants(formData.variants?.map(v => v.id) || []);
                                                                    } else {
                                                                        setSelectedVariants([]);
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                        <div onClick={toggleAllGroups} className="cursor-pointer hover:text-gray-600 transition-colors uppercase tracking-widest">Variant - {expandedGroups.length > 0 ? 'Collapse' : 'Expand'} all</div>
                                                        <div className="text-right">Price</div>
                                                        <div className="text-right">Available</div>
                                                    </div>

                                                    <div className="divide-y divide-gray-100">
                                                        {groupedVariants ? (
                                                            Object.entries(groupedVariants).map(([key, variants]) => (
                                                                <div key={key}>
                                                                    <div
                                                                        className="px-4 py-4 grid grid-cols-[40px_1fr_150px_100px] gap-4 items-center hover:bg-gray-50/50 transition-colors group cursor-pointer"
                                                                        onClick={() => toggleGroup(key)}
                                                                    >
                                                                        <div onClick={(e) => e.stopPropagation()}>
                                                                            <input
                                                                                type="checkbox"
                                                                                className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
                                                                                checked={variants.length > 0 && variants.every(v => selectedVariants.includes(v.id))}
                                                                                onChange={(e) => {
                                                                                    const ids = variants.map(v => v.id);
                                                                                    if (e.target.checked) {
                                                                                        setSelectedVariants(prev => [...new Set([...prev, ...ids])]);
                                                                                    } else {
                                                                                        setSelectedVariants(prev => prev.filter(id => !ids.includes(id)));
                                                                                    }
                                                                                }}
                                                                            />
                                                                        </div>
                                                                        <div className="flex items-center gap-4">
                                                                            <div className="w-14 h-14 rounded-lg border border-gray-100 overflow-hidden bg-gray-50 shadow-sm transition-transform group-hover:scale-105">
                                                                                {variants[0]?.image_url ? (
                                                                                    <img src={variants[0].image_url} alt="" className="w-full h-full object-cover" />
                                                                                ) : (
                                                                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                                        <ImageIcon size={20} />
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                            <div>
                                                                                <div className="font-bold text-gray-900 group-hover:text-black transition-colors">{key}</div>
                                                                                <div className="text-xs text-[#6D5DD3] font-bold mt-1 flex items-center gap-1">
                                                                                    {variants.length} variants
                                                                                    <ChevronDown size={14} className={`transition-transform duration-300 ${expandedGroups.includes(key) ? 'rotate-180' : ''}`} />
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <div className="inline-flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5 focus-within:border-black/20 transition-all">
                                                                                <span className="text-[10px] font-bold text-gray-400">{settings.currency}</span>
                                                                                <span className="text-sm font-bold text-gray-900">{variants[0].price.toLocaleString()}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <div className={`inline-block px-3 py-1 rounded-lg text-xs font-bold ${variants.reduce((sum, v) => sum + v.stock_quantity, 0) < 0 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-700'}`}>
                                                                                {variants.reduce((sum, v) => sum + v.stock_quantity, 0)}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <AnimatePresence>
                                                                        {expandedGroups.includes(key) && (
                                                                            <motion.div
                                                                                initial={{ height: 0, opacity: 0 }}
                                                                                animate={{ height: 'auto', opacity: 1 }}
                                                                                exit={{ height: 0, opacity: 0 }}
                                                                                className="overflow-hidden bg-gray-50/30"
                                                                            >
                                                                                {variants.map((v) => {
                                                                                    const mainIdx = formData.variants?.findIndex(mv => mv.id === v.id) ?? -1;
                                                                                    return (
                                                                                        <div key={v.id} className="ml-[56px] px-4 py-3 grid grid-cols-[1fr_150px_100px] gap-4 items-center border-t border-gray-100/50 hover:bg-white transition-colors">
                                                                                            <div className="flex items-center gap-3">
                                                                                                <input
                                                                                                    type="checkbox"
                                                                                                    className="w-3.5 h-3.5 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
                                                                                                    checked={selectedVariants.includes(v.id)}
                                                                                                    onChange={(e) => {
                                                                                                        if (e.target.checked) setSelectedVariants(prev => [...prev, v.id]);
                                                                                                        else setSelectedVariants(prev => prev.filter(id => id !== v.id));
                                                                                                    }}
                                                                                                />
                                                                                                <span className="text-sm font-medium text-gray-600 truncate">{v.title}</span>
                                                                                            </div>
                                                                                            <div className="text-right">
                                                                                                {isEditing ? (
                                                                                                    <div className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded px-2 py-1 shadow-sm focus-within:ring-1 focus-within:ring-black">
                                                                                                        <span className="text-[10px] font-bold text-gray-400">{settings.currency}</span>
                                                                                                        <input
                                                                                                            type="number"
                                                                                                            className="w-full text-right outline-none text-xs font-bold bg-transparent"
                                                                                                            value={v.price}
                                                                                                            onChange={(e) => handleUpdateVariant(mainIdx, 'price', parseFloat(e.target.value))}
                                                                                                        />
                                                                                                    </div>
                                                                                                ) : (
                                                                                                    <span className="text-xs font-bold text-gray-500">{formatCurrency(v.price, settings.currency)}</span>
                                                                                                )}
                                                                                            </div>
                                                                                            <div className="text-right">
                                                                                                {isEditing ? (
                                                                                                    <input
                                                                                                        type="number"
                                                                                                        className="w-full max-w-[60px] ml-auto px-2 py-1 bg-white border border-gray-200 rounded text-xs font-bold text-right outline-none focus:ring-1 focus:ring-black"
                                                                                                        value={v.stock_quantity}
                                                                                                        onChange={(e) => handleUpdateVariant(mainIdx, 'stock_quantity', parseInt(e.target.value))}
                                                                                                    />
                                                                                                ) : (
                                                                                                    <span className="text-xs font-bold text-gray-400">{v.stock_quantity}</span>
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                    );
                                                                                })}
                                                                            </motion.div>
                                                                        )}
                                                                    </AnimatePresence>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            formData.variants?.map((variant, idx) => (
                                                                <div key={variant.id} className="px-4 py-4 grid grid-cols-[40px_1fr_150px_100px] gap-4 items-center hover:bg-gray-50/50 transition-colors group">
                                                                    <div>
                                                                        <input
                                                                            type="checkbox"
                                                                            className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
                                                                            checked={selectedVariants.includes(variant.id)}
                                                                            onChange={(e) => {
                                                                                if (e.target.checked) setSelectedVariants(prev => [...prev, variant.id]);
                                                                                else setSelectedVariants(prev => prev.filter(id => id !== variant.id));
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="relative w-14 h-14 rounded-lg border border-gray-100 overflow-hidden bg-gray-50 shadow-sm transition-transform group-hover:scale-105">
                                                                            {variant.image_url ? (
                                                                                <img src={variant.image_url} alt="" className="w-full h-full object-cover" />
                                                                            ) : (
                                                                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                                    <ImageIcon size={20} />
                                                                                </div>
                                                                            )}
                                                                            {isEditing && (
                                                                                <input
                                                                                    type="file"
                                                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                                                    onChange={async (e) => {
                                                                                        const file = e.target.files?.[0];
                                                                                        if (!file) return;
                                                                                        try {
                                                                                            const { data: { publicUrl } } = await supabase.storage.from('product-images').upload(`v-${variant.id}-${Date.now()}`, file).then(res =>
                                                                                                supabase.storage.from('product-images').getPublicUrl(res.data?.path || '')
                                                                                            );
                                                                                            if (publicUrl) handleUpdateVariant(idx, 'image_url', publicUrl);
                                                                                        } catch (err) { console.error(err) }
                                                                                    }}
                                                                                />
                                                                            )}
                                                                        </div>
                                                                        <div>
                                                                            <div className="font-bold text-gray-900">{variant.title}</div>
                                                                            <div className="text-[10px] text-gray-400 font-mono mt-0.5 tracking-wider uppercase">{variant.sku}</div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        {isEditing ? (
                                                                            <div className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded px-3 py-1.5 shadow-sm focus-within:ring-1 focus-within:ring-black">
                                                                                <span className="text-[10px] font-bold text-gray-400">{settings.currency}</span>
                                                                                <input
                                                                                    type="number"
                                                                                    className="w-full text-right outline-none text-sm font-bold bg-transparent"
                                                                                    value={variant.price}
                                                                                    onChange={(e) => handleUpdateVariant(idx, 'price', parseFloat(e.target.value))}
                                                                                />
                                                                            </div>
                                                                        ) : (
                                                                            <div className="text-sm font-bold text-gray-900">{formatCurrency(variant.price, settings.currency)}</div>
                                                                        )}
                                                                    </div>
                                                                    <div className="text-right">
                                                                        {isEditing ? (
                                                                            <input
                                                                                type="number"
                                                                                className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-right outline-none focus:ring-1 focus:ring-black"
                                                                                value={variant.stock_quantity}
                                                                                onChange={(e) => handleUpdateVariant(idx, 'stock_quantity', parseInt(e.target.value))}
                                                                            />
                                                                        ) : (
                                                                            <div className={`inline-block px-3 py-1 rounded-lg text-xs font-bold ${variant.stock_quantity < 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-600'}`}>
                                                                                {variant.stock_quantity}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Footer summary */}
                                            <div className="px-6 py-4 bg-gray-50/50 text-xs text-gray-500 font-bold border-t border-gray-100 tracking-wide uppercase">
                                                {t('products.details.variants.total_inventory')} {product.vendor?.toUpperCase() || t('products.details.market')}: {formData.variants?.reduce((sum, v) => sum + v.stock_quantity, 0) || 0} {t('products.details.variants.available')}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </section>

                        </div>
                    </div> {/* Left Column End */}

                    {/* Right Column - Sidebar Settings */}
                    <div className="space-y-6">

                        {/* Status Card */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-sm font-bold uppercase text-gray-400 mb-4 tracking-wider">{t('products.details.status_visibility')}</h2>
                            {isEditing ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 mb-1.5 block">{t('products.details.product_status')}</label>
                                        <select
                                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                        >
                                            <option value="Active">{t('products.status_active')}</option>
                                            <option value="Draft">{t('products.status_draft')}</option>
                                            <option value="Archived">{t('products.status_archived')}</option>
                                        </select>
                                    </div>
                                    <Toggle
                                        enabled={formData.offer_enabled || false}
                                        onChange={(val: boolean) => setFormData({ ...formData, offer_enabled: val })}
                                        label={t('products.details.enable_offer')}
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center justify-between">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${product.status === 'Active' ? 'bg-green-50 text-green-700 border-green-200' :
                                        product.status === 'Draft' ? 'bg-gray-100 text-gray-700 border-gray-200' :
                                            'bg-yellow-50 text-yellow-700 border-yellow-200'
                                        }`}>
                                        {product.status}
                                    </span>
                                    {product.offer_enabled && (
                                        <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded border border-red-100">{t('products.details.offer_active')}</span>
                                    )}
                                </div>
                            )}
                        </section>

                        {/* Pricing & Inventory Card */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-sm font-bold uppercase text-gray-400 mb-4 tracking-wider">{t('products.details.pricing_inventory')}</h2>
                            <div className="space-y-4">
                                {isEditing ? (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input
                                                label="Price"
                                                type="number"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                                step="0.01"
                                                icon={<DollarSign size={14} />}
                                                className="text-lg font-medium"
                                            />
                                            <Input
                                                label="Compare at Price"
                                                type="number"
                                                value={formData.compare_at_price || ''}
                                                onChange={(e) => setFormData({ ...formData, compare_at_price: parseFloat(e.target.value) })}
                                                step="0.01"
                                                placeholder="0.00"
                                                icon={<DollarSign size={14} />}
                                            />
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="w-1/2">
                                                <Input
                                                    label={t('products.details.cost_per_item')}
                                                    type="number"
                                                    value={formData.cost_per_item || ''}
                                                    onChange={(e) => setFormData({ ...formData, cost_per_item: parseFloat(e.target.value) })}
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    className="text-gray-500"
                                                    icon={<DollarSign size={14} />}
                                                />
                                                <p className="text-[10px] text-gray-400 mt-1 ml-1">{t('products.details.customers_wont_see')}</p>
                                            </div>
                                            <div className="w-1/2 flex items-center pt-6 text-sm text-gray-500">
                                                {formData.price && formData.cost_per_item ? (
                                                    <div className="flex flex-col">
                                                        <span>{t('products.details.margin')}: <span className="font-semibold text-green-600">{((formData.price - formData.cost_per_item) / formData.price * 100).toFixed(0)}%</span></span>
                                                        <span>{t('products.details.profit')}: <span className="font-semibold text-green-600">{formatCurrency(formData.price - formData.cost_per_item, settings.currency)}</span></span>
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input
                                                label="SKU"
                                                value={formData.sku || ''}
                                                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                            />
                                            <Input
                                                label={t('products.details.stock')}
                                                type="number"
                                                value={formData.stock_quantity}
                                                onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value) })}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-600">{t('products.details.base_price')}</span>
                                            <span className="text-lg font-bold text-gray-900">{formatCurrency(product.price || 0, settings.currency)}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                            <span className="text-gray-600">SKU</span>
                                            <span className="font-mono text-gray-900 bg-gray-100 px-2 py-0.5 rounded text-sm">{product.sku}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                            <span className="text-gray-600">{t('products.details.total_stock')}</span>
                                            <span className="font-medium text-gray-900">{product.stock_quantity} units</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Organization Card */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-sm font-bold uppercase text-gray-400 mb-4 tracking-wider">{t('products.details.organization')}</h2>
                            <div className="space-y-4">
                                {isEditing ? (
                                    <>
                                        <Input
                                            label={t('products.details.category')}
                                            value={formData.category || ''}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="e.g. Electronics"
                                        />
                                        <Input
                                            label={t('products.details.vendor')}
                                            value={formData.vendor || ''}
                                            onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                                            placeholder="e.g. Apple"
                                        />
                                    </>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex justify-between py-1">
                                            <span className="text-gray-600">{t('products.details.category')}</span>
                                            <span className="text-gray-900 font-medium">{product.category || t('products.details.uncategorized')}</span>
                                        </div>
                                        <div className="flex justify-between py-1">
                                            <span className="text-gray-600">{t('products.details.vendor')}</span>
                                            <span className="text-gray-900 font-medium">{product.vendor || t('products.details.unknown')}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Marketing Strategy - Dynamically populated from AI Blueprint */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-1 bg-indigo-50 text-indigo-600 rounded">
                                        <Layout size={14} />
                                    </div>
                                    <h2 className="text-sm font-bold uppercase text-gray-400 tracking-wider">
                                        {t('products.details.marketing_strategy')}
                                    </h2>
                                </div>
                                {isEditing && (
                                    <button
                                        onClick={() => {
                                            toast("Open AI Design Assistant (bottom right) to generate strategies", "info");
                                        }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors border border-indigo-100"
                                    >
                                        <Sparkles size={14} />
                                        Build with AI
                                    </button>
                                )}
                            </div>

                            {(!formData.tags || !formData.tags.some(t => t.startsWith('Strategy:'))) ? (
                                <div className="text-xs text-gray-400 italic text-center py-4 border border-dashed border-gray-100 rounded-lg">
                                    {t('products.details.no_strategy')}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {formData.tags?.filter(t => t.startsWith('Strategy:')).map((tag, i) => (
                                        <div key={i} className="bg-indigo-50/50 border border-indigo-100 p-3 rounded-lg relative group">
                                            <div className="flex items-start gap-3">
                                                <div className="mt-0.5 text-indigo-600 shrink-0">
                                                    <Sparkles size={12} />
                                                </div>
                                                <div className="text-xs font-medium text-gray-700 leading-relaxed">
                                                    <span className="font-bold text-indigo-900 block mb-0.5">{tag.replace('Strategy: ', '').split(' - ')[0]}</span>
                                                    {tag.split(' - ')[1] || ''}
                                                </div>
                                            </div>
                                            {isEditing && (
                                                <button
                                                    onClick={() => setFormData({
                                                        ...formData,
                                                        tags: formData.tags?.filter(t => t !== tag)
                                                    })}
                                                    className="absolute top-1 right-1 p-1 text-indigo-300 hover:text-red-500 hover:bg-white rounded transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <X size={10} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Offer Settings (conditionally shown) */}
                        {(isEditing && formData.offer_enabled) ? (
                            <section className="bg-white rounded-xl shadow-sm border border-red-200 p-6 ring-4 ring-red-50">
                                <div className="flex items-center gap-2 mb-4">
                                    <Percent className="text-red-500" size={18} />
                                    <h2 className="text-sm font-bold uppercase text-red-900 tracking-wider">{t('products.details.offer_configuration')}</h2>
                                </div>
                                <div className="space-y-4">
                                    <Input
                                        label={t('products.details.offer_title')}
                                        value={formData.offer_title || ''}
                                        onChange={(e) => setFormData({ ...formData, offer_title: e.target.value })}
                                        placeholder="e.g. FLASH SALE"
                                    />
                                    <Input
                                        label={t('products.details.discount_label')}
                                        value={formData.offer_discount || ''}
                                        onChange={(e) => setFormData({ ...formData, offer_discount: e.target.value })}
                                        placeholder="e.g. 50% OFF"
                                    />
                                    <div className="grid grid-cols-2 gap-3">
                                        <Input
                                            label="Hours Left"
                                            type="number"
                                            value={formData.offer_timer_hours || 0}
                                            onChange={(e) => setFormData({ ...formData, offer_timer_hours: parseInt(e.target.value) })}
                                        />
                                        <Input
                                            label="Minutes Left"
                                            type="number"
                                            value={formData.offer_timer_minutes || 0}
                                            onChange={(e) => setFormData({ ...formData, offer_timer_minutes: parseInt(e.target.value) })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-2">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t('products.details.background')}</label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="color"
                                                    value={formData.offer_bg_color || '#ef4444'}
                                                    onChange={(e) => setFormData({ ...formData, offer_bg_color: e.target.value })}
                                                    className="h-8 w-8 rounded cursor-pointer border-0 p-0"
                                                />
                                                <span className="text-xs text-gray-500 self-center">{formData.offer_bg_color}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t('products.details.text_color')}</label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="color"
                                                    value={formData.offer_text_color || '#ffffff'}
                                                    onChange={(e) => setFormData({ ...formData, offer_text_color: e.target.value })}
                                                    className="h-8 w-8 rounded cursor-pointer border-0 p-0"
                                                />
                                                <span className="text-xs text-gray-500 self-center">{formData.offer_text_color}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        ) : null}

                    </div>
                </div>
            </div>

            {/* Lightbox */}
            {lightboxOpen && (
                <div
                    className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center animate-in fade-in duration-200"
                    onClick={() => setLightboxOpen(false)}
                >
                    <button className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-full transition-colors" onClick={() => setLightboxOpen(false)}>
                        <XCircle size={32} />
                    </button>

                    <div className="w-full max-w-6xl max-h-screen p-4 flex items-center justify-center relative">
                        {lightboxIndex > 0 && (
                            <button
                                className="absolute left-4 text-white p-3 hover:bg-white/10 rounded-full transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setLightboxIndex(Math.max(0, lightboxIndex - 1));
                                }}
                            >
                                <ChevronLeft size={40} />
                            </button>
                        )}

                        <img
                            src={descriptionImages[lightboxIndex]}
                            className="max-h-[85vh] max-w-full object-contain rounded-md shadow-2xl"
                            alt="Lightbox"
                            onClick={(e) => e.stopPropagation()}
                        />

                        {lightboxIndex < (descriptionImages.length - 1) && (
                            <button
                                className="absolute right-4 text-white p-3 hover:bg-white/10 rounded-full transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setLightboxIndex(Math.min(descriptionImages.length - 1, lightboxIndex + 1));
                                }}
                            >
                                <ChevronRight size={40} />
                            </button>
                        )}
                    </div>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium">
                        {lightboxIndex + 1} / {descriptionImages.length}
                    </div>
                </div>
            )}

            {isEditing && (
                <AIDesignAssistant
                    productTitle={formData.title || ''}
                    productDescription={formData.description || ''}
                    productImage={formData.image_url}
                    onUpdateTitle={(title) => setFormData(prev => ({ ...prev, title }))}
                    onUpdateDescription={(description) => setFormData(prev => ({ ...prev, description }))}
                    onUpdateOptions={(options) => {
                        const newVariants = generateVariants(options);
                        setFormData(prev => ({
                            ...prev,
                            options: options,
                            variants: newVariants,
                            has_variants: options.length > 0
                        }));
                    }}
                    onUpdateBlueprint={(items) => {
                        if (items.length > 0) {
                            setFormData(prev => {
                                const currentTags = prev.tags || [];
                                const newTags = [...currentTags];

                                items.forEach(item => {
                                    // Remove existing emojis and "Strategy:" prefix to avoid doubles
                                    const cleanedItem = item.replace(/🚀|🔋|📸|💬|⚡/g, '').replace(/^Strategy:\s*/i, '').trim();
                                    const strategyParts = cleanedItem.split(':');
                                    const strategyTitle = strategyParts[0].trim();
                                    const strategyDesc = strategyParts.slice(1).join(':').trim();

                                    const strategyTag = `Strategy: ${strategyTitle}${strategyDesc ? ` - ${strategyDesc}` : ''}`;

                                    if (!newTags.includes(strategyTag)) {
                                        newTags.push(strategyTag);
                                    }
                                });

                                return { ...prev, tags: newTags };
                            });
                            toast(`${items.length} strategy items applied to Product Tags`, "success");
                        }
                    }}
                    onUpdateOfferBranding={(branding) => {
                        setFormData(prev => ({
                            ...prev,
                            offer_enabled: true,
                            offer_title: branding.offer_title,
                            offer_subtitle: branding.offer_subtitle,
                            offer_bg_color: branding.offer_bg_color,
                            offer_btn_bg_color: branding.offer_btn_bg_color,
                            offer_btn_text_color: branding.offer_btn_text_color
                        }));
                        toast("AI Branding Strategy Applied", "success");
                    }}
                    onUpdateFAQ={(faq) => {
                        setFormData(prev => ({ ...prev, offer_faq: faq }));
                        toast("AI Suggested FAQ Applied", "success");
                    }}
                    onUpdateTestimonials={(testimonials) => {
                        setFormData(prev => ({ ...prev, offer_testimonials: testimonials }));
                        toast("AI Suggested Testimonials Applied", "success");
                    }}
                />
            )}
        </div>
    );
}
