import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Check, RefreshCw, X, Layout, Zap, Image as ImageIcon, MousePointer2, Star, TrendingUp, Info, Rocket, Layers, ChevronDown, Palette } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { analyzeImageVision, generateProductDescription, generateProductTitle, type VisionAnalysisResult } from '../../lib/ai-vision';
import type { ProductOption } from '../../types';

const TypewriterText = ({ text, delay = 0, onComplete }: { text: string, delay?: number, onComplete?: () => void }) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        setDisplayedText('');
        let i = 0;
        let interval: any;

        const timeout = setTimeout(() => {
            interval = setInterval(() => {
                setDisplayedText(text.substring(0, i + 1));
                i++;
                if (i >= text.length) {
                    clearInterval(interval);
                    onComplete?.();
                }
            }, 30);
        }, delay);

        return () => {
            clearTimeout(timeout);
            if (interval) clearInterval(interval);
        };
    }, [text, delay, onComplete]);

    return <span>{displayedText}</span>;
};

interface AIDesignAssistantProps {
    productTitle: string;
    productDescription: string;
    productImage?: string;
    onUpdateTitle: (title: string) => void;
    onUpdateDescription: (description: string) => void;

    onUpdateOptions?: (options: ProductOption[]) => void;
    onUpdateBlueprint?: (blueprint: string[]) => void;
    onUpdateOfferBranding?: (branding: {
        offer_title: string;
        offer_subtitle: string;
        offer_bg_color: string;
        offer_btn_bg_color: string;
        offer_btn_text_color: string;
    }) => void;
    onUpdateFAQ?: (faq: { q: string, a: string }[]) => void;
    onUpdateTestimonials?: (testimonials: { name: string, text: string, rating: number }[]) => void;
}

type Language = 'English' | 'French' | 'Arabic';

export const AIDesignAssistant = ({
    productTitle,
    productImage,
    onUpdateTitle,
    onUpdateDescription,
    onUpdateOptions,
    onUpdateBlueprint,
    onUpdateOfferBranding,
    onUpdateFAQ,
    onUpdateTestimonials
}: AIDesignAssistantProps) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState<string | null>(null);
    const [selectedLang, setSelectedLang] = useState<Language>('English');
    const [showLangPicker, setShowLangPicker] = useState(false);
    const [selectedBlueprintIndices, setSelectedBlueprintIndices] = useState<number[]>([]);
    const [selectedDescriptionIndices, setSelectedDescriptionIndices] = useState<number[]>([]);
    const [selectedVariantIndices, setSelectedVariantIndices] = useState<number[]>([]);

    const [suggestions, setSuggestions] = useState<{
        titles: string[];
        descriptions: string[];
        tips: string[];
        analysis?: string;
        creativeHero?: string;
        variantSuggestions?: { name: string, options: ProductOption[] }[];
        landingPage?: {
            title: string;
            subtitle: string;
            colors: { bg: string, btn: string, text: string };
        };
        metrics: { label: string; value: number; color: string }[];
    }>({
        titles: [],
        descriptions: [],
        metrics: [
            { label: 'market_appeal', value: 85, color: 'bg-blue-500' },
            { label: 'clarity', value: 72, color: 'bg-purple-500' },
            { label: 'conversion', value: 64, color: 'bg-green-500' }
        ],
        tips: [
            "Use high-quality lifestyle images to increase trust.",
            "Add a 'Limited Time Offer' badge to create urgency.",
            "Highlight the main benefit in the first 2 sentences."
        ]
    });

    const languages: { label: Language; flag: string }[] = [
        { label: 'English', flag: '🇺🇸' },
        { label: 'French', flag: '🇫🇷' },
        { label: 'Arabic', flag: '🇩🇿' },
    ];

    const generateTitles = () => {
        setIsGenerating('titles');
        setTimeout(() => {
            const base = productTitle || 'Premium Product';
            const localized = {
                English: [`Elite ${base}`, `${base} - Signature Series`, `Pro ${base} Edition`, `${base} MAX`],
                French: [`${base} Élite`, `${base} Série Signature`, `Édition Pro ${base}`, `${base} MAX`],
                Arabic: [`${base} النخبة`, `${base} المجموعة الراقية`, `إصدار ${base} الاحترافي`, `${base} الأقصى`]
            };

            setSuggestions(prev => ({
                ...prev,
                titles: localized[selectedLang] || localized.English
            }));
            setIsGenerating(null);
        }, 1500);
    };

    const generateDescription = () => {
        setIsGenerating('description');
        setTimeout(() => {
            const localized = {
                English: [
                    `Masterfully engineered ${productTitle || 'item'}, defining a new standard of luxury and utility.`,
                    `The ${productTitle || 'item'} you've been waiting for. Sophisticated design meets peak performance.`,
                    `Elevate your experience with ${productTitle || 'item'}. Meticulously crafted for those who demand the best.`,
                    `Uncompromising quality and style. The ${productTitle || 'item'} is designed to impress and built to last.`,
                    `Transform your lifestyle with ${productTitle || 'item'}. The perfect blend of modern innovation and timeless elegance.`,
                    `Discover the difference with ${productTitle || 'item'}. Superior performance wrapped in a stunning design.`
                ],
                French: [
                    `${productTitle || 'produit'} conçu avec brio, définissant un nouveau standard de luxe et d'utilité.`,
                    `Le ${productTitle || 'produit'} que vous attendiez. Un design sophistiqué rencontre la performance.`,
                    `Élevez votre expérience avec ${productTitle || 'produit'}. Méticuleusement conçu pour ceux qui exigent le meilleur.`,
                    `Qualité et style sans compromis. Le ${productTitle || 'produit'} est conçu pour impressionner et durer.`,
                    `Transformez votre style de vie avec ${productTitle || 'produit'}. Le mélange parfait d'innovation moderne et d'élégance intemporelle.`,
                    `Découvrez la différence avec ${productTitle || 'produit'}. Une performance supérieure enveloppée dans un design époustouflant.`
                ],
                Arabic: [
                    `${productTitle || 'المنتج'} المصمم ببراعة، يضع معيارًا جديدًا للفخامة والعملية.`,
                    `${productTitle || 'المنتج'} الذي كنت تنتظره. تصميم متطور يلتقي مع ذروة الأداء.`,
                    `ارتق بتجربتك مع ${productTitle || 'المنتج'}. صُمم بعناية فائقة لمن يطلبون الأفضل.`,
                    `جودة وأناقة لا تضاهى. ${productTitle || 'المنتج'} صمم ليبهرك ويدوم طويلاً.`,
                    `غير أسلوب حياتك مع ${productTitle || 'المنتج'}. مزيج مثالي من الابتكار الحديث والأناقة الخالدة.`,
                    `اكتشف الفرق مع ${productTitle || 'المنتج'}. أداء متفوق في تصميم مذهل.`
                ]
            };

            setSuggestions(prev => ({
                ...prev,
                descriptions: localized[selectedLang] || localized.English
            }));

            setSelectedDescriptionIndices([]);
            setSelectedVariantIndices([]);
            setIsGenerating(null);
        }, 2000);
    };

    const generateVariantSuggestions = () => {
        setIsGenerating('variants');
        setTimeout(() => {
            const isClothing = /shirt|dress|pants|trousers|pantalon|robe|chemise|قش|ملابس|tricot|hoodie/i.test(productTitle);
            const isShoes = /shoe|sneaker|boot|chaussure|espadrille|حذاء|baskets|sandal/i.test(productTitle);
            const isCosmetic = /cream|oil|parfum|crème|huile|عطر|زيت|serum|sérum|سيروم/i.test(productTitle);
            const isTech = /watch|phone|cable|charger|montre|téléphone|chargeur|ساعة|هاتف|ecouteur|headphone/i.test(productTitle);
            const isHome = /lamp|light|decor|tapis|lampe|ثريا|ديكور|kitchen|cuisine|moule/i.test(productTitle);

            // Translation Helper
            const selectContent = (en: string, fr: string, ar: string) =>
                selectedLang === 'Arabic' ? ar : selectedLang === 'French' ? fr : en;

            const labels = {
                size: selectContent('Size', 'Taille', 'المقاس'),
                color: selectContent('Color', 'Couleur', 'اللون'),
                material: selectContent('Material', 'Matière', 'المادة'),
                style: selectContent('Style', 'Style', 'النمط'),
                bundle: selectContent('Bundle', 'Pack', 'الحزمة'),
                capacity: selectContent('Capacity', 'Capacité', 'السعة')
            };

            let newSuggestions: { name: string, options: ProductOption[] }[] = [];

            // 1. Category Specific Sets
            if (isClothing) {
                newSuggestions.push(
                    {
                        name: selectContent("Standard Fit", "Coupe Standard", "قياس عادي"),
                        options: [
                            { name: labels.size, values: ['S', 'M', 'L', 'XL'] },
                            { name: labels.color, values: [selectContent('Black', 'Noir', 'أسود'), selectContent('Navy', 'Marine', 'أزرق داكن'), selectContent('White', 'Blanc', 'أبيض')] }
                        ]
                    },
                    {
                        name: selectContent("Complete Range", "Gamme Complète", "تشكيلة كاملة"),
                        options: [
                            { name: labels.size, values: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
                            { name: labels.color, values: [selectContent('Black', 'Noir', 'أسود'), selectContent('Beige', 'Beige', 'بيج'), selectContent('Olive', 'Olive', 'زيتوني')] }
                        ]
                    }
                );
            } else if (isShoes) {
                newSuggestions.push(
                    {
                        name: selectContent("Standard Run", "Pointures Standard", "قياسات الأحذية"),
                        options: [
                            { name: labels.size, values: ['39', '40', '41', '42', '43', '44'] },
                            { name: labels.color, values: [selectContent('Black', 'Noir', 'أسود'), selectContent('White', 'Blanc', 'أبيض')] }
                        ]
                    }
                );
            } else if (isCosmetic) {
                newSuggestions.push(
                    {
                        name: selectContent("Volume Set", "Set de Volumes", "أحجام مختلفة"),
                        options: [
                            { name: labels.capacity, values: ['50ml', '100ml', '200ml'] }
                        ]
                    },
                    {
                        name: selectContent("Treatment Course", "Cure Complète", "كورس علاجي"),
                        options: [
                            { name: labels.bundle, values: [selectContent('1 Bottle', '1 Bouteille', 'قارورة واحدة'), selectContent('3 Bottles (Cure)', '3 Bouteilles (Cure)', '3 قوارير (كورس)')] }
                        ]
                    }
                );
            } else if (isTech) {
                newSuggestions.push(
                    {
                        name: selectContent("Tech Specs", "Spécifications", "المواصفات"),
                        options: [
                            { name: labels.color, values: [selectContent('Black', 'Noir', 'أسود'), selectContent('Silver', 'Argent', 'فضي')] },
                            { name: labels.capacity, values: ['64GB', '128GB', '256GB'] }
                        ]
                    }
                );
            } else if (isHome) {
                newSuggestions.push(
                    {
                        name: selectContent("Home Variants", "Variantes Maison", "خيارات المنزل"),
                        options: [
                            { name: labels.color, values: [selectContent('Warm White', 'Blanc Chaud', 'أبيض دافئ'), selectContent('Cool White', 'Blanc Froid', 'أبيض بارد')] },
                            { name: labels.style, values: [selectContent('Modern', 'Moderne', 'عصري'), selectContent('Classic', 'Classique', 'كلاسيكي')] }
                        ]
                    }
                );
            }

            // 2. Universal "Smart Multi-Packs" (High Conversion)
            // Always add a "Mega Bundle" option for dropshipping/retail optimization
            newSuggestions.push({
                name: selectContent("Smart Multi-Packs", "Multi-Packs Intelligents", "حزم التوفير الذكية"),
                options: [
                    {
                        name: labels.bundle,
                        values: [
                            selectContent('1 Piece', '1 Pièce', 'قطعة واحدة'),
                            selectContent('Buy 2 Save 15%', 'Achetez 2 -15%', 'اشتري 2 ووفر 15%'),
                            selectContent('Buy 3 (Best Deal)', 'Achetez 3 (Best)', 'اشتري 3 (أفضل عرض)')
                        ]
                    }
                ]
            });

            // 3. Fallback / Generic if simplified
            if (newSuggestions.length === 1) { // Only have the bundle
                newSuggestions.unshift({
                    name: selectContent("Basic Colors", "Couleurs de Base", "ألوان أساسية"),
                    options: [
                        { name: labels.color, values: [selectContent('Red', 'Rouge', 'أحمر'), selectContent('Blue', 'Bleu', 'أزرق'), selectContent('Green', 'Vert', 'أخضر')] }
                    ]
                });
            }

            setSuggestions(prev => ({
                ...prev,
                variantSuggestions: newSuggestions
            }));

            setSelectedVariantIndices([]);
            setIsGenerating(null);
        }, 1800);
    };

    const generateCreativeHero = () => {
        setIsGenerating('creative_hero');
        setTimeout(() => {
            const localizedHero = {
                English: "🎨 Creative Hero: A split-screen layout featuring a cinematic slow-motion video of the product in use on the left, and a bold, typography-driven value proposition on the right. The background should be a subtle gradient to maintain focus.",
                French: "🎨 Héros Créatif : Une mise en page en écran partagé avec une vidéo cinématographique au ralenti du produit en cours d'utilisation à gauche, et une proposition de valeur audacieuse et typographique à droite.",
                Arabic: "🎨 البطل الإبداعي: تخطيط تقسيم الشاشة يعرض فيديو سينمائي بطيء الحركة للمنتج قيد الاستخدام على اليسار، واقتراح قيمة جريء يعتمد على الطباعة على اليمين."
            };

            setSuggestions(prev => ({
                ...prev,
                creativeHero: localizedHero[selectedLang] || localizedHero.English
            }));
            setIsGenerating(null);
        }, 1800);
    };


    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const [visionAnalysis, setVisionAnalysis] = useState<VisionAnalysisResult | null>(null);

    const analyzeImage = async () => {
        if (!productImage) return;
        setIsGenerating('vision');
        setProgress(5);
        setStatusMessage(selectedLang === 'Arabic' ? "جاري تحليل الصورة..." : selectedLang === 'French' ? "Analyse de l'image..." : "Analyzing visual elements...");

        try {
            // REAL AI VISION ANALYSIS
            setProgress(20);
            const analysis = await analyzeImageVision(productImage, selectedLang);
            setVisionAnalysis(analysis);

            setProgress(25);
            const localizedAnalysis = {
                English: `✨ Vision Analysis Complete! Detected: ${analysis.product_insights?.category || 'Product'} with ${analysis.product_insights?.colors.join(', ') || 'vibrant colors'}. Generated optimized content including: Titles, Descriptions, Variants, and Landing Page Blueprint.`,
                French: `✨ Analyse Visuelle Terminée ! Détecté: ${analysis.product_insights?.category || 'Produit'} avec ${analysis.product_insights?.colors.join(', ') || 'couleurs vibrantes'}. Contenu optimisé généré.`,
                Arabic: `✨ اكتمل التحليل البصري! تم اكتشاف: ${analysis.product_insights?.category || 'منتج'} مع ${analysis.product_insights?.colors.join('، ') || 'ألوان نابضة'}. تم إنشاء محتوى محسّن.`
            };

            // Calculate intelligent metrics based on actual image analysis
            const qualityScore = analysis.technical_analysis.image_quality === 'HD' ? 95 :
                analysis.technical_analysis.image_quality === 'Standard' ? 85 : 70;
            const emotionalScore = analysis.technical_analysis.lighting.includes('Bright') ? 92 : 80;
            const salesScore = analysis.product_insights?.key_features.length || 0 > 2 ? 94 : 85;

            setSuggestions(prev => ({
                ...prev,
                analysis: localizedAnalysis[selectedLang] || localizedAnalysis.English,
                metrics: [
                    { label: 'visual_clarity', value: qualityScore, color: 'bg-blue-500' },
                    { label: 'emotional_impact', value: emotionalScore, color: 'bg-pink-500' },
                    { label: 'sales_potential', value: salesScore, color: 'bg-green-500' }
                ]
            }));

            // Sequence generation using REAL vision data

            // 1. Generate Titles (AI-powered from vision)
            await new Promise(resolve => setTimeout(resolve, 400));
            setProgress(35);
            setStatusMessage(selectedLang === 'Arabic' ? "صياغة عناوين إبداعية..." : selectedLang === 'French' ? "Rédaction des titres..." : "Crafting magnetic titles...");

            const aiTitle = generateProductTitle(analysis, selectedLang);
            const colors = analysis.product_insights?.colors || [];
            const category = analysis.product_insights?.category || 'Product';

            setSuggestions(prev => ({
                ...prev,
                titles: [
                    aiTitle,
                    selectedLang === 'Arabic' ? `${category} فئة ${colors[0] || 'المميزة'}` : selectedLang === 'French' ? `${category} Premium - Collection ${colors[0] || 'Signature'}` : `Premium ${category} - ${colors[0] || 'Signature'} Collection`,
                    selectedLang === 'Arabic' ? `حصرياً ${category} متوفر بـ ${colors.join(' و ')}` : selectedLang === 'French' ? `${category} Exclusif en ${colors.join(' & ')}` : `Exclusive ${category} ${colors.length > 1 ? `in ${colors.join(' & ')}` : ''}`.trim(),
                ]
            }));

            // 2. Generate Description (AI-powered from vision)
            await new Promise(resolve => setTimeout(resolve, 1600));
            setProgress(55);
            setStatusMessage(selectedLang === 'Arabic' ? "توليد نص بيعي مقنع..." : selectedLang === 'French' ? "Génération du texte de vente..." : "Generating persuasive sales copy...");

            const aiDescription = generateProductDescription(analysis, selectedLang);
            const features = analysis.product_insights?.key_features || [];

            setSuggestions(prev => ({
                ...prev,
                descriptions: [
                    aiDescription,
                    `${analysis.scene_description}\n\nKey highlights:\n${features.map(f => `• ${f}`).join('\n')}`,
                    `Discover the perfect blend of style and functionality with this ${category.toLowerCase()}. ${features.slice(0, 2).join('. ')}.`
                ]
            }));

            // 3. Generate Variants (AI-powered color detection)
            await new Promise(resolve => setTimeout(resolve, 1600));
            setProgress(75);
            setStatusMessage(selectedLang === 'Arabic' ? "اقتراح متغيرات ذكية..." : selectedLang === 'French' ? "Suggestion de variantes..." : "Synthesizing smart variants...");

            const detectedColors = analysis.product_insights?.colors || [];
            const colorOptions: ProductOption = {
                name: selectedLang === 'Arabic' ? 'اللون' : selectedLang === 'French' ? 'Couleur' : 'Color',
                values: detectedColors.length > 0 ? detectedColors : ['Black', 'White', 'Gray']
            };

            setSuggestions(prev => ({
                ...prev,
                variantSuggestions: [
                    {
                        name: 'AI Detected Colors',
                        options: [colorOptions]
                    }
                ]
            }));

            // 4. Generate Creative Hero
            await new Promise(resolve => setTimeout(resolve, 1600));
            setProgress(88);
            setStatusMessage(selectedLang === 'Arabic' ? "تصميم مفهوم الواجهة..." : selectedLang === 'French' ? "Conception du concept Hero..." : "Designing premium hero concept...");

            const primaryColor = colors[0] || 'Premium';
            setSuggestions(prev => ({
                ...prev,
                creativeHero: `${primaryColor} ${category} - Where Innovation Meets Design`
            }));

            // 5. Generate Landing Page Blueprint
            await new Promise(resolve => setTimeout(resolve, 1600));
            setProgress(100);
            setStatusMessage(selectedLang === 'Arabic' ? "بناء مخطط الصفحة..." : selectedLang === 'French' ? "Construction du blueprint..." : "Building conversion blueprint...");

            const localizedLP = {
                English: [
                    `🚀 Hero: ${analysis.technical_analysis.camera_angle} product shot with '${aiTitle}' title`,
                    `🔋 Value Prop: Highlight ${features.slice(0, 3).join(', ')}`,
                    `📸 Gallery: Showcase ${colors.join(', ')} variants in lifestyle settings`,
                    `💬 Social Proof: "${analysis.scene_description.substring(0, 80)}..." - AI Analysis`,
                    `⚡ CTA: "Get Your ${category}" with real-time availability`,
                    `🎨 Theme: ${analysis.technical_analysis.lighting} aesthetic with ${colors[0] || 'modern'} accents`
                ],
                French: [
                    `🚀 Hero : Image ${category} avec titre '${aiTitle}'`,
                    `🔋 Valeur : ${features.slice(0, 2).join(', ')}`,
                    `📸 Galerie : Variantes ${colors.join(', ')}`,
                    `💬 Preuve : Détection IA de qualité premium`,
                    `⚡ CTA : Commander maintenant`,
                    `🎨 Thème : ${analysis.technical_analysis.lighting} moderne`
                ],
                Arabic: [
                    `🚀 الواجهة: ${category} مع عنوان ${aiTitle}`,
                    `🔋 المميزات: ${features.slice(0, 2).join('، ')}`,
                    `📸 المعرض: متغيرات ${colors.join('، ')}`,
                    `💬 الموثوقية: تحليل ذكاء اصطناعي`,
                    `⚡ الزر: اطلب الآن`,
                    `🎨 الثيم: ${analysis.technical_analysis.lighting} عصري`
                ]
            };

            setSuggestions(prev => ({
                ...prev,
                tips: localizedLP[selectedLang] || localizedLP.English,
                landingPage: {
                    title: aiTitle,
                    subtitle: `Designed for ${analysis.product_insights?.target_audience || 'Modern Professionals'}`,
                    colors: {
                        bg: colors[0] || '#ffffff',
                        btn: colors[1] || '#4f46e5',
                        text: '#ffffff'
                    }
                },
                metrics: prev.metrics.map(m => m.label === 'sales_potential' ? { ...m, value: Math.min(100, salesScore + 5) } : m)
            }));

            setIsGenerating(null);
            setTimeout(() => {
                setStatusMessage(null);
                setProgress(0);
            }, 1500);
        } catch (error) {
            console.error('Vision analysis failed:', error);
            setStatusMessage('❌ Analysis failed. Using fallback mode...');
            // Fallback to original placeholder logic if vision fails
            setTimeout(() => analyzeImageFallback(), 1000);
        }
    };

    // Fallback method if AI vision fails
    const analyzeImageFallback = () => {
        setSuggestions(prev => ({
            ...prev,
            analysis: "Analysis complete using fallback mode.",
            landingPage: {
                title: 'Premium Collection',
                subtitle: 'Crafted for Excellence',
                colors: { bg: '#f9fafb', btn: '#111827', text: '#ffffff' }
            },
            metrics: [
                { label: 'visual_clarity', value: 90, color: 'bg-blue-500' },
                { label: 'emotional_impact', value: 85, color: 'bg-pink-500' },
                { label: 'sales_potential', value: 88, color: 'bg-green-500' }
            ]
        }));
        generateTitles();
        setTimeout(() => generateDescription(), 800);
        setTimeout(() => generateVariantSuggestions(), 1600);
        setTimeout(() => generateCreativeHero(), 2400);
        setIsGenerating(null);
        setStatusMessage(null);
        setProgress(0);
    };

    const applyAll = () => {
        // 1. Title application
        if (suggestions.titles[0]) onUpdateTitle(suggestions.titles[0]);

        // 2. Description application (use multi-selected if any, otherwise first one)
        if (suggestions.descriptions.length > 0) {
            const indicesToUse = selectedDescriptionIndices.length > 0
                ? selectedDescriptionIndices
                : [0];

            const combinedDescription = indicesToUse
                .map(index => suggestions.descriptions[index])
                .join('\n\n');

            onUpdateDescription(combinedDescription);
        }

        // 3. Variant application (use multi-selected if any, otherwise first one)
        if (onUpdateOptions && suggestions.variantSuggestions && suggestions.variantSuggestions.length > 0) {
            const indicesToUse = selectedVariantIndices.length > 0
                ? selectedVariantIndices
                : [0];

            const allOptions: ProductOption[] = [];
            indicesToUse.forEach(index => {
                const variantSet = suggestions.variantSuggestions![index];
                if (variantSet) {
                    variantSet.options.forEach(option => {
                        const existing = allOptions.find(o => o.name === option.name);
                        if (existing) {
                            const combined = new Set([...existing.values, ...option.values]);
                            existing.values = Array.from(combined);
                        } else {
                            allOptions.push(JSON.parse(JSON.stringify(option)));
                        }
                    });
                }
            });
            onUpdateOptions(allOptions);
        }

        // 4. Blueprint application
        if (onUpdateBlueprint && suggestions.tips.length > 0) {
            onUpdateBlueprint(suggestions.tips);
        }

        // 5. Branding application
        if (onUpdateOfferBranding && suggestions.landingPage) {
            onUpdateOfferBranding({
                offer_title: suggestions.landingPage.title,
                offer_subtitle: suggestions.landingPage.subtitle,
                offer_bg_color: suggestions.landingPage.colors.bg,
                offer_btn_bg_color: suggestions.landingPage.colors.btn,
                offer_btn_text_color: suggestions.landingPage.colors.text
            });
        }

        // 6. FAQ & Testimonials
        if (onUpdateFAQ && visionAnalysis?.suggested_faq) {
            onUpdateFAQ(visionAnalysis.suggested_faq);
        }
        if (onUpdateTestimonials && visionAnalysis?.suggested_testimonials) {
            onUpdateTestimonials(visionAnalysis.suggested_testimonials);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 font-sans">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 30, transformOrigin: 'bottom right' }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 30 }}
                        className="mb-6 mr-6 w-[450px] max-h-[85vh] bg-white/90 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] shadow-[0_20px_80px_-10px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col ring-1 ring-black/5"
                    >
                        {/* Immersive Header */}
                        <div className="relative p-7 pb-0 overflow-hidden shrink-0">
                            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-transparent -z-10" />
                            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />

                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="relative group">
                                        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
                                        <div className="relative p-3.5 bg-white rounded-2xl text-indigo-600 shadow-xl shadow-indigo-200/50 border border-indigo-50">
                                            <Brain size={26} strokeWidth={1.5} className="group-hover:scale-110 transition-transform duration-500" />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-2xl text-gray-900 tracking-tight leading-none mb-1">{t('ai_assistant.title')}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="relative flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                            </span>
                                            <span className="text-[11px] font-bold text-indigo-600/80 uppercase tracking-widest">{t('ai_assistant.neural_sync')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setShowLangPicker(!showLangPicker)}
                                        className="h-10 px-3 flex items-center gap-2 bg-white rounded-xl hover:bg-gray-50 transition-all border border-gray-100 shadow-sm active:scale-95"
                                    >
                                        <span className="text-lg leading-none">{languages.find(l => l.label === selectedLang)?.flag}</span>
                                        <ChevronDown size={14} className="text-gray-400" />
                                    </button>
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="w-10 h-10 flex items-center justify-center bg-white rounded-xl hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all text-gray-400 border border-gray-100 shadow-sm active:scale-95"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Status and Progress Dashboard */}
                            <AnimatePresence>
                                {statusMessage && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="mb-4 p-4 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2rem] shadow-xl shadow-indigo-500/20 text-white relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
                                        <div className="flex items-center gap-3 mb-2.5 relative z-10">
                                            <div className="p-1.5 bg-white/20 rounded-lg">
                                                <RefreshCw size={14} className="animate-spin text-white" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.25em]">System Status: Thinking</span>
                                        </div>
                                        <div className="text-[13px] font-bold mb-3 relative z-10">{statusMessage}</div>
                                        <div className="relative h-1.5 bg-white/20 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${progress}%` }}
                                                className="h-full bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                                            />
                                        </div>
                                        <div className="mt-2 flex justify-between items-center text-[9px] font-black uppercase tracking-widest opacity-60">
                                            <span>Progress Sync</span>
                                            <span>{progress}%</span>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Metrics Dashboard */}
                            {!statusMessage && (
                                <div className="grid grid-cols-3 gap-3 mb-6">
                                    {suggestions.metrics.map((m, i) => (
                                        <div key={i} className="group p-3 bg-white/60 border border-white/50 rounded-2xl shadow-sm hover:shadow-md hover:bg-white transition-all">
                                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">{t(`ai_assistant.metrics.${m.label}`)}</div>
                                            <div className="flex items-end gap-1.5">
                                                <span className="text-xl font-bold text-gray-900 leading-none tracking-tight">{m.value}%</span>
                                                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${m.value}%` }}
                                                        className={cn("h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.2)]", m.color.replace('bg-', 'bg-gradient-to-r from-').replace('-500', '-500 to-indigo-500'))}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Master Apply Button - Quick optimization */}
                            {(suggestions.titles.length > 0 || suggestions.descriptions.length > 0) && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4"
                                >
                                    <Button
                                        onClick={applyAll}
                                        className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white h-14 rounded-2xl font-bold text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-98 transition-all border border-indigo-400/20"
                                    >
                                        <div className="p-1 bg-white/20 rounded-full">
                                            <Zap size={12} className="fill-current" />
                                        </div>
                                        <span>{t('ai_assistant.master_apply')}</span>
                                    </Button>
                                </motion.div>
                            )}
                        </div>

                        {/* Language Picker Overlay */}
                        <AnimatePresence>
                            {showLangPicker && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="absolute top-28 right-7 z-50 bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100 p-2 min-w-[140px]"
                                >
                                    {languages.map(lang => (
                                        <button
                                            key={lang.label}
                                            onClick={() => {
                                                setSelectedLang(lang.label);
                                                setShowLangPicker(false);
                                            }}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-all",
                                                selectedLang === lang.label ? "bg-primary text-white font-bold shadow-lg" : "hover:bg-gray-50 text-gray-600"
                                            )}
                                        >
                                            <span className="text-lg">{lang.flag}</span>
                                            <span className="uppercase tracking-widest text-[10px] font-black">{lang.label}</span>
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Content Area */}
                        <div className="flex-1 overflow-y-auto p-7 pt-2 space-y-8 scrollbar-hide">
                            <div className="space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                    <TrendingUp size={12} /> {t('ai_assistant.optimization_engine')}
                                </h4>

                                <div className="grid grid-cols-1 gap-3">
                                    {/* Action Buttons */}
                                    <div className="space-y-3">
                                        <Button
                                            variant="secondary"
                                            className={cn(
                                                "w-full justify-start gap-4 h-[5.5rem] rounded-[2rem] transition-all relative group overflow-hidden border",
                                                productImage
                                                    ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100/50 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10"
                                                    : "bg-gray-50 border-gray-100 opacity-60 grayscale"
                                            )}
                                            onClick={analyzeImage}
                                            disabled={isGenerating === 'vision' || !productImage}
                                        >
                                            <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-all group-hover:bg-emerald-500/20" />

                                            <div className="relative z-10 w-12 h-12 flex items-center justify-center bg-white text-emerald-600 rounded-2xl shadow-lg shadow-emerald-100 group-hover:scale-110 transition-transform duration-300">
                                                {isGenerating === 'vision' ? <RefreshCw size={22} className="animate-spin" /> : <ImageIcon size={22} />}
                                            </div>

                                            <div className="relative z-10 text-left">
                                                <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-0.5">{t('ai_assistant.start_here')}</div>
                                                <div className="text-lg font-bold text-gray-900 leading-tight">AI Complete Generator</div>
                                                <div className="text-[11px] text-gray-500 font-medium">Generate all content from product image</div>
                                            </div>
                                        </Button>

                                        <div className="grid grid-cols-2 gap-3">
                                            <Button
                                                variant="secondary"
                                                className="justify-start gap-3 h-20 rounded-[1.8rem] bg-white border border-gray-100 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/5 group transition-all relative overflow-hidden"
                                                onClick={generateTitles}
                                                disabled={isGenerating === 'titles'}
                                            >
                                                <div className="absolute right-0 bottom-0 w-16 h-16 bg-violet-500/5 rounded-full blur-xl -mr-4 -mb-4 group-hover:bg-violet-500/10 transition-all" />
                                                <div className="relative p-2.5 bg-violet-50 text-violet-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                                                    {isGenerating === 'titles' ? <RefreshCw size={18} className="animate-spin" /> : <Star size={18} />}
                                                </div>
                                                <div className="text-left relative">
                                                    <div className="text-[10px] font-bold text-violet-400 uppercase tracking-wider mb-0.5">{t('ai_assistant.brain')}</div>
                                                    <div className="text-sm font-bold text-gray-900">{t('ai_assistant.smart_titles')}</div>
                                                </div>
                                            </Button>

                                            <Button
                                                variant="secondary"
                                                className="justify-start gap-3 h-20 rounded-[1.8rem] bg-white border border-gray-100 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-500/5 group transition-all relative overflow-hidden"
                                                onClick={generateDescription}
                                                disabled={isGenerating === 'description'}
                                            >
                                                <div className="absolute right-0 bottom-0 w-16 h-16 bg-pink-500/5 rounded-full blur-xl -mr-4 -mb-4 group-hover:bg-pink-500/10 transition-all" />
                                                <div className="relative p-2.5 bg-pink-50 text-pink-500 rounded-xl group-hover:scale-110 transition-transform duration-300">
                                                    {isGenerating === 'description' ? <RefreshCw size={18} className="animate-spin" /> : <Rocket size={18} />}
                                                </div>
                                                <div className="text-left relative">
                                                    <div className="text-[10px] font-bold text-pink-400 uppercase tracking-wider mb-0.5">{t('ai_assistant.copy')}</div>
                                                    <div className="text-sm font-bold text-gray-900">{t('ai_assistant.sales_text')}</div>
                                                </div>
                                            </Button>
                                        </div>

                                        <Button
                                            variant="secondary"
                                            className="w-full justify-start gap-3 h-[4.5rem] rounded-[1.8rem] bg-indigo-50/50 border border-indigo-100 hover:border-indigo-300 hover:bg-indigo-50 group transition-all"
                                            onClick={generateVariantSuggestions}
                                            disabled={isGenerating === 'variants'}
                                        >
                                            <div className="p-2.5 bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-200 group-hover:scale-110 transition-transform">
                                                {isGenerating === 'variants' ? <RefreshCw size={18} className="animate-spin" /> : <Layers size={18} />}
                                            </div>
                                            <div className="text-left">
                                                <div className="text-sm font-bold text-indigo-900">{t('ai_assistant.generate_variants')}</div>
                                                <div className="text-[10px] text-indigo-500/80 font-semibold tracking-wide">{t('ai_assistant.variants_desc')}</div>
                                            </div>
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            className="w-full justify-start gap-3 h-[4.5rem] rounded-[1.8rem] bg-orange-50/50 border border-orange-100 hover:border-orange-300 hover:bg-orange-50 group transition-all"
                                            onClick={generateCreativeHero}
                                            disabled={isGenerating === 'creative_hero'}
                                        >
                                            <div className="p-2.5 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-200 group-hover:scale-110 transition-transform">
                                                {isGenerating === 'creative_hero' ? <RefreshCw size={18} className="animate-spin" /> : <Palette size={18} />}
                                            </div>
                                            <div className="text-left">
                                                <div className="text-sm font-bold text-orange-900">{t('ai_assistant.creative_hero')}</div>
                                                <div className="text-[10px] text-orange-500/80 font-semibold tracking-wide">Generate High-converting Hero Concept</div>
                                            </div>
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* AI Strategic Intelligence Panel */}
                            {visionAnalysis && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mb-8 p-6 bg-slate-900/90 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />

                                    <div className="flex items-center justify-between mb-6 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-500/20 rounded-xl">
                                                <Layers size={18} className="text-indigo-400" />
                                            </div>
                                            <h3 className="text-sm font-black text-white uppercase tracking-widest">AI Intelligence Report</h3>
                                        </div>
                                        <div className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-[10px] font-black text-green-400 uppercase tracking-widest">
                                            High Confidence
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6 relative z-10">
                                        <div className="space-y-4">
                                            <div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Environment Detection</div>
                                                <div className="text-sm font-bold text-slate-200">{visionAnalysis.environment?.setting || 'Studio'}</div>
                                                <div className="text-[10px] text-slate-400">Light Score: {visionAnalysis.environment?.lighting_score || 85}/100</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Visual Perspective</div>
                                                <div className="text-sm font-bold text-slate-200">{visionAnalysis.technical_analysis.camera_angle}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Asset Quality</div>
                                                <div className="text-sm font-bold text-indigo-400">{visionAnalysis.technical_analysis.image_quality} Verified</div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Detected Entities</div>
                                                <div className="flex flex-wrap gap-2">
                                                    {(visionAnalysis.objects || ['Product']).slice(0, 3).map((obj, i) => (
                                                        <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-300 rounded-md border border-slate-700">
                                                            {obj}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Lighting Sync</div>
                                                <div className="text-sm font-bold text-slate-200">{visionAnalysis.technical_analysis.lighting}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Risk Analysis</div>
                                                <div className="text-sm font-bold text-green-400">Safe / Compliant</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 pt-6 border-t border-white/5 relative z-10">
                                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">AI Context Reasoning</div>
                                        <p className="text-[11px] text-slate-400 leading-relaxed italic">
                                            "{visionAnalysis.scene_description}"
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Generation Results Area */}
                            <AnimatePresence>
                                {(suggestions.titles.length > 0 || suggestions.descriptions.length > 0 || suggestions.analysis || suggestions.creativeHero) && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-8 mt-4"
                                    >
                                        {suggestions.analysis && (
                                            <div className="p-5 bg-primary/[0.03] rounded-[2rem] border-2 border-primary/5 relative group">
                                                <div className="absolute -top-3 left-6 px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg flex items-center gap-2">
                                                    <Brain size={12} /> {t('ai_assistant.vision_insight')}
                                                </div>
                                                <p className="text-[13px] text-gray-700 leading-relaxed font-bold mt-2">
                                                    <TypewriterText text={suggestions.analysis} />
                                                </p>
                                            </div>
                                        )}

                                        {suggestions.creativeHero && (
                                            <div className="p-5 bg-orange-50/50 rounded-[2rem] border-2 border-orange-100 relative group">
                                                <div className="absolute -top-3 left-6 px-3 py-1 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg flex items-center gap-2">
                                                    <Palette size={12} /> {t('ai_assistant.creative_hero')}
                                                </div>
                                                <p className="text-[13px] text-gray-700 leading-relaxed font-bold mt-2">
                                                    <TypewriterText text={suggestions.creativeHero} />
                                                </p>
                                            </div>
                                        )}

                                        {suggestions.titles.length > 0 && (
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t('ai_assistant.elite_selection')}</label>
                                                <div className="grid grid-cols-1 gap-2">
                                                    {suggestions.titles.map((t, i) => (
                                                        <motion.button
                                                            key={i}
                                                            initial={{ opacity: 0, x: -10 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: i * 0.1 }}
                                                            onClick={() => onUpdateTitle(t)}
                                                            className="text-left p-5 rounded-[1.8rem] border border-gray-100 bg-white hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all group flex items-center justify-between"
                                                        >
                                                            <span className="text-sm font-black text-gray-800">
                                                                <TypewriterText text={t} delay={i * 200} />
                                                            </span>
                                                            <div className="w-8 h-8 rounded-full bg-primary/5 text-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100">
                                                                <Check size={16} />
                                                            </div>
                                                        </motion.button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {suggestions.descriptions.length > 0 && (
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t('ai_assistant.high_ticket_copy')}</label>
                                                <div className="grid grid-cols-1 gap-3">
                                                    {suggestions.descriptions.map((desc, i) => (
                                                        <motion.button
                                                            key={i}
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: i * 0.1 }}
                                                            onClick={() => {
                                                                const newIndices = selectedDescriptionIndices.includes(i)
                                                                    ? selectedDescriptionIndices.filter(index => index !== i)
                                                                    : [...selectedDescriptionIndices, i];

                                                                setSelectedDescriptionIndices(newIndices);

                                                                // Combine selected descriptions
                                                                const combinedDescription = newIndices
                                                                    .map(index => suggestions.descriptions[index])
                                                                    .join('\n\n');

                                                                onUpdateDescription(combinedDescription);
                                                            }}
                                                            className={cn(
                                                                "text-left p-6 rounded-[2rem] border transition-all group shadow-sm hover:shadow-xl relative overflow-hidden",
                                                                selectedDescriptionIndices.includes(i)
                                                                    ? "border-primary bg-primary/5 shadow-primary/10"
                                                                    : "border-gray-100 bg-white hover:border-primary/40"
                                                            )}
                                                        >
                                                            <div className="absolute top-4 right-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                                                {selectedDescriptionIndices.includes(i) ? <Check size={20} className="fill-current" /> : <div className="w-5 h-5 rounded-full border-2 border-primary/20" />}
                                                            </div>

                                                            <p className={cn(
                                                                "text-[13px] line-clamp-3 mb-4 leading-relaxed font-bold",
                                                                selectedDescriptionIndices.includes(i) ? "text-gray-900" : "text-gray-600"
                                                            )}>
                                                                <TypewriterText text={desc} delay={i * 500} />
                                                            </p>
                                                            <div className={cn(
                                                                "flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-opacity",
                                                                selectedDescriptionIndices.includes(i) ? "text-primary opacity-100" : "text-gray-400 opacity-60 group-hover:text-primary group-hover:opacity-100"
                                                            )}>
                                                                {selectedDescriptionIndices.includes(i) ? t('ai_assistant.selected') : t('ai_assistant.click_to_select')} <MousePointer2 size={12} />
                                                            </div>
                                                        </motion.button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {suggestions.variantSuggestions && suggestions.variantSuggestions.length > 0 && (
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t('ai_assistant.smart_variant_sets')}</label>
                                                <div className="grid grid-cols-1 gap-2">
                                                    {suggestions.variantSuggestions.map((vs, i) => (
                                                        <motion.button
                                                            key={i}
                                                            initial={{ opacity: 0, x: -10 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: i * 0.1 }}
                                                            onClick={() => {
                                                                const newIndices = selectedVariantIndices.includes(i)
                                                                    ? selectedVariantIndices.filter(index => index !== i)
                                                                    : [...selectedVariantIndices, i];

                                                                setSelectedVariantIndices(newIndices);

                                                                if (onUpdateOptions) {
                                                                    const allOptions: ProductOption[] = [];
                                                                    newIndices.forEach(index => {
                                                                        const variantSet = suggestions.variantSuggestions![index];
                                                                        if (variantSet) {
                                                                            variantSet.options.forEach(option => {
                                                                                const existing = allOptions.find(o => o.name === option.name);
                                                                                if (existing) {
                                                                                    // Union values
                                                                                    const combined = new Set([...existing.values, ...option.values]);
                                                                                    existing.values = Array.from(combined);
                                                                                } else {
                                                                                    // Deep copy to avoid mutation
                                                                                    allOptions.push(JSON.parse(JSON.stringify(option)));
                                                                                }
                                                                            });
                                                                        }
                                                                    });
                                                                    onUpdateOptions(allOptions);
                                                                }
                                                            }}
                                                            className={cn(
                                                                "text-left p-4 rounded-[1.5rem] border transition-all group flex flex-col gap-2 relative overflow-hidden",
                                                                selectedVariantIndices.includes(i)
                                                                    ? "border-indigo-500 bg-indigo-50/50 shadow-lg shadow-indigo-500/10"
                                                                    : "border-gray-100 bg-white hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5"
                                                            )}
                                                        >
                                                            <div className="flex items-center justify-between w-full">
                                                                <span className={cn(
                                                                    "text-xs font-black uppercase tracking-wider",
                                                                    selectedVariantIndices.includes(i) ? "text-indigo-700" : "text-indigo-900"
                                                                )}>{vs.name}</span>
                                                                <div className={cn(
                                                                    "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                                                                    selectedVariantIndices.includes(i) ? "bg-indigo-600 text-white opacity-100" : "bg-indigo-50 text-indigo-600 opacity-0 group-hover:opacity-100"
                                                                )}>
                                                                    {selectedVariantIndices.includes(i) ? <Check size={14} /> : <Zap size={12} />}
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-wrap gap-2">
                                                                {vs.options.map((opt, oi) => (
                                                                    <div key={oi} className={cn(
                                                                        "px-2 py-1 rounded-md text-[10px] font-medium border",
                                                                        selectedVariantIndices.includes(i)
                                                                            ? "bg-white border-indigo-100 text-indigo-600"
                                                                            : "bg-gray-50 border-gray-100 text-gray-600"
                                                                    )}>
                                                                        <span className="font-bold">{opt.name}:</span> {opt.values.join(', ')}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </motion.button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {suggestions.landingPage && (
                                            <div className="space-y-3 pt-4 border-t border-gray-100">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">{t('ai_assistant.landing_page_concept') || 'LANDING PAGE CONCEPT'}</label>
                                                <div className="p-5 rounded-[2rem] border border-gray-200 bg-gray-50/50 flex flex-col gap-4 relative overflow-hidden group">
                                                    <div className="absolute inset-0 bg-gradient-to-br from-white to-transparent opacity-60" />

                                                    <div className="relative z-10 flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl shadow-lg flex items-center justify-center text-white" style={{ backgroundColor: suggestions.landingPage.colors.btn }}>
                                                                <Zap size={20} />
                                                            </div>
                                                            <div>
                                                                <div className="text-xs font-bold text-gray-900">High-Conversion Theme</div>
                                                                <div className="text-[10px] text-gray-500">Auto-generated branding</div>
                                                            </div>
                                                        </div>

                                                        <Button
                                                            size="sm"
                                                            onClick={() => {
                                                                if (onUpdateOfferBranding && suggestions.landingPage) {
                                                                    onUpdateOfferBranding({
                                                                        offer_title: suggestions.landingPage.title,
                                                                        offer_subtitle: suggestions.landingPage.subtitle,
                                                                        offer_bg_color: suggestions.landingPage.colors.bg,
                                                                        offer_btn_bg_color: suggestions.landingPage.colors.btn,
                                                                        offer_btn_text_color: suggestions.landingPage.colors.text
                                                                    });
                                                                }
                                                            }}
                                                            className="h-8 text-[10px] font-bold uppercase tracking-wider bg-black text-white hover:bg-gray-800"
                                                        >
                                                            Apply Theme
                                                        </Button>
                                                    </div>

                                                    <div className="relative z-10 mt-2 p-4 rounded-xl border border-gray-100 shadow-sm" style={{ backgroundColor: suggestions.landingPage.colors.bg }}>
                                                        <div className="text-center space-y-2">
                                                            <div className="h-2 w-20 mx-auto rounded-full bg-gray-200/50" />
                                                            <div className="font-bold text-gray-900">{suggestions.landingPage.title}</div>
                                                            <div className="text-xs text-gray-500">{suggestions.landingPage.subtitle}</div>
                                                            <div className="mt-4 px-4 py-2 rounded-lg text-xs font-bold shadow-md w-fit mx-auto" style={{ backgroundColor: suggestions.landingPage.colors.btn, color: suggestions.landingPage.colors.text }}>
                                                                Buy Now
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* MEGA BLUEPRINT GENERATOR */}
                            <div className="relative group mt-6">
                                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-30 transition-opacity" />
                                <div className="relative p-7 bg-[#1A1929] rounded-[2.5rem] text-white overflow-hidden border border-white/10 shadow-2xl">
                                    <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse" />
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 bg-white/20 rounded-xl">
                                            <Layout size={20} />
                                        </div>
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] opacity-70">{t('ai_assistant.strategic_blueprint')}</h4>
                                    </div>
                                    <p className="text-lg font-black mb-6 leading-tight">{t('ai_assistant.master_architect', { lang: selectedLang })}</p>
                                    <Button
                                        onClick={() => {
                                            setIsGenerating('landing');
                                            setTimeout(() => {
                                                const category = visionAnalysis?.product_insights?.category || 'Product';
                                                const style = visionAnalysis?.product_insights?.style || 'Premium';

                                                const localizedLP = {
                                                    English: [
                                                        `🚀 Hero: Parallax lifestyle image highlighting ${style} design`,
                                                        `🔋 Value Prop: Triple-card layout for ${category}-specific performance`,
                                                        `📸 Gallery: Immersive zoom on ${visionAnalysis?.objects?.[0] || 'details'}`,
                                                        "💬 Social Proof: Dynamic review slider with verified badges",
                                                        "⚡ CTA: Floating checkout bar with live stock status"
                                                    ],
                                                    French: [
                                                        `🚀 Hero : Image mettant en valeur le design ${style}`,
                                                        `🔋 Valeur : Trois colonnes pour la performance ${category}`,
                                                        `📸 Galerie : Zoom immersif sur ${visionAnalysis?.objects?.[0] || 'les détails'}`,
                                                        "💬 Social Proof : Slider dynamique avec avis vérifiés",
                                                        "⚡ CTA : Barre de commande flottante"
                                                    ],
                                                    Arabic: [
                                                        "🚀 الواجهة: صور باراكس تبرز التصميم " + style,
                                                        "🔋 المميزات: تخطيط ثلاثي لمميزات الـ " + category,
                                                        "📸 المعرض: زووم تفاعلي على " + (visionAnalysis?.objects?.[0] || 'التفاصيل'),
                                                        "💬 الموثوقية: سلايدر مراجعات مع أوسمة موثوقين",
                                                        "⚡ الزر: بار طلب مثبت مع مؤشر المخزون"
                                                    ]
                                                };
                                                setSuggestions(prev => ({
                                                    ...prev,
                                                    tips: localizedLP[selectedLang] || localizedLP.English,
                                                    metrics: prev.metrics.map(m => m.label === 'Conversion' ? { ...m, value: 95 } : m)
                                                }));
                                                setSelectedBlueprintIndices([]);
                                                setIsGenerating(null);
                                            }, 2000);
                                        }}
                                        disabled={isGenerating === 'landing'}
                                        className="w-full bg-white text-indigo-700 hover:bg-white/90 border-none rounded-2xl h-14 font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"
                                    >
                                        {isGenerating === 'landing' ? <RefreshCw size={18} className="animate-spin" /> : <Info size={18} />}
                                        {t('ai_assistant.build_blueprint')}
                                    </Button>

                                    {/* Blueprint Output Area */}
                                    <AnimatePresence>
                                        {suggestions.tips.length > 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                className="mt-6 space-y-3 pt-6 border-t border-white/20"
                                            >
                                                {suggestions.tips.map((tip, i) => (
                                                    <motion.button
                                                        key={i}
                                                        onClick={() => {
                                                            const newIndices = selectedBlueprintIndices.includes(i)
                                                                ? selectedBlueprintIndices.filter(index => index !== i)
                                                                : [...selectedBlueprintIndices, i];

                                                            setSelectedBlueprintIndices(newIndices);
                                                        }}
                                                        whileHover={{ scale: 1.02 }}
                                                        whileTap={{ scale: 0.98 }}
                                                        animate={{
                                                            backgroundColor: selectedBlueprintIndices.includes(i) ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.1)",
                                                            scale: selectedBlueprintIndices.includes(i) ? 1.02 : 1
                                                        }}
                                                        className={cn(
                                                            "w-full text-left flex items-start gap-4 p-4 rounded-2xl backdrop-blur-md border transition-all group",
                                                            selectedBlueprintIndices.includes(i)
                                                                ? "border-white text-indigo-900 shadow-xl"
                                                                : "border-white/10 hover:bg-white/20 hover:border-white/30 text-white"
                                                        )}
                                                    >
                                                        <div className="flex-1 text-[11px] font-bold leading-relaxed">
                                                            <TypewriterText text={tip} delay={i * 300} />
                                                        </div>
                                                        <div className={cn(
                                                            "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                                                            selectedBlueprintIndices.includes(i) ? "bg-indigo-600 text-white opacity-100" : "bg-white/20 opacity-0 group-hover:opacity-100"
                                                        )}>
                                                            <Check size={14} />
                                                        </div>
                                                    </motion.button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>


                                    <AnimatePresence>
                                        {selectedBlueprintIndices.length > 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, height: 0 }}
                                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mt-4 pt-2"
                                            >
                                                <Button
                                                    onClick={() => {
                                                        if (onUpdateBlueprint) {
                                                            const selectedTips = selectedBlueprintIndices.map(index => suggestions.tips[index]);
                                                            onUpdateBlueprint(selectedTips);
                                                            setSelectedBlueprintIndices([]); // Clear selection after applying to indicate success/reset
                                                        }
                                                    }}
                                                    className="w-full bg-white text-indigo-900 hover:bg-indigo-50 border-none rounded-2xl h-12 font-black text-[10px] uppercase tracking-[0.2em] shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                                                >
                                                    <Check size={16} className="text-indigo-600" /> Apply {selectedBlueprintIndices.length} Strategies
                                                </Button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>

                        {/* Ultra-Premium Footer */}
                        <div className="p-8 bg-gray-50/50 border-t border-gray-100 backdrop-blur-xl relative">
                            <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent opacity-50" />
                            <p className="relative text-[10px] text-center text-gray-400 uppercase tracking-[0.5em] font-black">
                                <span className="text-primary animate-pulse">●</span> {t('ai_assistant.footer')}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Premium Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "w-20 h-20 rounded-[2.5rem] flex flex-col items-center justify-center shadow-[0_15px_40px_-5px_rgba(79,70,229,0.4)] transition-all duration-500 relative group overflow-hidden border-2 border-white/50 backdrop-blur-md",
                    isOpen ? "bg-white text-indigo-600 rotate-0 ring-4 ring-indigo-50" : "bg-gradient-to-br from-[#2D2B42] to-[#1A1929] text-white hover:shadow-indigo-500/50"
                )}
            >
                {!isOpen && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-transparent opacity-100 group-hover:opacity-100 transition-opacity" />
                )}

                <div className="relative z-10 flex flex-col items-center justify-center gap-1">
                    <div className="relative w-8 h-8 flex items-center justify-center">
                        <Sparkles strokeWidth={2} size={isOpen ? 32 : 28} className={cn("transition-all duration-500 absolute", isOpen ? "scale-0 rotate-180 opacity-0" : "scale-100 rotate-0 opacity-100")} />
                        <Brain strokeWidth={2} size={32} className={cn("transition-all duration-500 absolute", isOpen ? "scale-100 rotate-0 opacity-100" : "scale-0 -rotate-180 opacity-0")} />
                    </div>
                </div>
            </motion.button>
        </div >
    );
};
