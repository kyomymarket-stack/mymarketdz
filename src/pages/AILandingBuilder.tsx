import { useState } from 'react';
import { Upload, Sparkles, Wand2, Eye, Download, Copy, Check, Palette, Layout, FileText, ShoppingBag, Target, Heart, Star, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

interface ProductAnalysis {
    productType: string;
    niche: string;
    category: string;
    materials: string[];
    usage: string;
    targetCustomer: string;
}

interface ProductData {
    name: string;
    features: string[];
    functions: string[];
    usp: string[];
    problems: string[];
    benefits: string[];
    scenarios: string[];
}

interface Titles {
    shopify: string;
    marketing: string;
    luxury: string;
}

interface Description {
    short: string;
    long: string;
    bullets: string[];
}

interface ColorPalette {
    primary: string;
    secondary: string;
    background: string;
    cta: string;
    reason: string;
    style: 'luxury' | 'budget';
}

interface LandingPageCopy {
    hero: string;
    subheadline: string;
    cta: string;
    problem: string;
    solution: string;
    howItWorks: string;
    beforeAfter: { before: string; after: string };
    benefits: string[];
    useCases: string[];
    whyChoose: string[];
    reviews: { name: string; comment: string; rating: number }[];
    faq: { question: string; answer: string }[];
}

interface GeneratedContent {
    analysis: ProductAnalysis;
    data: ProductData;
    titles: Titles;
    description: Description;
    landingPageCopy: LandingPageCopy;
    colorPalette: ColorPalette;
    pageStructure: string[];
    imagePrompt: string;
    webSearchData?: {
        productName: string;
        description: string;
        features: string[];
        specifications?: string[];
        price?: string;
        reviews?: string[];
        marketInfo?: string;
    };
    options?: Array<{ name: string; values: string[] }>;
}

type TabType = 'upload' | 'analysis' | 'copy' | 'design' | 'preview';

export default function AILandingBuilder() {
    const [activeTab, setActiveTab] = useState<TabType>('upload');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [selectedStyle, setSelectedStyle] = useState<'luxury' | 'budget'>('luxury');
    const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
    const [copiedSection, setCopiedSection] = useState<string>('');
    const [enableWebSearch, setEnableWebSearch] = useState(true);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAnalyze = async () => {
        if (!selectedImage || !imagePreview) return;

        setIsAnalyzing(true);

        try {
            // Import the AI analysis service
            const { analyzeProductImage } = await import('../lib/aiLandingAnalysis');

            // Call the real AI analysis
            const analysis = await analyzeProductImage({
                imageDataUrl: imagePreview,
                style: selectedStyle,
                enableWebSearch: enableWebSearch
            });

            // Set the generated content
            setGeneratedContent(analysis);
            setActiveTab('analysis');

        } catch (error) {
            console.error('Analysis error:', error);

            // Show beautiful, helpful error message
            const errorMessage = (error as Error).message;

            // Create a custom styled alert
            const alertDiv = document.createElement('div');
            alertDiv.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 40px;
                border-radius: 24px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                max-width: 600px;
                z-index: 10000;
                font-family: system-ui, -apple-system, sans-serif;
                direction: rtl;
                text-align: right;
            `;

            alertDiv.innerHTML = `
                <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
                <h2 style="font-size: 24px; margin-bottom: 16px; font-weight: bold;">تحذير | Warning</h2>
                <pre style="background: rgba(0,0,0,0.2); padding: 20px; border-radius: 12px; white-space: pre-wrap; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">${errorMessage}</pre>
                <button onclick="this.parentElement.remove()" style="
                    background: white;
                    color: #667eea;
                    border: none;
                    padding: 12px 32px;
                    border-radius: 12px;
                    font-weight: bold;
                    cursor: pointer;
                    font-size: 16px;
                    width: 100%;
                ">فهمت | Got It ✓</button>
            `;

            document.body.appendChild(alertDiv);

            // Remove after 15 seconds
            setTimeout(() => alertDiv.remove(), 15000);

            // Fallback to demo content for demonstration
            console.log('Falling back to demo content...');
            const mockContent: GeneratedContent = {
                analysis: {
                    productType: 'منتج عصري ومبتكر',
                    niche: 'حسب نوع المنتج المرفوع',
                    category: 'منتجات استهلاكية',
                    materials: ['مواد عالية الجودة', 'تصميم متقن', 'آمن للاستخدام'],
                    usage: 'المنزل / الحياة اليومية',
                    targetCustomer: 'العائلات الجزائرية، الباحثون عن الجودة والسعر المناسب'
                },
                data: {
                    name: 'منتج مميز - حل مثالي لاحتياجاتك',
                    features: [
                        'تصميم عصري وعملي',
                        'مواد عالية الجودة',
                        'سهل الاستخدام والصيانة',
                        'مناسب لجميع الأعمار',
                        'يوفر الوقت والجهد'
                    ],
                    functions: [
                        'حل المشاكل اليومية',
                        'توفير الراحة والعملية',
                        'تحسين جودة الحياة',
                        'سهولة الاستخدام',
                        'متانة طويلة الأمد'
                    ],
                    usp: [
                        'جودة عالمية بسعر جزائري',
                        'تصميم حصري غير متوفر في الأسواق',
                        'ضمان كامل لمدة سنة',
                        'توصيل سريع لجميع الولايات',
                        'دعم فني باللغة العربية'
                    ],
                    problems: [
                        'المشاكل اليومية التي يواجهها المستخدمون',
                        'صعوبة إيجاد منتج بهذه الجودة',
                        'الأسعار المرتفعة في الأسواق',
                        'عدم توفر الضمانات',
                        'خدمة العملاء الضعيفة'
                    ],
                    benefits: [
                        'راحة وسهولة في الاستخدام',
                        'توفير المال والوقت',
                        'جودة مضمونة',
                        'دعم محلي متاح',
                        'رضا تام مضمون'
                    ],
                    scenarios: [
                        'الاستخدام اليومي في المنزل',
                        'هدية مثالية للعائلة والأصدقاء',
                        'مناسب للمناسبات الخاصة',
                        'حل عملي وسريع',
                        'استثمار طويل الأمد'
                    ]
                },
                titles: {
                    shopify: 'منتج مميز - Premium Product',
                    marketing: '✨ اكتشف الحل المثالي لاحتياجاتك اليومية!',
                    luxury: 'Premium Elite Product - منتج النخبة'
                },
                description: {
                    short: 'منتج عصري ومبتكر يلبي احتياجاتك اليومية بجودة عالية وسعر مناسب. مثالي للعائلات الجزائرية!',
                    long: 'هل تبحث عن الحل المثالي؟ 🤔\n\nهذا المنتج صُمم خصيصاً لتلبية احتياجاتك اليومية بأفضل جودة وسعر مناسب. مصنوع من مواد عالية الجودة، آمنة وموثوقة.\n\nمع هذا المنتج، ستحصل على الراحة والعملية التي تبحث عنها! ✨\n\nجودة عالمية، سعر جزائري، وضمان كامل. اطلب الآن والدفع عند الاستلام!',
                    bullets: [
                        '✅ جودة عالية ومضمونة',
                        '✅ سعر مناسب للجميع',
                        '✅ تصميم عصري وعملي',
                        '✅ سهل الاستخدام',
                        '✅ ضمان سنة كاملة',
                        '✅ توصيل لجميع ولايات الجزائر',
                        '✅ الدفع عند الاستلام'
                    ]
                },
                landingPageCopy: {
                    hero: '✨ اكتشف الحل المثالي لاحتياجاتك اليومية!',
                    subheadline: 'منتج عصري بجودة عالية وسعر مناسب - مصمم خصيصاً للعائلة الجزائرية',
                    cta: 'اطلب الآن - الدفع عند الاستلام',
                    problem: 'تبحث عن الجودة؟ سئمت من الأسعار المرتفعة؟ تريد منتج موثوق؟ وجدت الحل!',
                    solution: 'هذا المنت ج يجمع بين الجودة العالية والسعر المناسب. مصمم خصيصاً للسوق الجزائري!',
                    howItWorks: '1️⃣ اطلب المنتج\n2️⃣ يصلك في 24-72 ساعة\n3️⃣ ادفع عند الاستلام\n4️⃣ استمتع بالجودة',
                    beforeAfter: {
                        before: 'قبل: مشاكل يومية، تكاليف مرتفعة، عدم الرضا',
                        after: 'بعد: راحة تامة، حل عملي، رضا كامل'
                    },
                    benefits: [
                        '💎 جودة عالمية مضمونة',
                        '⏰ توفير الوقت والجهد',
                        '🛡️ ضمان سنة كاملة',
                        '✨ تصميم عصري',
                        '💰 سعر مناسب للجميع'
                    ],
                    useCases: [
                        'الاستخدام اليومي',
                        'المناسبات الخاصة',
                        'هدية مثالية',
                        'الحل العملي',
                        'الاستثمار طويل الأمد'
                    ],
                    whyChoose: [
                        '✅ جودة عالمية مضمونة',
                        '✅ توصيل لكل الوطن',
                        '✅ الدفع عند الاستلام',
                        '✅ ضمان سنة كاملة',
                        '✅ دعم فني بالعربية',
                        '✅ استرجاع خلال 7 أيام'
                    ],
                    reviews: [
                        { name: 'أحمد من الجزائر العاصمة', comment: 'ماشاء الله! منتج ممتاز والجودة فوق التوقعات. ننصح بيه! 👍', rating: 5 },
                        { name: 'سارة من وهران', comment: 'المنتج وصل بسرعة، الجودة رائعة. راضية جداً! ❤️', rating: 5 },
                        { name: 'كريم من قسنطينة', comment: 'صراحة حاجة ممتازة! السعر معقول والجودة عالية. شكراً! 🌟', rating: 5 }
                    ],
                    faq: [
                        { question: 'كيفاش نقدر نطلب؟', answer: 'اضغط على زر "اطلب الآن" وعمر الاستمارة بمعلوماتك. فريقنا راح يتصل بيك للتأكيد.' },
                        { question: 'التوصيل لكل الولايات؟', answer: 'نعم! نوصلو لجميع الولايات الـ48 في الجزائر خلال 24-72 ساعة.' },
                        { question: 'كيفاش ندفع؟', answer: 'الدفع عند الاستلام! تدفع فقط عندما يوصلك المنتج لباب الدار.' },
                        { question: 'فيه ضمان؟', answer: 'نعم! ضمان سنة كاملة ضد عيوب الصناعة.' },
                        { question: 'نقدر نرجعو؟', answer: 'إذا المنتج ما عجبكش، تقدر ترجعو خلال 7 أيام واسترجاع الفلوس كاملة.' }
                    ]
                },
                colorPalette: {
                    style: selectedStyle,
                    primary: selectedStyle === 'luxury' ? '#1a1a1a' : '#2563eb',
                    secondary: selectedStyle === 'luxury' ? '#d4af37' : '#10b981',
                    background: selectedStyle === 'luxury' ? '#f5f5f0' : '#ffffff',
                    cta: selectedStyle === 'luxury' ? '#d4af37' : '#ea580c',
                    reason: selectedStyle === 'luxury'
                        ? 'الألوان الداكنة والذهبية تعطي انطباع الفخامة والثقة، مما يزيد من قيمة المنتج المدركة ويشجع على الشراء في السوق الجزائري.'
                        : 'الألوان الزاهية والدافئة تجذب الانتباه وتخلق شعور بالإثارة والعرض المحدود، مما يزيد معدل التحويل لدى الجمهور الكبير.'
                },
                pageStructure: [
                    '1. صورة المنتج البطلة (Hero)',
                    '2. عنوان قوي وجذاب',
                    '3. عرض القيمة (Value Proposition)',
                    '4. صور المنتج أثناء الاستخدام',
                    '5. شبكة الفوائد (Benefits Grid)',
                    '6. قائمة المميزات',
                    '7. كيف يعمل (3-4 خطوات)',
                    '8. قبل وبعد (Before/After)',
                    '9. آراء العملاء',
                    '10. العرض + زر الشراء',
                    '11. الأسئلة الشائعة',
                    '12. Footer مع معلومات التواصل'
                ],
                imagePrompt: `Create a modern, mobile-first Shopify landing page design for an Algerian e-commerce product:

REQUIREMENTS:
- Mobile UI design (375px width)
- Arabic typography (RTL layout)
- Modern, clean aesthetic
- Product photography based on uploaded image
- Algerian e-commerce style

HERO SECTION:
- Large product image (full width)
- Arabic headline with emotional appeal
- CTA button: "اطلب الآن 🛒"
- Trust badges: "توصيل مجاني" "الدفع عند الاستلام" "ضمان سنة"

BENEFITS SECTION:
- 6 benefit cards with icons
- Soft gradient background (#f8fafc to #e0f2fe)

COLOR SCHEME:
${selectedStyle === 'luxury' ? `
- Primary: Black (#1a1a1a)
- Accent: Gold (#d4af37)
- Background: Beige (#f5f5f0)
- CTA: Gold gradient
` : `
- Primary: Blue (#2563eb)
- Accent: Green (#10b981)
- Background: White (#ffffff)
- CTA: Orange (#ea580c)
`}

STYLE: ${selectedStyle === 'luxury' ? 'Premium, elegant, sophisticated' : 'Energetic, accessible, mass-market'}`,
                webSearchData: {
                    productName: 'Smart Home Assistant Pro',
                    description: 'An advanced smart home device that integrates with all your smart appliances, offering voice control, energy management, and enhanced security features.',
                    features: [
                        'Voice-activated control',
                        'Compatible with over 100 smart devices',
                        'Real-time energy monitoring',
                        'Advanced security alerts',
                        'Multi-room audio synchronization'
                    ]
                },
                options: [
                    {
                        name: 'Color',
                        values: ['Black', 'White', 'Space Gray']
                    },
                    {
                        name: 'Storage',
                        values: ['64GB', '128GB']
                    }
                ]
            };

            setGeneratedContent(mockContent);
            setActiveTab('analysis');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const copyToClipboard = (text: string, section: string) => {
        navigator.clipboard.writeText(text);
        setCopiedSection(section);
        setTimeout(() => setCopiedSection(''), 2000);
    };

    const tabs: { id: TabType; label: string; icon: any }[] = [
        { id: 'upload', label: 'رفع الصورة', icon: Upload },
        { id: 'analysis', label: 'التحليل', icon: Target },
        { id: 'copy', label: 'محتوى الصفحة', icon: FileText },
        { id: 'design', label: 'التصميم', icon: Palette },
        { id: 'preview', label: 'معاينة', icon: Eye }
    ];

    const renderUploadTab = () => (
        <div className="space-y-8">
            {/* Premium Header */}
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl mb-4 animate-pulse">
                    <Upload className="text-white" size={32} />
                </div>
                <h2 className="text-3xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                    ارفع صورة المنتج
                </h2>
                <p className="text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
                    سيقوم الذكاء الاصطناعي بتحليل المنتج وإنشاء صفحة هبوط احترافية محسّنة للسوق الجزائري
                </p>
            </div>

            {!imagePreview ? (
                <label className="group relative block">
                    {/* Animated Background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>

                    {/* Main Upload Area */}
                    <div className="relative flex flex-col items-center justify-center w-full min-h-[400px] border-2 border-dashed border-gray-300 rounded-3xl cursor-pointer overflow-hidden bg-gradient-to-br from-white via-gray-50 to-indigo-50/30 hover:border-indigo-400 transition-all duration-300 shadow-lg hover:shadow-2xl">
                        {/* Decorative Elements */}
                        <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-to-br from-indigo-100/50 to-transparent rounded-full -translate-x-20 -translate-y-20 group-hover:scale-150 transition-transform duration-700"></div>
                        <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-br from-purple-100/50 to-transparent rounded-full translate-x-20 translate-y-20 group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="relative z-10 flex flex-col items-center justify-center space-y-6 p-8">
                            {/* Icon Container */}
                            <div className="relative">
                                <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Upload className="text-white" size={48} />
                                </div>
                                {/* Floating Badge */}
                                <div className="absolute -top-2 -right-2 w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg animate-bounce">
                                    <Sparkles size={20} className="text-white" />
                                </div>
                                {/* Pulse Effect */}
                                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-500 opacity-25 animate-ping"></div>
                            </div>

                            {/* Text Content */}
                            <div className="text-center space-y-3">
                                <p className="text-2xl font-black text-gray-800 group-hover:text-indigo-600 transition-colors">
                                    اضغط أو اسحب الصورة هنا
                                </p>
                                <p className="text-sm text-gray-500 font-medium">
                                    PNG, JPG, WEBP • حجم أقصى 10MB
                                </p>
                                <div className="flex items-center justify-center gap-2 pt-2">
                                    <div className="h-px w-12 bg-gradient-to-r from-transparent to-indigo-300"></div>
                                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">AI Powered</span>
                                    <div className="h-px w-12 bg-gradient-to-l from-transparent to-indigo-300"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
            ) : (
                <div className="space-y-8">
                    {/* Image Preview Card */}
                    <div className="relative group">
                        {/* Glow Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-2xl group-hover:blur-3xl transition-all duration-500"></div>

                        <div className="relative rounded-3xl overflow-hidden border-4 border-white shadow-2xl bg-white">
                            <img src={imagePreview} alt="Preview" className="w-full h-auto" />

                            {/* Image Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                            {/* Delete Button */}
                            <button
                                onClick={() => { setImagePreview(''); setSelectedImage(null); setGeneratedContent(null); }}
                                className="absolute top-6 right-6 bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-bold hover:from-red-600 hover:to-pink-600 transition-all shadow-xl hover:shadow-2xl hover:scale-105 flex items-center gap-2"
                            >
                                <span>حذف الصورة</span>
                            </button>

                            {/* Image Info Badge */}
                            <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-lg">
                                <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">جاهز للتحليل</p>
                            </div>
                        </div>
                    </div>

                    {/* Style Selector Card */}
                    <div className="relative">
                        {/* Card Glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-3xl blur-xl"></div>

                        <div className="relative bg-white rounded-3xl p-8 shadow-xl border-2 border-gray-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                                    <Palette size={24} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900">اختر نمط التصميم</h3>
                                    <p className="text-sm text-gray-500">حدد الأسلوب المناسب لمنتجك</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Luxury Style */}
                                <button
                                    onClick={() => setSelectedStyle('luxury')}
                                    className={cn(
                                        "group relative p-8 rounded-2xl border-3 transition-all duration-300 overflow-hidden",
                                        selectedStyle === 'luxury'
                                            ? 'border-yellow-500 shadow-2xl scale-105'
                                            : 'border-gray-200 hover:border-yellow-300 hover:shadow-lg'
                                    )}
                                >
                                    {/* Background Gradient */}
                                    <div className={cn(
                                        "absolute inset-0 transition-opacity duration-300",
                                        selectedStyle === 'luxury'
                                            ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-black opacity-100'
                                            : 'bg-gradient-to-br from-gray-50 to-white opacity-100'
                                    )}></div>

                                    {/* Content */}
                                    <div className="relative z-10 space-y-4">
                                        <div className={cn(
                                            "w-16 h-16 rounded-2xl mx-auto flex items-center justify-center transition-all duration-300",
                                            selectedStyle === 'luxury'
                                                ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-xl'
                                                : 'bg-gradient-to-br from-gray-100 to-gray-200'
                                        )}>
                                            <Star className={cn("transition-all duration-300", selectedStyle === 'luxury' ? 'text-white' : 'text-gray-400')} size={32} />
                                        </div>
                                        <div className="text-center">
                                            <p className={cn("text-2xl font-black mb-1 transition-colors", selectedStyle === 'luxury' ? 'text-white' : 'text-gray-900')}>
                                                فاخر
                                            </p>
                                            <p className={cn("text-sm font-medium transition-colors", selectedStyle === 'luxury' ? 'text-yellow-400' : 'text-gray-500')}>
                                                Luxury Premium
                                            </p>
                                            <p className={cn("text-xs mt-2 transition-colors", selectedStyle === 'luxury' ? 'text-gray-300' : 'text-gray-400')}>
                                                للمنتجات الراقية والفخمة
                                            </p>
                                        </div>
                                        {selectedStyle === 'luxury' && (
                                            <div className="absolute top-4 right-4">
                                                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-lg animate-pulse">
                                                    <Check size={16} className="text-white" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </button>

                                {/* Budget Style */}
                                <button
                                    onClick={() => setSelectedStyle('budget')}
                                    className={cn(
                                        "group relative p-8 rounded-2xl border-3 transition-all duration-300 overflow-hidden",
                                        selectedStyle === 'budget'
                                            ? 'border-blue-500 shadow-2xl scale-105'
                                            : 'border-gray-200 hover:border-blue-300 hover:shadow-lg'
                                    )}
                                >
                                    {/* Background Gradient */}
                                    <div className={cn(
                                        "absolute inset-0 transition-opacity duration-300",
                                        selectedStyle === 'budget'
                                            ? 'bg-gradient-to-br from-blue-500 via-cyan-500 to-green-500 opacity-100'
                                            : 'bg-gradient-to-br from-gray-50 to-white opacity-100'
                                    )}></div>

                                    {/* Content */}
                                    <div className="relative z-10 space-y-4">
                                        <div className={cn(
                                            "w-16 h-16 rounded-2xl mx-auto flex items-center justify-center transition-all duration-300",
                                            selectedStyle === 'budget'
                                                ? 'bg-white/20 backdrop-blur-sm shadow-xl'
                                                : 'bg-gradient-to-br from-gray-100 to-gray-200'
                                        )}>
                                            <ShoppingBag className={cn("transition-all duration-300", selectedStyle === 'budget' ? 'text-white' : 'text-gray-400')} size={32} />
                                        </div>
                                        <div className="text-center">
                                            <p className={cn("text-2xl font-black mb-1 transition-colors", selectedStyle === 'budget' ? 'text-white' : 'text-gray-900')}>
                                                شعبي
                                            </p>
                                            <p className={cn("text-sm font-medium transition-colors", selectedStyle === 'budget' ? 'text-blue-100' : 'text-gray-500')}>
                                                Budget Friendly
                                            </p>
                                            <p className={cn("text-xs mt-2 transition-colors", selectedStyle === 'budget' ? 'text-white/80' : 'text-gray-400')}>
                                                للمنتجات الشعبية والميسورة
                                            </p>
                                        </div>
                                        {selectedStyle === 'budget' && (
                                            <div className="absolute top-4 right-4">
                                                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-lg animate-pulse">
                                                    <Check size={16} className="text-white" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Web Search Toggle */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-3xl blur-xl"></div>

                        <div className="relative bg-white rounded-3xl p-6 shadow-xl border-2 border-gray-100">
                            <label className="flex items-center gap-4 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={enableWebSearch}
                                    onChange={(e) => setEnableWebSearch(e.target.checked)}
                                    className="w-6 h-6 rounded-lg border-2 border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                                            <Sparkles size={20} className="text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-gray-900">🌐 البحث عبر الإنترنت</h3>
                                            <p className="text-sm text-gray-500">البحث في جوجل للحصول على معلومات إضافية عن المنتج</p>
                                        </div>
                                    </div>
                                </div>
                            </label>
                            <p className="text-xs text-gray-400 mt-3 pr-10">سيتم استخدام Google Search API للبحث عن اسم المنتج، المواصفات، الأسعار، والمراجعات عبر الإنترنت لإنشاء محتوى أكثر دقة واحترافية.</p>
                        </div>
                    </div>

                    {/* Analyze Button */}
                    <Button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                        className="w-full h-16 text-lg font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-[1.02] rounded-2xl group relative overflow-hidden"
                    >
                        {/* Button Shine Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>

                        <div className="relative z-10 flex items-center justify-center gap-3">
                            {isAnalyzing ? (
                                <>
                                    <Wand2 className="animate-spin" size={24} />
                                    <span>جاري التحليل بالذكاء الاصطناعي...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles size={24} className="animate-pulse" />
                                    <span>تحليل وإنشاء صفحة الهبوط الآن</span>
                                    <div className="w-2 h-2 rounded-full bg-white animate-ping"></div>
                                </>
                            )}
                        </div>
                    </Button>

                    {/* Info Cards */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { icon: Wand2, label: 'AI Analysis', value: 'Smart', color: 'from-purple-500 to-indigo-500' },
                            { icon: Target, label: 'Algerian Market', value: '🇩🇿', color: 'from-green-500 to-emerald-500' },
                            { icon: TrendingUp, label: 'High Convert', value: '100%', color: 'from-orange-500 to-red-500' },
                        ].map((item, i) => (
                            <div key={i} className="relative group">
                                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-10 rounded-2xl blur-xl group-hover:opacity-20 transition-all", item.color)}></div>
                                <div className="relative bg-white p-4 rounded-2xl border-2 border-gray-100 shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all">
                                    <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center mb-3 shadow-lg", item.color)}>
                                        <item.icon className="text-white" size={20} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{item.label}</p>
                                    <p className="text-lg font-black text-gray-900">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );

    const renderAnalysisTab = () => {
        if (!generatedContent) return <div className="text-center text-gray-500 py-20">لا يوجد تحليل متاح</div>;

        return (
            <div className="space-y-6">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-3xl text-white">
                    <h2 className="text-2xl font-black mb-2">📊 تحليل المنتج</h2>
                    <p className="text-indigo-100 text-sm">نتائج التحليل بالذكاء الاصطناعي</p>
                </div>

                <div className="grid gap-4">
                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <h3 className="font-black text-gray-900 mb-3">🎯 التحليل الأساسي</h3>
                        <div className="space-y-2 text-sm">
                            <p><strong>نوع المنتج:</strong> {generatedContent.analysis.productType}</p>
                            <p><strong>الفئة:</strong> {generatedContent.analysis.niche}</p>
                            <p><strong>التصنيف:</strong> {generatedContent.analysis.category}</p>
                            <p><strong>الاستخدام:</strong> {generatedContent.analysis.usage}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <h3 className="font-black text-gray-900 mb-3">👥 الجمهور المستهدف</h3>
                        <p className="text-sm text-gray-700">{generatedContent?.analysis?.targetCustomer || 'غير محدد'}</p>
                    </div>

                    {/* Web Search Data Section */}
                    {generatedContent?.webSearchData && (
                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border-2 border-blue-200 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                                    <Sparkles size={20} className="text-white" />
                                </div>
                                <h3 className="font-black text-gray-900">🌐 معلومات من الإنترنت</h3>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Product Name (من البحث)</p>
                                    <p className="text-sm font-semibold text-gray-900">{generatedContent.webSearchData?.productName}</p>
                                </div>
                                {generatedContent.webSearchData?.description && (
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase mb-1">Web Description</p>
                                        <p className="text-sm text-gray-700">{generatedContent.webSearchData.description}</p>
                                    </div>
                                )}
                                {generatedContent.webSearchData?.features && generatedContent.webSearchData.features.length > 0 && (
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase mb-2">Features Found Online</p>
                                        <ul className="space-y-1">
                                            {generatedContent.webSearchData.features.map((feature, idx) => (
                                                <li key={idx} className="text-xs text-gray-600 flex items-start gap-2">
                                                    <span className="text-blue-500 mt-0.5">•</span>
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Product Options/Variants */}
                    {generatedContent?.options && generatedContent.options.length > 0 && (
                        <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                            <h3 className="font-black text-gray-900 mb-3">⚙️ خيارات المنتج</h3>
                            <div className="space-y-3">
                                {generatedContent.options.map((option, idx) => (
                                    <div key={idx} className="p-3 bg-gray-50 rounded-xl">
                                        <p className="text-xs font-bold text-gray-500 uppercase mb-2">{option.name}</p>
                                        <div className="flex flex-wrap gap-2">
                                            {option.values.map((value, vidx) => (
                                                <span key={vidx} className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700">
                                                    {value}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <h3 className="font-black text-gray-900 mb-3">🏆 العناوين (Titles)</h3>
                        <div className="space-y-3">
                            {Object.entries(generatedContent.titles).map(([key, value]) => (
                                <div key={key} className="flex items-start justify-between gap-2 p-3 bg-gray-50 rounded-xl">
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">{key}</p>
                                        <p className="text-sm font-semibold text-gray-900">{value}</p>
                                    </div>
                                    <button
                                        onClick={() => copyToClipboard(value, `title-${key}`)}
                                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        {copiedSection === `title-${key}` ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <h3 className="font-black text-gray-900 mb-3">💎 نقاط البيع الفريدة (USP)</h3>
                        <ul className="space-y-2">
                            {generatedContent.data.usp.map((point, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm">
                                    <TrendingUp size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        );
    };

    const renderCopyTab = () => {
        if (!generatedContent) return <div className="text-center text-gray-500 py-20">لا يوجد محتوى متاح</div>;

        return (
            <div className="space-y-6">
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-3xl text-white">
                    <h2 className="text-2xl font-black mb-2">✍️ محتوى صفحة الهبوط</h2>
                    <p className="text-green-100 text-sm">نصوص جاهزة للنسخ والاستخدام</p>
                </div>

                <div className="grid gap-4">
                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-black text-gray-900">📣 العنوان الرئيسي</h3>
                            <button onClick={() => copyToClipboard(generatedContent.landingPageCopy?.hero || '', 'hero')} className="p-2 hover:bg-gray-100 rounded-lg">
                                {copiedSection === 'hero' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                            </button>
                        </div>
                        <p className="text-lg font-bold text-gray-900">{generatedContent.landingPageCopy?.hero || 'غير متوفر'}</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-black text-gray-900">📝 الوصف الطويل</h3>
                            <button onClick={() => copyToClipboard(generatedContent.description?.long || '', 'desc-long')} className="p-2 hover:bg-gray-100 rounded-lg">
                                {copiedSection === 'desc-long' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                            </button>
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-line">{generatedContent.description?.long || 'غير متوفر'}</p>
                    </div>

                    {generatedContent.landingPageCopy?.reviews && generatedContent.landingPageCopy.reviews.length > 0 && (
                        <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                            <h3 className="font-black text-gray-900 mb-3">⭐ آراء العملاء</h3>
                            <div className="space-y-4">
                                {generatedContent.landingPageCopy.reviews.map((review, idx) => (
                                    <div key={idx} className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="flex gap-0.5">
                                                {[...Array(review.rating || 5)].map((_, i) => (
                                                    <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
                                                ))}
                                            </div>
                                            <span className="font-bold text-sm">{review.name}</span>
                                        </div>
                                        <p className="text-sm text-gray-700">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {generatedContent.landingPageCopy?.faq && generatedContent.landingPageCopy.faq.length > 0 && (
                        <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                            <h3 className="font-black text-gray-900 mb-3">❓ الأسئلة الشائعة (FAQ)</h3>
                            <div className="space-y-3">
                                {generatedContent.landingPageCopy.faq.map((item, idx) => (
                                    <div key={idx} className="p-4 bg-gray-50 rounded-xl">
                                        <p className="font-bold text-sm text-gray-900 mb-2">س: {item.question}</p>
                                        <p className="text-sm text-gray-700">ج: {item.answer}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderDesignTab = () => {
        if (!generatedContent) return <div className="text-center text-gray-500 py-20">لا يوجد تصميم متاح</div>;

        return (
            <div className="space-y-6">
                <div className="bg-gradient-to-br from-pink-500 to-rose-600 p-6 rounded-3xl text-white">
                    <h2 className="text-2xl font-black mb-2">🎨 دليل التصميم</h2>
                    <p className="text-pink-100 text-sm">الألوان والتخطيط الموصى بها</p>
                </div>

                {generatedContent.colorPalette && (
                    <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                        <h3 className="font-black text-gray-900 mb-4">🌈 لوحة الألوان</h3>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            {[
                                { label: 'Primary', color: generatedContent.colorPalette.primary },
                                { label: 'Secondary', color: generatedContent.colorPalette.secondary },
                                { label: 'Background', color: generatedContent.colorPalette.background },
                                { label: 'CTA Button', color: generatedContent.colorPalette.cta },
                            ].map((item) => (
                                <div key={item.label} className="space-y-2">
                                    <div
                                        className="h-20 rounded-xl border-2 border-gray-200 shadow-sm"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <div className="text-center">
                                        <p className="text-xs font-bold text-gray-900">{item.label}</p>
                                        <p className="text-xs text-gray-500 font-mono">{item.color}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 bg-indigo-50 rounded-xl border-2 border-indigo-100">
                            <p className="text-xs font-bold text-indigo-900 mb-1">💡 سبب الاختيار:</p>
                            <p className="text-xs text-indigo-700">{generatedContent.colorPalette.reason}</p>
                        </div>
                    </div>
                )}

                <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                    <h3 className="font-black text-gray-900 mb-4">📐 هيكل الصفحة</h3>
                    <div className="space-y-2">
                        {generatedContent.pageStructure.map((section, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                                    {idx + 1}
                                </div>
                                <p className="text-sm font-medium text-gray-700">{section}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-black text-gray-900">🤖 AI Image Prompt</h3>
                        <button onClick={() => copyToClipboard(generatedContent.imagePrompt, 'prompt')} className="p-2 hover:bg-gray-100 rounded-lg">
                            {copiedSection === 'prompt' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                        </button>
                    </div>
                    <p className="text-xs text-gray-700 font-mono whitespace-pre-line bg-gray-50 p-4 rounded-xl max-h-60 overflow-y-auto">
                        {generatedContent.imagePrompt}
                    </p>
                </div>
            </div>
        );
    };

    const renderPreviewTab = () => {
        if (!generatedContent) return <div className="text-center text-gray-500 py-20">لا توجد معاينة متاحة</div>;

        return (
            <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-6 rounded-3xl text-white">
                    <h2 className="text-2xl font-black mb-2">👁️ معاينة الصفحة</h2>
                    <p className="text-blue-100 text-sm">عرض توضيحي لصفحة الهبوط</p>
                </div>

                <div className="bg-gray-100 p-8 rounded-3xl">
                    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
                        {/* Hero Section Preview */}
                        <div className="relative h-80 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                            {imagePreview && (
                                <img src={imagePreview} alt="Product" className="absolute inset-0 w-full h-full object-cover" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <div className="relative z-10 text-center text-white px-6 space-y-4">
                                <h1 className="text-2xl font-black">{generatedContent.landingPageCopy.hero}</h1>
                                <button
                                    className="px-6 py-3 rounded-xl font-black shadow-xl transition-transform hover:scale-105"
                                    style={{ backgroundColor: generatedContent.colorPalette.cta }}
                                >
                                    {generatedContent.landingPageCopy.cta}
                                </button>
                            </div>
                        </div>

                        {/* Benefits Preview */}
                        <div className="p-6 space-y-4">
                            <h3 className="font-black text-lg text-gray-900">المميزات:</h3>
                            {generatedContent.landingPageCopy.benefits.slice(0, 3).map((benefit, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <Heart size={20} className="text-red-500 flex-shrink-0" />
                                    <p className="text-sm text-gray-700">{benefit}</p>
                                </div>
                            ))}
                        </div>

                        {/* Review Preview */}
                        <div className="px-6 pb-6">
                            <div className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex gap-0.5">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />
                                        ))}
                                    </div>
                                    <span className="font-bold text-xs">{generatedContent.landingPageCopy.reviews[0].name}</span>
                                </div>
                                <p className="text-xs text-gray-700">{generatedContent.landingPageCopy.reviews[0].comment}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Button className="flex-1 bg-green-600 hover:bg-green-700">
                        <Download size={20} />
                        تصدير HTML
                    </Button>
                    <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                        <Eye size={20} />
                        معاينة كاملة
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30">
            <div className="flex flex-col gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Premium Header */}
                <div className="relative">
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 rounded-3xl blur-3xl"></div>

                    <div className="relative bg-white rounded-3xl shadow-2xl border-2 border-gray-100 p-8 md:p-10 overflow-hidden">
                        {/* Decorative Elements */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-100/30 to-transparent rounded-full translate-x-32 -translate-y-32"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-br from-purple-100/30 to-transparent rounded-full -translate-x-32 translate-y-32"></div>

                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-xl">
                                        <Layout className="text-white" size={28} />
                                    </div>
                                    <div>
                                        <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent tracking-tight">
                                            AI Landing Page Builder
                                        </h1>
                                        <p className="text-base text-gray-600 font-medium mt-1">
                                            مولد صفحات الهبوط بالذكاء الاصطناعي للسوق الجزائري
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 text-white px-6 py-3 rounded-2xl text-sm font-black shadow-xl flex items-center gap-2">
                                    <Sparkles size={18} className="animate-pulse" />
                                    <span>AI Architect Ready</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Premium Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { icon: Wand2, label: 'AI Powered', value: '100%', color: 'from-purple-500 to-indigo-600', bg: 'bg-purple-50', iconBg: 'from-purple-500 to-purple-600' },
                        { icon: Target, label: 'Algerian Market', value: '🇩🇿', color: 'from-green-500 to-emerald-600', bg: 'bg-green-50', iconBg: 'from-green-500 to-green-600' },
                        { icon: TrendingUp, label: 'Conversion', value: 'High', color: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50', iconBg: 'from-blue-500 to-blue-600' },
                        { icon: Sparkles, label: 'COD Ready', value: '✅', color: 'from-orange-500 to-red-600', bg: 'bg-orange-50', iconBg: 'from-orange-500 to-orange-600' },
                    ].map((stat, i) => (
                        <div key={i} className="group relative">
                            {/* Card Glow */}
                            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 rounded-2xl blur-xl transition-all duration-300", stat.color)}></div>

                            <div className="relative bg-white p-6 rounded-2xl border-2 border-gray-100 shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300">
                                <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 shadow-lg", stat.iconBg)}>
                                    <stat.icon className="text-white" size={24} />
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">{stat.label}</p>
                                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Card */}
                <div className="relative">
                    {/* Card Glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-2xl"></div>

                    <div className="relative bg-white rounded-3xl shadow-2xl border-2 border-gray-100 overflow-hidden">
                        {/* Tabs Navigation */}
                        <div className="relative border-b-2 border-gray-100">
                            {/* Tab Navigation Background */}
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-indigo-50/30"></div>

                            <div className="relative flex overflow-x-auto scrollbar-hide">
                                {tabs.map((tab, index) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            "group relative flex items-center gap-3 px-8 py-5 font-bold text-sm transition-all whitespace-nowrap",
                                            activeTab === tab.id
                                                ? 'text-indigo-600'
                                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                                        )}
                                    >
                                        {/* Active Tab Indicator */}
                                        {activeTab === tab.id && (
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-full"></div>
                                        )}

                                        {/* Icon Container */}
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300",
                                            activeTab === tab.id
                                                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg scale-110'
                                                : 'bg-gray-100 group-hover:bg-gray-200'
                                        )}>
                                            <tab.icon
                                                size={20}
                                                className={cn(
                                                    "transition-colors",
                                                    activeTab === tab.id ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'
                                                )}
                                            />
                                        </div>

                                        {/* Tab Label */}
                                        <span className="font-black">{tab.label}</span>

                                        {/* Tab Number Badge */}
                                        <div className={cn(
                                            "w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all",
                                            activeTab === tab.id
                                                ? 'bg-indigo-100 text-indigo-600'
                                                : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'
                                        )}>
                                            {index + 1}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="p-8 md:p-10">
                            {activeTab === 'upload' && renderUploadTab()}
                            {activeTab === 'analysis' && renderAnalysisTab()}
                            {activeTab === 'copy' && renderCopyTab()}
                            {activeTab === 'design' && renderDesignTab()}
                            {activeTab === 'preview' && renderPreviewTab()}
                        </div>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="text-center space-y-3 pb-8">
                    <div className="flex items-center justify-center gap-2 text-sm font-medium text-gray-500">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span>Powered by Google Gemini AI</span>
                    </div>
                    <p className="text-xs text-gray-400">
                        © 2026 AI Landing Builder • Optimized for Algerian E-commerce
                    </p>
                </div>
            </div>
        </div>
    );
}
