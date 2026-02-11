# 🚀 AI Landing Page Builder - Quick Start Guide

## What This Feature Does

Upload a product photo → AI analyzes it → Searches Google for info → Creates professional landing page! 

## ✨ Key Features

### 1. **AI Photo Analysis**
- Identifies product from image
- Extracts name, category, and features
- No manual data entry needed!

### 2. **Web Search Integration** 🆕
- Searches Google for product information
- Finds real specifications and prices
- Gathers customer reviews
- Gets market data

### 3. **Landing Page Generation**
- Professional marketing copy in Arabic
- Optimized for Algerian market (COD)
- Multiple title variations
- Customer reviews & FAQ
- Complete design guide

## 🎯 How to Use

### Step 1: Setup API Keys

1. **Get Gemini API Key** (Required):
   - Visit: https://aistudio.google.com/app/apikey
   - Create API key
   - Add to `.env`: `VITE_GEMINI_API_KEY=your-key`

2. **Get Google Search API** (Optional):
   - Visit: https://console.cloud.google.com/
   - Enable Custom Search API
   - Create search engine: https://programmablesearchengine.google.com/
   - Add to `.env`:
     ```env
     VITE_GOOGLE_SEARCH_API_KEY=your-key
     VITE_GOOGLE_SEARCH_ENGINE_ID=your-engine-id
     ```

### Step 2: Use the Feature

1. Navigate to `/ai-landing-builder` or find "AI Landing Builder" in your menu
2. Upload a product photo (PNG, JPG, WEBP)
3. Choose style: **Luxury** or **Budget**
4. Toggle **🌐 Web Search** on/off
5. Click "Analyze and Create Landing Page"
6. Review the generated content in tabs:
   - **Analysis**: Product info & web search results
   - **Copy**: Marketing content
   - **Design**: Colors & layout
   - **Preview**: Live preview

## 📊 What Gets Generated

### Analysis Tab
- Product type and category
- Target audience
- **🌐 Web Search Results** (if enabled):
  - Product name from Google
  - Online descriptions
  - Features found on the web
- **Product Options** (sizes, colors, variants)

### Copy Tab
- Hero headlines (3 variations)
- Short & long descriptions
- Customer reviews in Algerian dialect
- FAQ section

### Design Tab
- Color palettes with psychology reasoning
- 12-section page structure
- AI image generation prompts

### Preview Tab
- Mobile-first landing page preview
- Live rendering of your content

## 🔧 Configuration

### `.env` File
```env
# Required for AI analysis
VITE_GEMINI_API_KEY=your-gemini-key

# Optional for web search
VITE_GOOGLE_SEARCH_API_KEY=your-search-key
VITE_GOOGLE_SEARCH_ENGINE_ID=your-engine-id
```

### Features You Control

**Enable Web Search Toggle:**
- ✅ ON: Searches Google for product info (more accurate)
- ❌ OFF: Uses only AI image analysis (faster)

**Style Selection:**
- **Luxury**: Black/Gold, premium aesthetic
- **Budget**: Blue/Orange, mass-market appeal

## 💡 Example Use Cases

### E-commerce Store Owner
1. Take photo of product
2. Upload to AI Landing Builder
3. Get instant landing page content
4. Copy to your store

### Dropshipping
1. Upload supplier product image
2. AI identifies product and searches online
3. Get localized Arabic content for Algeria
4. Launch product page immediately

### Bulk Product Import
1. Multiple product photos
2. Process each through AI
3. Generate unique landing pages
4. Populate store quickly

## 🌟 Algerian Market Features

The AI is specially trained for the Algerian e-commerce market:

- ✅ **COD Language**: "الدفع عند الاستلام"
- ✅ **48 Wilayas**: "التوصيل لجميع الولايات"
- ✅ **WhatsApp**: Primary contact method
- ✅ **Algerian Dialect**: Authentic reviews
- ✅ **Trust Signals**: Guarantees, warranties, free shipping
- ✅ **Family-Oriented**: Home and family themes

## 📈 Benefits

### Before This Feature
- ⏰ Hours to write product descriptions
- ❓ Guess at product features
- 📝 Manual market research
- 🎨 Design decisions unclear

### After This Feature
- ⚡ Seconds to generate content
- 🤖 AI identifies features automatically
- 🌐 Web search provides real data
- 🎨 Professional design guide included

## ⚠️ Important Notes

### Web Search Limits
- Google Custom Search: **100 free queries/day**
- After that: $5 per 1,000 queries
- **Tip**: Enable only for important products

### Best Image Quality
- ✅ High resolution (1000x1000px+)
- ✅ Good lighting
- ✅ Clear product view
- ❌ Avoid blurry images
- ❌ Avoid multiple products

### Fallback Behavior
- If web search fails → AI still works
- If Gemini fails → Demo content shown
- Always check console for errors

## 🔍 Troubleshooting

**Problem**: No web search results
- **Check**: Are API keys in `.env`?
- **Check**: Is toggle enabled?
- **Result**: System falls back to AI-only

**Problem**: Analysis fails
- **Check**: Is `VITE_GEMINI_API_KEY` correct?
- **Check**: Is quota available?
- **Result**: Demo content shown

**Problem**: Poor quality output
- **Fix**: Use better product photos
- **Fix**: Enable web search for known products
- **Fix**: Try different style (luxury vs budget)

## 🎓 Tips for Best Results

1. **For Known Products**:
   - ✅ Enable web search
   - ✅ Use high-quality photos
   - Result: Accurate specs from web

2. **For Custom/Generic Products**:
   - ⚡ Disable web search (faster)
   - ✅ Still get great AI content
   - Result: Creative descriptions

3. **For Luxury Items**:
   - Choose "Luxury" style
   - Get premium copy & colors
   - Result: Upscale presentation

4. **For Mass Market**:
   - Choose "Budget" style
   - Get energetic, accessible copy
   - Result: Wide appeal

## 📱 Mobile Access

The feature works perfectly on mobile:
- Responsive design
- Touch-friendly upload
- Mobile preview included
- Copy buttons for easy sharing

## 🚀 Next Steps

1. **Configure API keys** in `.env`
2. **Upload a test product** photo
3. **Review generated content**
4. **Copy to your products**
5. **Customize as needed**

## 📚 Full Documentation

See `AI_LANDING_PAGE_BUILDER.md` for complete technical documentation.

---

**Ready to transform your product photos into professional landing pages?** 🎉

Navigate to `/ai-landing-builder` and try it now!
