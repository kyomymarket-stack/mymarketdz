export type VisionLanguage = 'English' | 'French' | 'Arabic';

export interface VisionAnalysisResult {
    technical_analysis: {
        image_quality: 'HD' | 'Standard' | 'Low';
        lighting: string;
        camera_angle: string;
        background_type: string;
    };
    product_insights: {
        category: string;
        colors: string[];
        key_features: string[];
        target_audience: string;
        style: string;
    };
    scene_description: string;
    ocr_text?: string;
    environment?: {
        setting: string;
        lighting_score: number;
    };
    objects?: string[];
    suggested_faq?: { q: string, a: string }[];
    suggested_testimonials?: { name: string, text: string, rating: number }[];
}

// Deterministic random based on string seed
const seededRandom = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        const char = seed.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    const x = Math.sin(hash) * 10000;
    return x - Math.floor(x);
};

const translations = {
    English: {
        qualities: ['HD', 'Standard'],
        lighting: ['Soft Studio', 'Natural Daylight', 'Dramatic High-Contrast', 'Warm Ambient'],
        angles: ['Eye-Level', 'High-Angle', 'Low-Angle', 'Macro Detail'],
        backgrounds: ['Clean White', 'Lifestyle Blurred', 'Solid Color', 'Textured'],
        categories: ['Watch', 'Shoe', 'Bag', 'Headphones', 'Skincare', 'Decor', 'Gadget', 'Apparel'],
        styles: ['Minimalist', 'Luxury', 'Industrial', 'Vintage', 'Sporty', 'Modern'],
        features: [
            'Ergonomic Design',
            'Premium Materials',
            'Durable Construction',
            'User-Friendly Interface'
        ],
        target_audience: 'Modern Professionals',
        scene_template: "A stunning {category} captured in {lighting} lighting. The product stands out against the {background} background, highlighting its premium build quality.",
        objects: ['Table surface', 'Shadow'],
        faq: [
            { q: "Is this {category} durable?", a: "Absolutely. We use high-grade materials specifically tested for long-term daily use." },
            { q: "What's the primary design focus?", a: "The design focuses on a {style} aesthetic combined with functional excellence." }
        ],
        testimonials: [
            { text: "Finally found a {category} that fits my style. The quality is even better than the pictures!", name: "Sarah J." },
            { text: "Exceeded all expectations. Fast shipping and the {style} look is exactly what I wanted.", name: "Michael K." }
        ],
        adjectives: ['Premium', 'Ultra', 'Pro', 'Elite', 'Signature', 'Essential'],
        description_template: `Elevate your daily routine with the all-new {style} {category}. Designed for {target_audience}, this product combines {feature1} with {feature2}.
    
Whether you're looking for performance or aesthetic appeal, the {category} delivers on all fronts. Experience the difference of true quality.

Key Features:
• {feature1}
• {feature2}
• {feature3}
• {feature4}`
    },
    French: {
        qualities: ['HD', 'Standard'],
        lighting: ['Studio Doux', 'Lumière Naturelle', 'Contraste Dramatique', 'Ambiance Chaleureuse'],
        angles: ['Niveau des Yeux', 'Plongée', 'Contre-plongée', 'Détail Macro'],
        backgrounds: ['Blanc Pur', 'Style de Vie Flou', 'Couleur Unie', 'Texturé'],
        categories: ['Montre', 'Chaussure', 'Sac', 'Casque', 'Soin', 'Décor', 'Gadget', 'Vêtement'],
        styles: ['Minimaliste', 'Luxe', 'Industriel', 'Vintage', 'Sportif', 'Moderne'],
        features: [
            'Design Ergonomique',
            'Matériaux Premium',
            'Construction Durable',
            'Interface Conviviale'
        ],
        target_audience: 'Professionnels Modernes',
        scene_template: "Un magnifique {category} capturé sous une lumière {lighting}. Le produit ressort sur le fond {background}, soulignant sa qualité de fabrication premium.",
        objects: ['Surface de table', 'Ombre'],
        faq: [
            { q: "Ce {category} est-il durable ?", a: "Absolument. Nous utilisons des matériaux de haute qualité testés pour un usage quotidien." },
            { q: "Quel est le focus du design ?", a: "Le design se concentre sur une esthétique {style} combinée à l'excellence fonctionnelle." }
        ],
        testimonials: [
            { text: "J'ai enfin trouvé un {category} qui correspond à mon style. La qualité est encore meilleure que sur les photos !", name: "Sarah J." },
            { text: "A dépassé toutes mes attentes. Livraison rapide et le look {style} est exactement ce que je voulais.", name: "Michel K." }
        ],
        adjectives: ['Premium', 'Ultra', 'Pro', 'Élite', 'Signature', 'Essentiel'],
        description_template: `Élevez votre quotidien avec le tout nouveau {category} {style}. Conçu pour les {target_audience}, ce produit allie {feature1} et {feature2}.
    
Que vous recherchiez performance ou esthétique, le {category} répond à tous les critères. Découvrez la différence de la vraie qualité.

Caractéristiques Clés:
• {feature1}
• {feature2}
• {feature3}
• {feature4}`
    },
    Arabic: {
        qualities: ['HD', 'Standard'],
        lighting: ['إضاءة استوديو ناعمة', 'ضوء نهار طبيعي', 'تباين درامي عالي', 'أجواء دافئة'],
        angles: ['مستوى العين', 'زاوية عالية', 'زاوية منخفضة', 'تفاصيل دقيقة'],
        backgrounds: ['أبيض نقي', 'نمط حياة ضبابي', 'لون موحد', 'نسيج'],
        categories: ['ساعة', 'حذاء', 'حقيبة', 'سماعات', 'عناية بالبشرة', 'ديكور', 'أداة', 'ملابس'],
        styles: ['بسيط', 'فاخر', 'صناعي', 'كلاسيكي', 'رياضي', 'عصري'],
        features: [
            'تصميم مريح',
            'مواد فاخرة',
            'بناء متين',
            'واجهة سهلة الاستخدام'
        ],
        target_audience: 'المحترفين العصريين',
        scene_template: "لقطة مذهلة لـ {category} في إضاءة {lighting}. يبرز المنتج أمام خلفية {background}، مما يسلط الضوء على جودة تصنيعه الفاخرة.",
        objects: ['سطح طاولة', 'ظل'],
        faq: [
            { q: "هل هذا {category} متين؟", a: "بالتأكيد. نستخدم مواد عالية الجودة تم اختبارها خصيصًا للاستخدام اليومي طويل الأمد." },
            { q: "ما هو التركيز الأساسي للتصميم؟", a: "يركز التصميم على جمالية {style} مع التميز الوظيفي." }
        ],
        testimonials: [
            { text: "أخيراً وجدت {category} يناسب ذوقي. الجودة أفضل حتى من الصور!", name: "سارة ج." },
            { text: "تجاوز كل التوقعات. شحن سريع ومظهر {style} هو بالضبط ما أردت.", name: "ماهر ك." }
        ],
        adjectives: ['فاخر', 'ألترا', 'بروفيشنال', 'نخبة', 'توقيع', 'أساسي'],
        description_template: `ارتقِ بروتينك اليومي مع {category} {style} الجديد كلياً. صُمم لـ {target_audience}، يجمع هذا المنتج بين {feature1} و {feature2}.
    
سواء كنت تبحث عن الأداء أو الجمالية، فإن {category} يقدم كل شيء. جرب فرق الجودة الحقيقية.

الميزات الرئيسية:
• {feature1}
• {feature2}
• {feature3}
• {feature4}`
    }
};

export const analyzeImageVision = async (imageUrl: string, language: VisionLanguage = 'English'): Promise<VisionAnalysisResult> => {
    // Simulate API latency
    await new Promise(resolve => setTimeout(resolve, 2000));

    const seed = imageUrl.split('/').pop() || 'default';
    const rand = seededRandom(seed);
    const t = translations[language];

    // Mock extraction
    const selectedLighting = t.lighting[Math.floor(rand * t.lighting.length)];
    const selectedBackground = t.backgrounds[Math.floor(rand * t.backgrounds.length)];
    const selectedCategory = t.categories[Math.floor(rand * t.categories.length)];
    const selectedStyle = t.styles[Math.floor(rand * t.styles.length)];
    const selectedAngle = t.angles[Math.floor(rand * t.angles.length)];
    const selectedQuality = t.qualities[Math.floor(rand * t.qualities.length)];

    // Generate color palette
    const colorPalettes = [
        ['#1A1A1A', '#FFFFFF', '#FF3B30'], // Black/Red
        ['#F5F5F7', '#1D1D1F', '#007AFF'], // Apple-ish
        ['#FDF2F8', '#DB2777', '#9D174D'], // Pink/Rose
        ['#ECFCCB', '#3F6212', '#365314'], // Green/Nature
        ['#FFF7ED', '#EA580C', '#9A3412'], // Orange/Warm
        ['#EEF2FF', '#4F46E5', '#312E81'], // Indigo/Tech
    ];

    const selectedPalette = colorPalettes[Math.floor(rand * colorPalettes.length)];

    const sceneDesc = t.scene_template
        .replace('{category}', selectedCategory)
        .replace('{lighting}', selectedLighting)
        .replace('{background}', selectedBackground);

    return {
        technical_analysis: {
            image_quality: selectedQuality as 'HD' | 'Standard',
            lighting: selectedLighting,
            camera_angle: selectedAngle,
            background_type: selectedBackground,
        },
        product_insights: {
            category: selectedCategory,
            colors: selectedPalette,
            key_features: t.features,
            target_audience: t.target_audience,
            style: selectedStyle,
        },
        scene_description: sceneDesc,
        environment: {
            setting: selectedBackground,
            lighting_score: 85 + Math.floor(rand * 10)
        },
        objects: [selectedCategory, ...t.objects],
        suggested_faq: t.faq.map(f => ({
            q: f.q.replace('{category}', selectedCategory),
            a: f.a.replace('{style}', selectedStyle)
        })),
        suggested_testimonials: t.testimonials.map(tm => ({
            name: tm.name,
            text: tm.text.replace('{category}', selectedCategory).replace('{style}', selectedStyle),
            rating: 5
        }))
    };
};

export const generateProductTitle = (analysis: VisionAnalysisResult, language: VisionLanguage = 'English'): string => {
    const { category, style, key_features } = analysis.product_insights;
    const t = translations[language];
    const adjectives = t.adjectives;

    // Simple mock random based on category length
    const randomAdj = adjectives[category.length % adjectives.length];

    if (language === 'Arabic') {
        return `${category} ${style} ${randomAdj} - ${key_features[0]}`;
    }

    return `${randomAdj} ${style} ${category} - ${key_features[0]}`;
};

export const generateProductDescription = (analysis: VisionAnalysisResult, language: VisionLanguage = 'English'): string => {
    const { category, style, key_features, target_audience } = analysis.product_insights;
    const t = translations[language];

    return t.description_template
        .replace('{category}', category)
        .replace('{category}', category) // Replace twice if needed
        .replace('{style}', style)
        .replace('{target_audience}', target_audience)
        .replace('{feature1}', key_features[0])
        .replace('{feature1}', key_features[0])
        .replace('{feature2}', key_features[1])
        .replace('{feature2}', key_features[1])
        .replace('{feature3}', key_features[2])
        .replace('{feature4}', key_features[3]);
};
