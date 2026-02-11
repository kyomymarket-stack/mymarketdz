// AI Image Analysis Service for Landing Page Builder
// This service analyzes product images and generates Algerian market-optimized content

interface AIAnalysisRequest {
    imageDataUrl: string;
    style: 'luxury' | 'budget';
    enableWebSearch?: boolean; // New option to enable web search
}

interface WebSearchResult {
    productName: string;
    description: string;
    features: string[];
    specifications: string[];
    price?: string;
    reviews?: string[];
    marketInfo?: string;
}

interface AIAnalysisResponse {
    analysis: {
        productType: string;
        niche: string;
        category: string;
        materials: string[];
        usage: string;
        targetCustomer: string;
    };
    data: {
        name: string;
        features: string[];
        functions: string[];
        usp: string[];
        problems: string[];
        benefits: string[];
        scenarios: string[];
    };
    titles: {
        shopify: string;
        marketing: string;
        luxury: string;
    };
    description: {
        short: string;
        long: string;
        bullets: string[];
    };
    landingPageCopy: {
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
    };
    colorPalette: {
        style: 'luxury' | 'budget';
        primary: string;
        secondary: string;
        background: string;
        cta: string;
        reason: string;
    };
    pageStructure: string[];
    imagePrompt: string;
    webSearchData?: WebSearchResult; // Web search results
    options?: Array<{ name: string; values: string[] }>; // Product options/variants
}

const SYSTEM_PROMPT = `You are an AI Shopify Landing Page Builder, Product Image Analyst, and Algerian E-commerce Marketing Expert.

YOUR TASK:
Analyze the product image and create high-converting landing page content for the Algerian market (COD-based e-commerce).

REQUIREMENTS:
1. IMAGE ANALYSIS: Identify product type, niche, category, materials, usage location, target customer
2. PRODUCT DATA: Extract features, functions, USPs, problems solved, benefits, usage scenarios
3. TITLES: Create 3 variants (Shopify, Marketing, Luxury)
4. DESCRIPTIONS: Short (2-3 lines), Long (persuasive), Bullets
5. LANDING PAGE COPY: Hero, Subheadline, CTA, Problem/Solution, How It Works, Before/After, Benefits, Use Cases, Why Choose Us, Customer Reviews (Algerian style), FAQ
6. COLOR PALETTE: Based on style (Luxury or Budget) with psychology reasoning
7. PAGE STRUCTURE: 12-step optimized layout
8. IMAGE PROMPT: For AI mockup generation

ALGERIAN MARKET SPECIFICS:
- COD (Cash on Delivery) is primary payment: الدفع عند الاستلام
- Nationwide delivery to 48 wilayas: التوصيل لجميع الولايات
- WhatsApp is main contact method
- Use Algerian dialect in reviews (not formal Arabic)
- Emphasize trust badges, warranties, guarantees
- Family and home themes resonate strongly
- Price sensitivity varies by wilaya
- Stop Desk delivery option is important

LANGUAGE:
- Arabic marketing copy with emotional appeal
- Mix in French/English product terms naturally
- Use emojis for visual appeal
- Second person (you/your) addressing
- Conversational Algerian Arabic for reviews

Return a complete JSON object with all fields filled.`;

/**
 * Search for product information online using Google Custom Search
 */
async function searchProductOnline(productIdentifier: string): Promise<WebSearchResult | null> {
    try {
        const searchApiKey = import.meta.env.VITE_GOOGLE_SEARCH_API_KEY;
        const searchEngineId = import.meta.env.VITE_GOOGLE_SEARCH_ENGINE_ID;

        if (!searchApiKey || !searchEngineId) {
            console.warn('Google Search API not configured. Skipping web search.');
            return null;
        }

        // Search for the product
        const searchUrl = `https://www.googleapis.com/customsearch/v1?key=${searchApiKey}&cx=${searchEngineId}&q=${encodeURIComponent(productIdentifier + ' product specifications features price')}&num=5`;

        const response = await fetch(searchUrl);
        if (!response.ok) {
            console.warn('Web search failed:', response.statusText);
            return null;
        }

        const searchResults = await response.json();

        if (!searchResults.items || searchResults.items.length === 0) {
            return null;
        }

        // Extract information from search results
        const webData: WebSearchResult = {
            productName: productIdentifier,
            description: '',
            features: [],
            specifications: [],
            reviews: []
        };

        // Aggregate data from top results
        for (const item of searchResults.items.slice(0, 3)) {
            if (item.snippet) {
                webData.description += item.snippet + ' ';
            }

            // Extract features from meta tags or snippets
            if (item.pagemap?.metatags) {
                const meta = item.pagemap.metatags[0];
                if (meta.description && !webData.features.includes(meta.description)) {
                    webData.features.push(meta.description);
                }
            }
        }

        webData.description = webData.description.trim().substring(0, 500);

        return webData;

    } catch (error) {
        console.error('Web search error:', error);
        return null;
    }
}

/**
 * Helper to clean JSON response from AI
 */
function cleanJsonResponse(text: string): any {
    try {
        // Remove markdown code blocks if present
        let cleanText = text.replace(/```json\n?|\n?```/g, '').trim();

        // Sometimes the model adds extra text before or after the JSON
        const firstBrace = cleanText.indexOf('{');
        const lastBrace = cleanText.lastIndexOf('}');

        if (firstBrace !== -1 && lastBrace !== -1) {
            cleanText = cleanText.substring(firstBrace, lastBrace + 1);
        }

        return JSON.parse(cleanText);
    } catch (error) {
        console.error('Failed to parse JSON:', error);
        console.error('Raw text:', text);
        throw new Error('Failed to parse AI response');
    }
}

export async function analyzeProductImage(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    try {
        // Convert data URL to base64
        const base64Image = request.imageDataUrl.split(',')[1];

        // Step 1: First AI call to identify the product
        console.log('🔍 Step 1: Analyzing image to identify product...');

        // Try different models in order of preference
        const models = ['gemini-flash-latest', 'gemini-2.0-flash', 'gemini-1.5-flash'];
        let identifyResponse;
        let workingModel = '';

        for (const model of models) {
            try {
                const identifyUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${getApiKey()}`;

                identifyResponse = await fetch(identifyUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: 'Identify this product. Provide only: product name, category, and 3 key features. Be concise. Return JSON: { "productName": "...", "productType": "...", "category": "...", "keyFeatures": ["..."] }' },
                                {
                                    inline_data: {
                                        mime_type: 'image/jpeg',
                                        data: base64Image
                                    }
                                }
                            ]
                        }]
                    })
                });

                if (identifyResponse.ok) {
                    workingModel = model;
                    break;
                }
            } catch (e) {
                console.warn(`Model ${model} failed`);
            }
        }

        if (!identifyResponse || !identifyResponse.ok) {
            throw new Error('AI Product Identification failed');
        }

        const identifyResult = await identifyResponse.json();
        const productIdentification = cleanJsonResponse(identifyResult.candidates[0].content.parts[0].text);
        console.log('✅ Product identified:', productIdentification.productName);

        // Step 2: Search the web for additional information (if enabled)
        let webSearchData: WebSearchResult | null = null;
        if (request.enableWebSearch !== false) {
            console.log('🌐 Step 2: Searching web for product information...');
            // Fallback for product name if missing
            const searchTerm = productIdentification.productName || 'product';
            webSearchData = await searchProductOnline(searchTerm);
            if (webSearchData) {
                console.log('✅ Web search completed. Found additional data.');
            }
        }

        // Step 3: Generate comprehensive landing page content with all gathered information
        console.log('✨ Step 3: Generating landing page content...');
        const enrichedPrompt = `${SYSTEM_PROMPT}

STYLE: ${request.style}

PRODUCT IDENTIFICATION:
${JSON.stringify(productIdentification, null, 2)}

${webSearchData ? `WEB SEARCH DATA:
${JSON.stringify(webSearchData, null, 2)}` : ''}

Based on the product image and the additional information above, generate COMPLETE and DETAILED landing page content in JSON format.
Include product options/variants if applicable (e.g., sizes, colors, models).
Make the content highly specific to this exact product, using real information found online.`;

        // Use the working model for the second call
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${workingModel || 'gemini-flash-latest'}:generateContent?key=${getApiKey()}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        {
                            text: enrichedPrompt
                        },
                        {
                            inline_data: {
                                mime_type: 'image/jpeg',
                                data: base64Image
                            }
                        }
                    ]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 8192,
                    responseMimeType: 'application/json'
                }
            })
        });

        if (!response.ok) {
            throw new Error('AI Analysis failed');
        }

        const result = await response.json();
        const generatedText = result.candidates[0].content.parts[0].text;

        // Parse the JSON response
        const analysis: AIAnalysisResponse = cleanJsonResponse(generatedText);

        // Attach web search data
        if (webSearchData) {
            analysis.webSearchData = webSearchData;
        }

        // Add color palette based on style if not provided
        if (!analysis.colorPalette) {
            analysis.colorPalette = {
                style: request.style,
                primary: request.style === 'luxury' ? '#1a1a1a' : '#2563eb',
                secondary: request.style === 'luxury' ? '#d4af37' : '#10b981',
                background: request.style === 'luxury' ? '#f5f5f0' : '#ffffff',
                cta: request.style === 'luxury' ? '#d4af37' : '#ea580c',
                reason: request.style === 'luxury'
                    ? 'الألوان الداكنة والذهبية تعطي انطباع الفخامة والثقة، مما يزيد من قيمة المنتج المدركة ويشجع على الشراء في السوق الجزائري.'
                    : 'الألوان الزاهية والدافئة تجذب الانتباه وتخلق شعور بالإثارة والعرض المحدود، مما يزيد معدل التحويل لدى الجمهور الكبير.'
            };
        }

        // Add page structure if not provided
        if (!analysis.pageStructure) {
            analysis.pageStructure = [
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
            ];
        }

        // Generate AI image prompt if not provided
        if (!analysis.imagePrompt) {
            analysis.imagePrompt = generateImagePrompt(analysis, request.style);
        }

        console.log('🎉 Analysis complete!');
        return analysis;

    } catch (error) {
        console.error('AI Analysis Error:', error);
        throw new Error('Failed to analyze product image. Please try again.');
    }
}

function getApiKey(): string {
    // Try to get from environment variable
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
        throw new Error('🔑 مفتاح API غير موجود | API Key Missing\n\n' +
            'يرجى إضافة مفتاح Gemini API في ملف .env:\n' +
            'Please add your Gemini API key to the .env file:\n\n' +
            '1. احصل على المفتاح من: https://aistudio.google.com/app/apikey\n' +
            '   Get your key from: https://aistudio.google.com/app/apikey\n\n' +
            '2. أضفه في .env:\n' +
            '   Add it to .env:\n' +
            '   VITE_GEMINI_API_KEY=your-actual-key-here\n\n' +
            '3. أعد تشغيل الخادم: npm run dev\n' +
            '   Restart server: npm run dev\n\n' +
            '💡 سيتم عرض محتوى تجريبي الآن\n' +
            '💡 Showing demo content for now');
    }

    return apiKey;
}

function generateImagePrompt(analysis: AIAnalysisResponse, style: 'luxury' | 'budget'): string {
    return `Create a modern, mobile-first Shopify landing page design for an Algerian e-commerce product:

PRODUCT: ${analysis.data.name}

REQUIREMENTS:
- Mobile UI design (375px width)
- Arabic typography (RTL layout)
- Modern, clean aesthetic
- High-quality product photography
- Algerian e-commerce style

HERO SECTION:
- Large product image (full width)
- Arabic headline: "${analysis.landingPageCopy.hero}"
- CTA button: "${analysis.landingPageCopy.cta}"
- Trust badges: "توصيل مجاني" "الدفع عند الاستلام" "ضمان سنة"

BENEFITS SECTION:
- 6 benefit cards with icons
- Icons based on: ${analysis.landingPageCopy.benefits.slice(0, 6).join(', ')}
- Soft gradient background

BEFORE/AFTER:
- Split image showing: ${analysis.landingPageCopy.beforeAfter.before}
- After state: ${analysis.landingPageCopy.beforeAfter.after}
- Labels in Arabic
- Green checkmarks for "after" side

REVIEWS:
- 3 customer testimonials
- 5-star ratings
- Algerian names: ${analysis.landingPageCopy.reviews.map(r => r.name).join(', ')}

FAQ ACCORDION:
- ${analysis.landingPageCopy.faq.length} expandable questions
- Arabic text, clean spacing
- Subtle shadows

COLOR SCHEME:
${style === 'luxury' ? `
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

DESIGN ELEMENTS:
- Soft shadows and rounded corners (12px)
- High contrast CTA buttons
- COD badge prominently displayed
- Delivery truck icon
- WhatsApp/Phone contact buttons
- Arabic typography throughout
- Modern gradient overlays
- Product in use lifestyle photos
- Trust signals and guarantees

STYLE: ${style === 'luxury' ? 'Premium, elegant, sophisticated' : 'Energetic, accessible, mass-market'}`;
}

// Export for use in components
export { type AIAnalysisRequest, type AIAnalysisResponse };
