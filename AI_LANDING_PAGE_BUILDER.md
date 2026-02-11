# AI Landing Page Builder - Web Search Integration

## Overview

This feature allows users to upload a product photo and automatically generate a professional, modern landing page. The system uses AI to:

1. **Analyze the photo** using Google Gemini Vision AI
2. **Search the web** for additional product information (name, description, features, prices, reviews)
3. **Extract** product name, description, and options/variants
4. **Generate** a complete, professional landing page optimized for the Algerian e-commerce market

## Features

### ✨ AI Image Analysis
- Identifies product type, category, and key features from uploaded images
- Generates product names and descriptions
- Creates marketing copy tailored to the Algerian market

### 🌐 Web Search Integration
- Searches Google for additional product information
- Gathers real-world data:
  - Product specifications
  - Market pricing
  - Customer reviews
  - Feature descriptions
- Enriches the AI-generated content with accurate, up-to-date information

### 📄 Landing Page Generation
- **Product Analysis**: Detailed breakdown of product type, niche, and target audience
- **Titles**: Multiple variations (Shopify, Marketing, Luxury)
- **Descriptions**: Short and long formats with bullet points
- **Landing Page Copy**: 
  - Hero section with compelling headline
  - Problem/Solution framework
  - How It Works steps
  - Before/After comparisons
  - Benefits and use cases
  - Customer reviews (Algerian dialect)
  - FAQ section
- **Design Guide**: 
  - Color palettes (Luxury vs Budget styles)
  - Page structure (12-section layout)
  - AI image generation prompts
- **Product Options**: Automatic detection of variants (sizes, colors, etc.)

## Setup Instructions

### 1. Get API Keys

#### Google Gemini API (Required)
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create or select a project
3. Generate an API key
4. Copy the API key

#### Google Custom Search API (Optional but Recommended)
1. Get a Google Custom Search API key:
   - Visit [Google Cloud Console](https://console.cloud.google.com/)
   - Enable the "Custom Search API"
   - Create credentials (API Key)

2. Create a Custom Search Engine:
   - Go to [Programmable Search Engine](https://programmablesearchengine.google.com/)
   - Click "Add" to create a new search engine
   - Set "Search the entire web" option
   - Copy your Search Engine ID

### 2. Configure Environment Variables

Create or update your `.env` file:

```env
# Required: Google Gemini API for image analysis
VITE_GEMINI_API_KEY=your-gemini-api-key-here

# Optional: Google Custom Search for web product information
VITE_GOOGLE_SEARCH_API_KEY=your-google-search-api-key
VITE_GOOGLE_SEARCH_ENGINE_ID=your-search-engine-id
```

**Note**: Web search is optional. If not configured, the system will still work but will only use AI image analysis without additional web data.

### 3. Access the Feature

1. Navigate to the "AI Landing Builder" page in your application
2. The route should be `/ai-landing-builder` (or check your `App.tsx` routing config)

## How to Use

### Step 1: Upload Photo
1. Click or drag a product image (PNG, JPG, WEBP)
2. Select the design style:
   - **Luxury**: Premium, elegant styling with gold/black colors
   - **Budget**: Energetic, mass-market styling with vibrant colors

### Step 2: Enable Web Search (Optional)
- Toggle "🌐 البحث عبر الإنترنت" to enable/disable web search
- When enabled, the system will search Google for additional product information

### Step 3: Analyze
- Click "تحليل وإنشاء صفحة الهبوط الآن" (Analyze and Create Landing Page)
- The AI will:
  1. Identify the product from the image
  2. Search the web for additional information (if enabled)
  3. Generate comprehensive landing page content

### Step 4: Review Results
Browse through the generated tabs:

1. **📊 التحليل (Analysis)**: 
   - Product type and category
   - Target audience
   - Web search results (if available)
   - Product options/variants

2. **✍️ محتوى الصفحة (Copy)**:
   - Hero headlines
   - Descriptions
   - Customer reviews
   - FAQ content

3. **🎨 التصميم (Design)**:
   - Color palettes with reasoning
   - Page structure layout
   - AI image generation prompts

4. **👁️ معاينة (Preview)**:
   - Live preview of the landing page
   - Mobile-optimized view

## Example Workflow

```
User uploads → Photo of a smartwatch
            ↓
AI Analysis → Identifies: "Smart Fitness Watch Pro"
            ↓
Web Search  → Finds: Specifications, prices, reviews
            ↓
Generated   → Complete landing page content in Arabic
Content     → Tailored for Algerian COD e-commerce
            ↓
Output      → Professional landing page ready to use
```

## Technical Architecture

### 3-Step AI Process

1. **Product Identification**
   ```
   Gemini Vision AI → Analyzes image → Returns product name & category
   ```

2. **Web Search (Optional)**
   ```
   Google Search API → Searches for product → Returns real-world data
   ```

3. **Content Generation**
   ```
   Gemini AI + Web Data → Generates complete landing page → JSON output
   ```

### File Structure

```
src/
├── pages/
│   └── AILandingBuilder.tsx    # Main UI component
├── lib/
│   └── aiLandingAnalysis.ts    # AI analysis & web search logic
└── .env.example                 # API key configuration template
```

## Algerian Market Optimization

The generated content is specifically optimized for the Algerian e-commerce market:

- **COD Focus**: "الدفع عند الاستلام" (Cash on Delivery)
- **Nationwide Delivery**: "التوصيل لجميع الولايات" (48 wilayas)
- **WhatsApp Integration**: Primary contact method
- **Algerian Dialect**: Customer reviews use authentic Algerian Arabic
- **Trust Badges**: Warranties, guarantees, free shipping
- **Family Themes**: Home and family-oriented messaging
- **Price Sensitivity**: Budget-conscious copy options

## API Costs & Limits

### Google Gemini API
- **Free Tier**: 60 requests per minute
- **Cost**: Free for most usage (check current pricing)

### Google Custom Search API
- **Free Tier**: 100 queries per day
- **Cost**: $5 per 1,000 queries after free tier
- **Recommendation**: Enable only when needed to conserve quota

## Troubleshooting

### No Web Search Results
- **Cause**: API keys not configured or search quota exceeded
- **Solution**: The system will fall back to AI-only analysis
- **Check**: Console logs show "Google Search API not configured"

### AI Analysis Fails
- **Cause**: Invalid Gemini API key or quota exceeded
- **Solution**: Check API key in `.env` file
- **Fallback**: Demo content will be shown

### Poor Quality Results
- **Cause**: Low-quality or unclear product images
- **Solution**: Use high-resolution, well-lit product photos
- **Best Practice**: Clear background, product centered

## Best Practices

### Image Quality
- ✅ High resolution (1000x1000px minimum)
- ✅ Good lighting
- ✅ Clear product visibility
- ✅ Minimal background distractions
- ❌ Avoid blurry or dark images
- ❌ Avoid multiple products in one image

### Web Search
- Enable for known products (brands, popular items)
- Disable for generic or custom products
- Use for products with online presence

## Future Enhancements

- [ ] Direct export to HTML/PDF
- [ ] Integration with product database
- [ ] Multi-language support (French, English)
- [ ] A/B testing variations
- [ ] Direct publishing to store
- [ ] Batch processing for multiple products

## Support

For issues or questions:
1. Check console logs for detailed error messages
2. Verify API keys are correctly configured
3. Ensure image format is supported (PNG, JPG, WEBP)
4. Review the Gemini API quota in Google Cloud Console

---

**Powered by**: Google Gemini AI ✨ | Optimized for Algerian E-commerce 🇩🇿
